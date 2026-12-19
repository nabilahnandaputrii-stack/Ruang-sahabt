/**
 * Ruang Sahabat BK — Google Apps Script Web App
 * -------------------------------------------------
 * Cara pasang:
 * 1. Buka Google Sheets baru (mis. "Data Konseling Ruang Sahabat BK").
 * 2. Klik Extensions (Ekstensi) -> Apps Script.
 * 3. Hapus semua kode bawaan, lalu tempel seluruh isi file ini.
 * 4. Simpan (Ctrl+S), beri nama proyek bebas (mis. "BK Webhook").
 * 5. Klik Deploy -> New deployment -> pilih jenis "Web app".
 *    - Description : Ruang Sahabat BK v1
 *    - Execute as  : Me
 *    - Who has access : Anyone
 * 6. Klik Deploy, izinkan akses jika diminta, lalu salin URL Web App
 *    yang berakhiran /exec.
 * 7. Tempel URL tersebut ke konstanta GOOGLE_SHEET_ENDPOINT di js/app.js.
 */

const SHEET_NAME = 'Pengajuan Konseling';

const HEADERS = [
  'Timestamp (Server)',
  'Kode Tiket',
  'Nama',
  'Kelas / Status',
  'Jenis Layanan',
  'Bidang Konselor',
  'Tanggal Pilihan',
  'Slot Waktu',
  'Metode Sesi',
  'Tingkat Urgensi',
  'Topik Singkat',
  'Status Tindak Lanjut',
];

/**
 * Mencegah formula injection di Google Sheets dan membatasi panjang teks.
 */
function sanitizeCell(value, maxLen) {
  const limit = maxLen || 500;
  let text = String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, limit);

  if (/^[=+\-@\t\r]/.test(text)) {
    text = "'" + text;
  }
  return text;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Handler GET sederhana untuk mengecek apakah Web App aktif.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'Ruang Sahabat BK Webhook',
  });
}

/**
 * Handler POST untuk menerima data dari formulir konseling.html.
 * Frontend mengirim Content-Type: text/plain;charset=utf-8 agar tidak
 * memicu preflight OPTIONS CORS.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '';
    if (!rawBody) {
      return jsonResponse({ ok: false, error: 'Payload kosong.' });
    }

    const data = JSON.parse(rawBody);
    const ticket = sanitizeCell(data.ticket, 24);
    const layanan = sanitizeCell(data.layanan, 80);
    const tanggal = sanitizeCell(data.tanggal, 16);

    if (!ticket || !layanan || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
      return jsonResponse({ ok: false, error: 'Data wajib tidak lengkap atau tidak valid.' });
    }

    const sheet = getOrCreateSheet();
    const row = [
      new Date(),
      ticket,
      sanitizeCell(data.nama || 'Anonim', 100),
      sanitizeCell(data.status || 'Anonim', 80),
      layanan,
      sanitizeCell(data.konselor || 'Pilihkan Bidang Terbaik', 80),
      tanggal,
      sanitizeCell(data.waktu, 24),
      sanitizeCell(data.metode || 'Tatap Muka (Ruang BK)', 60),
      data.urgensi === 'Segera' ? 'Segera' : 'Normal',
      sanitizeCell(data.topik, 500),
      'Baru',
    ];

    sheet.appendRow(row);

    return jsonResponse({
      ok: true,
      ticket: ticket,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : 'Terjadi kesalahan server.',
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {
      // Abaikan jika lock belum diperoleh
    }
  }
}
