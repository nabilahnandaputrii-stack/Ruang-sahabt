/* Ruang Sahabat BK - Katalog Cepat (Global Search Paper Index Drawer) */

(() => {
  'use strict';

  const STATIC_SEARCH_ITEMS = [
    /* 1. Layanan & Bidang Konseling */
    {
      id: 'svc-individu',
      group: 'Layanan & Konseling',
      title: 'Konseling Individu (Sesi Privat)',
      summary: 'Sesi satu-lawan-satu bersama konselor untuk masalah pribadi, tekanan emosi, atau hambatan belajar.',
      meta: '30–45 Menit · Tatap Muka / Online',
      url: 'konseling.html?layanan=Konseling+Individu&konselor=Konselor+Pribadi+%26+Emosi#janji-temu',
      keywords: 'konseling individu privat curhat sedih cemas emosi pribadi rahasia',
    },
    {
      id: 'svc-kelompok',
      group: 'Layanan & Konseling',
      title: 'Bimbingan Kelompok',
      summary: 'Diskusi terarah dalam kelompok kecil (4–8 siswa) untuk komunikasi, manajemen stres, dan kerja sama.',
      meta: '45–60 Menit · 4–8 Siswa',
      url: 'konseling.html?layanan=Bimbingan+Kelompok&konselor=Konselor+Sosial+%26+Belajar#janji-temu',
      keywords: 'bimbingan kelompok diskusi teman sosial perundungan komunikasi',
    },
    {
      id: 'svc-karir',
      group: 'Layanan & Konseling',
      title: 'Karir & Studi Lanjut',
      summary: 'Pemetaan minat bakat, strategi SNBP/SNBT, pemilihan jurusan kuliah, dan informasi beasiswa.',
      meta: '30–45 Menit · Bidang Karir',
      url: 'konseling.html?layanan=Karir+%26+Studi+Lanjut&konselor=Konselor+Karir+%26+Studi+Lanjut#janji-temu',
      keywords: 'karir kuliah beasiswa jurusan minat bakat snbp snbt studi lanjut',
    },
    {
      id: 'svc-ortu',
      group: 'Layanan & Konseling',
      title: 'Konsultasi Orang Tua / Wali',
      summary: 'Ruang kolaborasi konselor dan orang tua/wali untuk mendukung perkembangan akademik dan emosi siswa.',
      meta: '45 Menit · Offline / Online',
      url: 'konseling.html?layanan=Konsultasi+Orang+Tua#janji-temu',
      keywords: 'orang tua wali keluarga konsultasi rumah',
    },
    {
      id: 'svc-anonim',
      group: 'Layanan & Konseling',
      title: 'Amplop Tertutup (Mode Anonim)',
      summary: 'Kirim cerita atau aduan tanpa mencantumkan nama lengkap dan kelas, cukup simpan kode tiketmu.',
      meta: 'Privasi Penuh · Tanpa Nama',
      url: 'konseling.html?layanan=Curhat+%2F+Aduan+Anonim#janji-temu',
      keywords: 'anonim rahasia tanpa nama amplop tertutup aduan curhat malu takut',
    },

    /* 2. Alat Jeda & Info Layanan */
    {
      id: 'tool-napas',
      group: 'Alat Jeda & Info',
      title: 'Latihan Napas 4-7-8 & Cek Perasaan (Sudut Jeda)',
      summary: 'Ambil jeda satu menit untuk menurunkan detak jantung dan mengenali perasaan hari ini.',
      meta: 'Interaktif · Beranda',
      url: 'index.html#ruang-tenang',
      keywords: 'napas pernapasan tenang jeda cemas panik capek sedih perasaan mood stres',
    },
    {
      id: 'info-lokasi',
      group: 'Alat Jeda & Info',
      title: 'Lokasi & Jam Operasional Ruang BK',
      summary: 'Gedung Utama Lt. 1 sebelah Perpustakaan Sekolah, buka Senin–Jumat pukul 08.00–14.30 WIB.',
      meta: 'Tentang Kami',
      url: 'tentang.html#lokasi',
      keywords: 'lokasi alamat ruang bk gedung jam buka jadwal operasional kapan',
    },
    {
      id: 'info-darurat',
      group: 'Alat Jeda & Info',
      title: 'Bantuan Cepat & Nomor Darurat (119 / 112)',
      summary: 'Akses langsung SEJIWA Kemenkes RI (119 ext. 8), Layanan Darurat Nasional (112), dan Sesi Prioritas.',
      meta: 'Dukungan Krisis · 24 Jam',
      url: 'konseling.html#bantuan',
      keywords: 'darurat krisis bahaya tolong 119 112 sejiwa tidak aman segera prioritas',
    },

    /* 3. Pertanyaan Umum (FAQ) */
    {
      id: 'faq-rahasia',
      group: 'Pertanyaan Umum (FAQ)',
      title: 'Apakah cerita saya benar-benar dirahasiakan?',
      summary: 'Layanan BK terikat asas kerahasiaan profesi konselor dan tidak dibagikan tanpa izinmu.',
      meta: 'FAQ · Kerahasiaan',
      url: 'konseling.html#faq',
      keywords: 'rahasia privasi bocor aman kode etik orang tua wali kelas tahu',
    },
    {
      id: 'faq-biaya',
      group: 'Pertanyaan Umum (FAQ)',
      title: 'Apakah layanan konseling BK ini berbayar?',
      summary: 'Seluruh layanan di Ruang Sahabat BK sepenuhnya gratis bagi siswa dan orang tua/wali.',
      meta: 'FAQ · Biaya',
      url: 'konseling.html#faq',
      keywords: 'biaya bayar gratis harga uang',
    },
  ];

  function getSearchItems() {
    const articles = Array.isArray(window.RSBK_DATA?.articles) ? window.RSBK_DATA.articles : [];
    const articleItems = articles.map((article) => ({
      id: `art-${article.id}`,
      group: 'Panduan Pustaka',
      title: article.title,
      summary: article.searchSummary || article.excerpt,
      meta: `${article.category} · ${article.readTime}`,
      url: `artikel.html?baca=${encodeURIComponent(article.id)}`,
      keywords: article.keywords || `${article.category} ${article.title}`.toLowerCase(),
    }));
    return [...articleItems, ...STATIC_SEARCH_ITEMS];
  }

  const SITUATION_CHIPS = [
    { label: 'Cemas ujian', query: 'cemas ujian' },
    { label: 'Bingung jurusan', query: 'jurusan' },
    { label: 'Capek / burnout', query: 'burnout' },
    { label: 'Perundungan', query: 'bullying' },
    { label: 'Cerita anonim', query: 'anonim' },
  ];

  const CRISIS_TERMS = ['darurat', 'krisis', 'bahaya', 'tidak aman', 'tolong', '119', '112', 'sejiwa', 'bunuh', 'menyakiti'];

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  function getFocusableElements(container) {
    return $$(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    );
  }

  const MAX_QUERY_LEN = 120;
  const MAX_HIGHLIGHT_TOKENS = 8;

  function isSafeRelativeUrl(url) {
    if (typeof url !== 'string' || !url) return false;
    const trimmed = url.trim();
    if (/^(?:javascript|data|vbscript|file):/i.test(trimmed)) return false;
    if (trimmed.startsWith('//')) return false;
    return /^(?:[a-z0-9_-]+\.html(?:[?#][^<>"]*)?|#[a-z0-9_-]+|tel:[0-9+]+)$/i.test(trimmed);
  }

  function appendHighlightedText(parent, text, query) {
    const clean = String(query || '').slice(0, MAX_QUERY_LEN).trim();
    if (!clean) {
      parent.textContent = text;
      return;
    }
    const tokens = Array.from(
      new Set(
        clean
          .split(/\s+/)
          .filter((t) => t.length >= 2)
          .slice(0, MAX_HIGHLIGHT_TOKENS)
      )
    ).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!tokens.length) {
      parent.textContent = text;
      return;
    }
    const regex = new RegExp(`(${tokens.join('|')})`, 'gi');
    const parts = text.split(regex);
    parts.forEach((part) => {
      if (!part) return;
      if (regex.test(part)) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        parent.appendChild(mark);
      } else {
        parent.appendChild(document.createTextNode(part));
      }
      regex.lastIndex = 0;
    });
  }

  function hasCrisisIntent(query) {
    const q = String(query || '').slice(0, MAX_QUERY_LEN).trim().toLowerCase();
    if (!q) return false;
    return CRISIS_TERMS.some((term) => q.includes(term));
  }

  function searchItems(query) {
    const q = String(query || '').slice(0, MAX_QUERY_LEN).trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean).slice(0, MAX_HIGHLIGHT_TOKENS);

    return getSearchItems()
      .map((item) => {
        const titleLower = item.title.toLowerCase();
        const summaryLower = item.summary.toLowerCase();
        const metaLower = item.meta.toLowerCase();
        const haystack = `${titleLower} ${summaryLower} ${metaLower} ${item.keywords}`;
        const matchesAll = tokens.every((t) => haystack.includes(t));
        if (!matchesAll) return null;

        let score = 1;
        if (titleLower.includes(q)) score += 6;
        tokens.forEach((t) => {
          if (titleLower.includes(t)) score += 3;
          if (item.keywords.includes(t)) score += 2;
        });
        return { item, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }

  function createDrawerMarkup() {
    const backdrop = document.createElement('div');
    backdrop.className = 'search-backdrop';
    backdrop.id = 'searchBackdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'searchDrawerTitle');
    backdrop.hidden = true;

    backdrop.innerHTML = `
      <div class="search-drawer" id="searchDrawer">
        <div class="search-drawer-top">
          <div class="search-drawer-head">
            <div>
              <span class="section-kicker">Katalog Cepat Ruang BK</span>
              <h2 class="search-drawer-title" id="searchDrawerTitle">Lagi cari apa atau sedang merasakan apa?</h2>
            </div>
            <button type="button" class="reader-close-btn" id="searchCloseBtn" aria-label="Tutup panel pencarian">&times;</button>
          </div>

          <div class="search-input-wrap">
            <label for="globalSearchInput" class="sr-only">Cari panduan, layanan konseling, atau topik perasaan</label>
            <input
              type="search"
              id="globalSearchInput"
              class="search-drawer-input"
              maxlength="120"
              placeholder="Ketik perasaan atau topik: cemas ujian, burnout, jurusan, anonim..."
              autocomplete="off"
              spellcheck="false"
            />
            <button type="button" class="search-clear-btn" id="searchClearBtn" hidden>Bersihkan</button>
          </div>
        </div>

        <div class="search-drawer-scroll">
          <div class="search-chips-wrap" id="searchChipsWrap">
            <span class="section-meta">Sering dicari siswa:</span>
            <div class="search-chips" id="searchChips"></div>
          </div>

          <div class="search-emergency-banner" id="searchEmergencyBanner" hidden>
            <div>
              <span class="search-emergency-tag">Dukungan Darurat</span>
              <p>Jika kamu atau temanmu merasa tidak aman saat ini, kamu bisa langsung menghubungi layanan resmi 24 jam.</p>
            </div>
            <div class="search-emergency-actions">
              <a href="tel:119" class="btn btn-cream btn-sm">Telepon SEJIWA 119</a>
              <a href="konseling.html#bantuan" class="btn btn-outline-cream btn-sm">Lihat Semua Bantuan</a>
            </div>
          </div>

          <div class="search-results" id="searchResults" aria-live="polite"></div>

          <div class="search-empty" id="searchEmpty" hidden>
            <h3>Belum menemukan hasil yang pas.</h3>
            <p>Coba kata kunci yang lebih singkat, atau kamu bisa langsung menuliskan ceritamu secara anonim ke konselor BK.</p>
            <div class="search-empty-actions">
              <button type="button" class="btn btn-outline btn-sm" id="searchEmptyReset">Reset Pencarian</button>
              <a href="konseling.html?layanan=Curhat+%2F+Aduan+Anonim#janji-temu" class="btn btn-primary btn-sm">Cerita Anonim ke Konselor</a>
            </div>
          </div>
        </div>

        <div class="search-drawer-foot">
          <span class="section-meta">Gunakan panah atas/bawah untuk memilih, Enter untuk membuka, dan Esc untuk menutup.</span>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    return backdrop;
  }

  function initGlobalSearch() {
    const triggerBtn = $('#searchToggle');
    if (!triggerBtn) return;

    const backdrop = createDrawerMarkup();
    const input = $('#globalSearchInput', backdrop);
    const closeBtn = $('#searchCloseBtn', backdrop);
    const clearBtn = $('#searchClearBtn', backdrop);
    const chipsWrap = $('#searchChipsWrap', backdrop);
    const chipsContainer = $('#searchChips', backdrop);
    const emergencyBanner = $('#searchEmergencyBanner', backdrop);
    const resultsEl = $('#searchResults', backdrop);
    const emptyEl = $('#searchEmpty', backdrop);
    const emptyResetBtn = $('#searchEmptyReset', backdrop);

    let lastTrigger = null;
    let activeIndex = -1;

    /* Render situation chips */
    SITUATION_CHIPS.forEach((chip) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-chip';
      btn.textContent = chip.label;
      btn.addEventListener('click', () => {
        input.value = chip.query;
        renderResults(chip.query);
        input.focus();
      });
      chipsContainer.appendChild(btn);
    });

    function getResultLinks() {
      return $$('.search-item', resultsEl);
    }

    function setActiveResult(nextIdx) {
      const links = getResultLinks();
      if (!links.length) {
        activeIndex = -1;
        return;
      }
      if (nextIdx < 0) nextIdx = links.length - 1;
      if (nextIdx >= links.length) nextIdx = 0;
      activeIndex = nextIdx;

      links.forEach((el, idx) => {
        const isCurrent = idx === activeIndex;
        el.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function renderDefaultDirectory() {
      resultsEl.replaceChildren();
      const allItems = getSearchItems();
      const highlightIds = ['svc-individu', 'svc-anonim', 'tool-napas', 'art-cemas-ujian-5-menit'];
      const quickHighlights = highlightIds
        .map((id) => allItems.find((item) => item.id === id))
        .filter(Boolean);

      const groupEl = document.createElement('div');
      groupEl.className = 'search-group';

      const label = document.createElement('p');
      label.className = 'search-group-label';
      label.textContent = 'Akses Cepat Pilihan';
      groupEl.appendChild(label);

      const list = document.createElement('div');
      list.className = 'search-group-list';

      quickHighlights.forEach((item) => {
        list.appendChild(buildResultLink(item, ''));
      });

      groupEl.appendChild(list);
      resultsEl.appendChild(groupEl);
    }

    function buildResultLink(item, query) {
      const link = document.createElement('a');
      link.className = 'search-item';
      link.href = isSafeRelativeUrl(item.url) ? item.url : 'index.html';

      const body = document.createElement('div');
      body.className = 'search-item-body';

      const title = document.createElement('strong');
      title.className = 'search-item-title';
      appendHighlightedText(title, item.title, query);

      const desc = document.createElement('span');
      desc.className = 'search-item-summary';
      appendHighlightedText(desc, item.summary, query);

      body.append(title, desc);

      const meta = document.createElement('span');
      meta.className = 'search-item-meta';
      meta.textContent = item.meta;

      link.append(body, meta);

      link.addEventListener('click', () => {
        closeDrawer(false);
      });

      return link;
    }

    function renderResults(query) {
      const trimmed = query.trim();
      clearBtn.hidden = trimmed.length === 0;
      chipsWrap.hidden = trimmed.length > 0;
      emergencyBanner.hidden = !hasCrisisIntent(trimmed);
      activeIndex = -1;

      if (!trimmed) {
        emptyEl.hidden = true;
        renderDefaultDirectory();
        return;
      }

      const matches = searchItems(trimmed);
      resultsEl.replaceChildren();

      if (matches.length === 0) {
        emptyEl.hidden = false;
        return;
      }

      emptyEl.hidden = true;

      /* Group matches preserving category clarity */
      const grouped = new Map();
      matches.forEach((item) => {
        if (!grouped.has(item.group)) grouped.set(item.group, []);
        grouped.get(item.group).push(item);
      });

      grouped.forEach((items, groupName) => {
        const groupEl = document.createElement('div');
        groupEl.className = 'search-group';

        const label = document.createElement('p');
        label.className = 'search-group-label';
        label.textContent = `${groupName} (${items.length})`;
        groupEl.appendChild(label);

        const list = document.createElement('div');
        list.className = 'search-group-list';
        items.forEach((item) => {
          list.appendChild(buildResultLink(item, trimmed));
        });

        groupEl.appendChild(list);
        resultsEl.appendChild(groupEl);
      });

      setActiveResult(0);
    }

    function openDrawer() {
      if (!backdrop.hidden) return;
      lastTrigger = document.activeElement;
      backdrop.hidden = false;
      triggerBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      renderResults(input.value);
      requestAnimationFrame(() => input.focus());
    }

    function closeDrawer(restoreFocus = true) {
      if (backdrop.hidden) return;
      backdrop.hidden = true;
      triggerBtn.setAttribute('aria-expanded', 'false');
      if (!$('[role="dialog"]:not([hidden])')) {
        document.body.style.overflow = '';
      }
      if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }

    triggerBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', () => closeDrawer(true));

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeDrawer(true);
    });

    clearBtn.addEventListener('click', () => {
      input.value = '';
      renderResults('');
      input.focus();
    });

    emptyResetBtn.addEventListener('click', () => {
      input.value = '';
      renderResults('');
      input.focus();
    });

    input.addEventListener('input', () => {
      renderResults(input.value);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveResult(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveResult(activeIndex - 1);
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        const links = getResultLinks();
        if (links[activeIndex]) {
          e.preventDefault();
          links[activeIndex].click();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      /* Global '/' shortcut when not focused inside a field or modal */
      if (
        e.key === '/' &&
        backdrop.hidden &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        if ($('[role="dialog"]:not([hidden])')) return;
        const tag = document.activeElement?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          openDrawer();
        }
        return;
      }

      if (backdrop.hidden) return;

      if (e.key === 'Escape') {
        closeDrawer(true);
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements(backdrop);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initGlobalSearch);
})();
