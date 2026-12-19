/* Ruang Sahabat BK - Interactive Application Logic */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'rsbk_theme',
    appointments: 'rsbk_appointments_v1',
  };

  // Tempel URL Web App Google Apps Script (berakhiran /exec) di sini setelah deploy docs/google-apps-script.gs
  const GOOGLE_SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycby-4_gVEI3pfigAVhqQa61xuVuErYTB0XZobAwhjczBYZ7Gg-8-jnroKTVIiwnRTASQCg/exec';
  const SHEET_REQUEST_TIMEOUT_MS = 12000;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function formatLocalISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const SLOT_MINUTES = {
    '08.30 WIB': 8 * 60 + 30,
    '10.00 WIB': 10 * 60,
    '11.30 WIB': 11 * 60 + 30,
    '13.00 WIB': 13 * 60,
  };

  const COUNSELOR_SCHEDULES = {
    'Konselor Pribadi & Emosi': { days: [1, 2, 3], label: 'Senin–Rabu' },
    'Konselor Karir & Studi Lanjut': { days: [2, 3, 4, 5], label: 'Selasa–Jumat' },
    'Konselor Sosial & Belajar': { days: [1, 2, 3, 4], label: 'Senin–Kamis' },
  };

  function getTodayLocalISO() {
    return formatLocalISO(getWibDate());
  }

  function getNextSchoolDayISO() {
    const date = getWibDate();
    const minutes = date.getHours() * 60 + date.getMinutes();
    if (date.getDay() >= 1 && date.getDay() <= 5 && minutes >= 13 * 60) {
      date.setDate(date.getDate() + 1);
    }
    const day = date.getDay();
    if (day === 6) date.setDate(date.getDate() + 2); // Sat -> Mon
    if (day === 0) date.setDate(date.getDate() + 1); // Sun -> Mon
    return formatLocalISO(date);
  }

  function getDayOfWeekISO(isoDate) {
    const parts = (isoDate || '').split('-');
    if (parts.length !== 3) return -1;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.getDay();
  }

  function isWeekendISO(isoDate) {
    const day = getDayOfWeekISO(isoDate);
    return day === 0 || day === 6;
  }

  function isAppointmentPast(item) {
    const todayISO = getTodayLocalISO();
    if (!item?.tanggal) return false;
    if (item.tanggal < todayISO) return true;
    if (item.tanggal > todayISO) return false;
    const slotMin = SLOT_MINUTES[item.waktu];
    if (typeof slotMin !== 'number') return false;
    const wib = getWibDate();
    return wib.getHours() * 60 + wib.getMinutes() > slotMin;
  }

  function formatDateID(isoDate) {
    if (!isoDate) return '-';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function sanitizeText(value, maxLen = 200) {
    if (typeof value !== 'string') return '';
    return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
  }

  function generateTicketCode() {
    const now = getWibDate();
    const md = String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const len = 6;
    let rand = '';
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const bytes = new Uint32Array(len);
      window.crypto.getRandomValues(bytes);
      for (let i = 0; i < len; i += 1) {
        rand += chars[bytes[i] % chars.length];
      }
    } else {
      for (let i = 0; i < len; i += 1) {
        rand += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    return `BK-${md}-${rand}`;
  }

  function showToast(message) {
    const container = $('#toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  Object.defineProperty(window, 'RSBK', {
    value: Object.freeze({ showToast }),
    writable: false,
    configurable: false,
  });

  function scrollToBooking() {
    const section = $('#janji-temu');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function getFocusableElements(container) {
    return $$(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    );
  }

  function initYear() {
    const yearEl = $('#currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function getWibDate() {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utcMs + 7 * 3600000);
  }

  function hasOpenDialog() {
    return Boolean($('[role="dialog"]:not([hidden])'));
  }

  /* Real-time WIB office hours check: Mon-Fri 08:00-14:30 WIB (UTC+7) */
  function initOfficeStatus() {
    const statusEls = $$('[data-office-status]');
    if (!statusEls.length) return;

    const update = () => {
      const wib = getWibDate();
      const day = wib.getDay(); // 0=Sun, 1=Mon ... 5=Fri, 6=Sat
      const minutes = wib.getHours() * 60 + wib.getMinutes();
      const isOpen = day >= 1 && day <= 5 && minutes >= 8 * 60 && minutes <= 14 * 60 + 30;

      statusEls.forEach((el) => {
        const textEl = $('[data-office-text]', el);
        el.classList.toggle('is-open', isOpen);
        el.classList.toggle('is-closed', !isOpen);
        if (textEl) {
          textEl.textContent = isOpen ? 'Ruang BK Buka' : 'Di Luar Jam Layanan';
        }
      });
    };

    update();
    setInterval(update, 60000);
  }

  function initTheme() {
    const root = document.documentElement;
    const toggleBtn = $('#themeToggle');
    const labelEl = $('#themeLabel');
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme);
    } catch {
      saved = null;
    }

    if (saved === 'dark' || saved === 'light') {
      root.setAttribute('data-theme', saved);
    }

    const isDarkActive = () => {
      const currentAttr = root.getAttribute('data-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return currentAttr ? currentAttr === 'dark' : prefersDark;
    };

    const syncThemeColorMeta = (dark) => {
      const color = dark ? '#0f2d29' : '#1b8a78';
      $$('meta[name="theme-color"]').forEach((meta) => {
        meta.setAttribute('content', color);
      });
    };

    const syncLabel = () => {
      const dark = isDarkActive();
      syncThemeColorMeta(dark);
      if (labelEl) {
        labelEl.textContent = dark ? 'Pagi' : 'Malam';
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(dark));
        toggleBtn.setAttribute('aria-label', dark ? 'Aktifkan mode Pagi' : 'Aktifkan mode Malam');
      }
    };

    syncLabel();
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
      const nextTheme = isDarkActive() ? 'light' : 'dark';
      root.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
      } catch {
        // Ignore storage errors in private browsing
      }
      syncLabel();
      showToast(nextTheme === 'dark' ? 'Mode Malam aktif' : 'Mode Pagi aktif');
    });
  }

  function initMobileNav() {
    const menuToggle = $('#menuToggle');
    const navLinks = $('#navLinks');
    if (!menuToggle || !navLinks) return;

    const closeMenu = (restoreFocus = false) => {
      if (!navLinks.classList.contains('open')) return;
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) menuToggle.focus();
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    $$('a', navLinks).forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu(true);
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      const header = $('.site-header');
      if (header && !header.contains(e.target)) {
        closeMenu(false);
      }
    });
  }

  function initCounselorAvailability() {
    const wib = getWibDate();
    const today = wib.getDay();
    const minutes = wib.getHours() * 60 + wib.getMinutes();
    const stillOpenToday = minutes <= 14 * 60 + 30;

    $$('.counselor-card').forEach((card) => {
      const days = (card.dataset.days || '')
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n));
      const badge = $('[data-availability]', card);
      if (!badge) return;

      if (days.includes(today) && stillOpenToday) {
        badge.textContent = 'Tersedia Hari Ini';
        badge.classList.add('available');
      } else if (days.includes(today)) {
        badge.textContent = 'Jadwal Hari Ini (Tutup)';
        badge.classList.remove('available');
      } else {
        badge.textContent = 'Jadwal Berikutnya';
        badge.classList.remove('available');
      }
    });
  }

  const MOOD_RESPONSES = {
    tenang: {
      message: 'Saat pikiran sedang tenang adalah waktu yang pas untuk menyusun target belajar atau rencana jurusan kuliahmu.',
      actionLabel: 'Diskusi Karir & Masa Depan',
      action: () => prefillBooking({ service: 'Karir & Studi Lanjut', counselor: 'Konselor Karir & Studi Lanjut' }),
      articleUrl: 'artikel.html?baca=memilih-jurusan-tanpa-fomo',
      articleLabel: 'Baca: Cara Memilih Jurusan',
    },
    lelah: {
      message: 'Wajar sekali merasa lelah setelah banyak tuntutan. Beri dirimu izin untuk jeda sejenak dan atur napas sebelum melanjutkan aktivitas.',
      actionLabel: 'Mulai Latihan Napas 4-7-8',
      action: () => startBreathingFromShortcut(),
      articleUrl: 'artikel.html?baca=mengenali-tanda-burnout',
      articleLabel: 'Baca: Tanda Burnout Belajar',
    },
    cemas: {
      message: 'Saat cemas datang, pikiran terasa penuh. Tenangkan detak jantungmu dulu lewat latihan pernapasan singkat, atau ceritakan bebanmu ke konselor.',
      actionLabel: 'Mulai Latihan Napas',
      action: () => startBreathingFromShortcut(),
      articleUrl: 'artikel.html?baca=cemas-ujian-5-menit',
      articleLabel: 'Baca: Teknik 5 Menit Kelola Cemas',
    },
    sedih: {
      message: 'Perasaan sedihmu valid, dan kamu tidak harus menyimpannya sendirian. Ruang BK siap mendengarkan dengan aman dan tanpa menghakimi.',
      actionLabel: 'Jadwalkan Konseling Privat',
      action: () => prefillBooking({ service: 'Konseling Individu', counselor: 'Konselor Pribadi & Emosi' }),
      articleUrl: 'artikel.html?baca=overthinking-malam-hari',
      articleLabel: 'Baca: Atasi Overthinking Malam',
    },
    bingung: {
      message: 'Bingung menentukan langkah itu sangat manusiawi. Mengobrol dengan konselor karir atau sosial bisa membantumu memetakan pilihan dengan lebih jernih.',
      actionLabel: 'Konsultasi Bidang Karir',
      action: () => prefillBooking({ service: 'Karir & Studi Lanjut', counselor: 'Konselor Karir & Studi Lanjut' }),
      articleUrl: 'artikel.html?baca=strategi-snbp-snbt',
      articleLabel: 'Baca: Strategi SNBP & SNBT',
    },
  };

  function initMoodCheckIn() {
    const buttons = $$('.mood-btn');
    const feedbackBox = $('#moodFeedback');
    const messageEl = $('#moodMessage');
    const actionBtn = $('#moodActionBtn');
    const articleLink = $('#moodArticleLink');
    if (!buttons.length || !feedbackBox || !messageEl || !actionBtn) return;

    let currentAction = null;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const moodKey = btn.dataset.mood;
        const data = MOOD_RESPONSES[moodKey];
        if (!data) return;

        buttons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('active', isCurrent);
          b.setAttribute('aria-pressed', String(isCurrent));
        });
        messageEl.textContent = data.message;
        actionBtn.textContent = data.actionLabel;
        currentAction = data.action;
        if (articleLink) {
          if (data.articleUrl) {
            articleLink.href = data.articleUrl;
            articleLink.textContent = data.articleLabel || 'Baca panduan terkait';
            articleLink.hidden = false;
          } else {
            articleLink.hidden = true;
          }
        }
        feedbackBox.hidden = false;
      });
    });

    actionBtn.addEventListener('click', () => {
      if (typeof currentAction === 'function') {
        currentAction();
      }
    });
  }

  const BREATH_PHASES = [
    { name: 'Tarik Napas', duration: 4, className: 'inhale', instruction: 'Tarik napas perlahan lewat hidung (4 detik)...' },
    { name: 'Tahan', duration: 7, className: 'hold', instruction: 'Tahan napas dengan bahu rileks (7 detik)...' },
    { name: 'Hembuskan', duration: 8, className: 'exhale', instruction: 'Hembuskan perlahan lewat mulut (8 detik)...' },
  ];

  let breathingController = null;

  function initBreathingExercise() {
    const circle = $('#breathCircle');
    const phaseEl = $('#breathPhase');
    const timerEl = $('#breathTimer');
    const instructionEl = $('#breathInstruction');
    const cyclesEl = $('#breathCycles');
    const startBtn = $('#breathStartBtn');
    const resetBtn = $('#breathResetBtn');
    const soundBtn = $('#breathSoundBtn');

    if (!circle || !startBtn || !resetBtn) return;

    let intervalId = null;
    let isRunning = false;
    let phaseIndex = 0;
    let remaining = BREATH_PHASES[0].duration;
    let cycles = 0;
    let soundEnabled = false;
    let audioCtx = null;

    const playBreathChime = (className) => {
      if (!soundEnabled) return;
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioCtx) audioCtx = new AudioCtor();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const freqMap = { inhale: 396, hold: 440, exhale: 330 };
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freqMap[className] || 396;
        const now = audioCtx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.06, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
      } catch {
        // Ignore Web Audio errors on restricted devices
      }
    };

    soundBtn?.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.setAttribute('aria-pressed', String(soundEnabled));
      soundBtn.classList.toggle('is-active', soundEnabled);
      soundBtn.textContent = soundEnabled ? 'Suara: Aktif' : 'Suara: Mati';
      if (soundEnabled) {
        playBreathChime('inhale');
      }
    });

    const applyPhaseVisual = (durationOverride, shouldChime = true) => {
      const phase = BREATH_PHASES[phaseIndex];
      circle.style.transform = '';
      circle.style.transitionDuration = durationOverride != null ? `${durationOverride}s` : '';
      circle.classList.remove('inhale', 'hold', 'exhale');
      void circle.offsetWidth;
      circle.classList.add(phase.className);
      phaseEl.textContent = phase.name;
      timerEl.textContent = `${remaining} dtk`;
      instructionEl.textContent = phase.instruction;
      if (shouldChime) playBreathChime(phase.className);
    };

    const tick = () => {
      remaining -= 1;
      if (remaining <= 0) {
        phaseIndex += 1;
        if (phaseIndex >= BREATH_PHASES.length) {
          phaseIndex = 0;
          cycles += 1;
          cyclesEl.textContent = `Siklus: ${cycles}`;
          if (cycles === 3) {
            showToast('Bagus! Kamu sudah menyelesaikan 3 siklus napas 4-7-8.');
          }
        }
        remaining = BREATH_PHASES[phaseIndex].duration;
        applyPhaseVisual();
      } else {
        timerEl.textContent = `${remaining} dtk`;
      }
    };

    const start = () => {
      if (isRunning) return;
      const isResuming = circle.style.transform !== '';
      isRunning = true;
      startBtn.textContent = 'Jeda Latihan';
      if (isResuming) {
        const phase = BREATH_PHASES[phaseIndex];
        circle.style.transitionDuration = `${remaining}s`;
        circle.style.transform = '';
        circle.classList.remove('inhale', 'hold', 'exhale');
        void circle.offsetWidth;
        circle.classList.add(phase.className);
        phaseEl.textContent = phase.name;
        timerEl.textContent = `${remaining} dtk`;
        instructionEl.textContent = phase.instruction;
      } else {
        applyPhaseVisual();
      }
      intervalId = setInterval(tick, 1000);
    };

    const pause = () => {
      isRunning = false;
      clearInterval(intervalId);
      intervalId = null;
      const computedTransform = getComputedStyle(circle).transform;
      circle.style.transitionDuration = '0s';
      circle.style.transform = computedTransform && computedTransform !== 'none' ? computedTransform : 'scale(1)';
      startBtn.textContent = 'Lanjutkan';
      instructionEl.textContent = 'Latihan dijeda. Tekan Lanjutkan kapan pun kamu siap.';
    };

    const reset = () => {
      isRunning = false;
      clearInterval(intervalId);
      intervalId = null;
      phaseIndex = 0;
      remaining = BREATH_PHASES[0].duration;
      cycles = 0;
      circle.style.transitionDuration = '';
      circle.style.transform = '';
      circle.classList.remove('inhale', 'hold', 'exhale');
      phaseEl.textContent = 'Siap';
      timerEl.textContent = '4 · 7 · 8';
      instructionEl.textContent = 'Tekan Mulai dan ikuti lingkaran yang mengembang perlahan.';
      cyclesEl.textContent = 'Siklus: 0';
      startBtn.textContent = 'Mulai Latihan';
    };

    startBtn.addEventListener('click', () => {
      if (isRunning) {
        pause();
      } else {
        start();
      }
    });

    resetBtn.addEventListener('click', reset);

    breathingController = { start, reset };
  }

  function startBreathingFromShortcut() {
    const card = $('.jeda-col-breath');
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (breathingController) {
      breathingController.reset();
      breathingController.start();
    }
  }

  function prefillBooking({ service, counselor, urgent } = {}) {
    const form = $('#bookingForm');
    if (!form) {
      const params = new URLSearchParams();
      if (service) params.set('layanan', service);
      if (counselor) params.set('konselor', counselor);
      if (urgent) params.set('urgensi', 'Segera');
      const query = params.toString();
      window.location.href = `konseling.html${query ? `?${query}` : ''}#janji-temu`;
      return;
    }

    const serviceSelect = $('#jenisLayanan');
    const counselorSelect = $('#pilihKonselor');

    if (service && serviceSelect) {
      serviceSelect.value = service;
    }
    if (counselor && counselorSelect) {
      counselorSelect.value = counselor;
    }
    if (urgent) {
      const urgentRadio = $('input[name="urgensi"][value="Segera"]');
      if (urgentRadio) urgentRadio.checked = true;
    }

    scrollToBooking();
    showToast('Formulir sudah disesuaikan dengan pilihanmu.');
  }

  function initQuickSelectButtons() {
    $$('.select-service-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        prefillBooking({ service: btn.dataset.service });
      });
    });

    $$('.select-counselor-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        prefillBooking({
          counselor: btn.dataset.counselor,
          service: btn.dataset.service,
        });
      });
    });

    const urgentBtn = $('#urgentFormBtn');
    if (urgentBtn) {
      urgentBtn.addEventListener('click', () => {
        prefillBooking({ service: 'Konseling Individu', urgent: true });
      });
    }
  }

  const MAX_STORED_APPOINTMENTS = 50;

  function sanitizeAppointmentRecord(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const ticket = sanitizeText(raw.ticket, 24);
    const layanan = sanitizeText(raw.layanan, 80);
    const tanggal = sanitizeText(raw.tanggal, 16);
    const waktu = sanitizeText(raw.waktu, 24);
    if (!ticket || !layanan || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return null;
    return {
      ticket,
      nama: sanitizeText(raw.nama, 100) || 'Anonim',
      status: sanitizeText(raw.status, 80) || 'Anonim',
      layanan,
      konselor: sanitizeText(raw.konselor, 80) || 'Pilihkan Bidang Terbaik',
      tanggal,
      waktu,
      metode: sanitizeText(raw.metode, 60) || 'Tatap Muka (Ruang BK)',
      urgensi: raw.urgensi === 'Segera' ? 'Segera' : 'Normal',
      topik: sanitizeText(raw.topik, 500),
      createdAt: sanitizeText(raw.createdAt, 40),
    };
  }

  function loadAppointments() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.appointments);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .slice(0, MAX_STORED_APPOINTMENTS)
        .map(sanitizeAppointmentRecord)
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveAppointments(list) {
    try {
      const clean = Array.isArray(list)
        ? list.slice(0, MAX_STORED_APPOINTMENTS).map(sanitizeAppointmentRecord).filter(Boolean)
        : [];
      localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(clean));
      return true;
    } catch {
      return false;
    }
  }

  function renderHistory() {
    const listEl = $('#historyList');
    const countEl = $('#historyCount');
    const footerEl = $('#historyFooter');
    if (!listEl || !countEl || !footerEl) return;

    const appointments = loadAppointments();
    countEl.textContent = String(appointments.length);
    footerEl.hidden = appointments.length === 0;
    if (appointments.length === 0) {
      const clearBtn = $('#clearHistoryBtn');
      if (clearBtn && clearBtn.dataset.confirming === 'true') {
        clearBtn.dataset.confirming = 'false';
        clearBtn.classList.remove('is-confirming');
        clearBtn.textContent = 'Hapus Semua Riwayat (Privasi)';
      }
    }
    listEl.replaceChildren();

    if (appointments.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'history-empty';
      empty.textContent = 'Belum ada pengajuan janji temu. Isi formulir di samping untuk membuat tiket konseling pertamamu.';
      listEl.appendChild(empty);
      return;
    }

    appointments.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'history-item';

      const head = document.createElement('div');
      head.className = 'history-item-head';

      const ticket = document.createElement('span');
      ticket.className = 'ticket-tag';
      ticket.textContent = item.ticket;
      head.appendChild(ticket);

      const headTags = document.createElement('div');
      headTags.className = 'history-head-tags';

      const statusTag = document.createElement('span');
      const past = isAppointmentPast(item);
      statusTag.className = `schedule-status-tag ${past ? 'is-past' : 'is-upcoming'}`;
      statusTag.textContent = past ? 'Lewat Jadwal' : 'Terjadwal';
      headTags.appendChild(statusTag);

      if (item.urgensi === 'Segera') {
        const urgent = document.createElement('span');
        urgent.className = 'urgency-tag';
        urgent.textContent = 'Prioritas';
        headTags.appendChild(urgent);
      }

      head.appendChild(headTags);

      const body = document.createElement('div');
      body.className = 'history-item-body';

      const title = document.createElement('h4');
      title.textContent = item.layanan;

      const meta = document.createElement('div');
      meta.className = 'history-meta';

      const line1 = document.createElement('span');
      line1.textContent = `Konselor: ${item.konselor}`;
      const line2 = document.createElement('span');
      line2.textContent = `Jadwal: ${formatDateID(item.tanggal)} · ${item.waktu}`;
      const line3 = document.createElement('span');
      line3.textContent = `Metode: ${item.metode} (${item.nama})`;

      meta.append(line1, line2, line3);

      const actions = document.createElement('div');
      actions.className = 'history-item-actions';

      const detailBtn = document.createElement('button');
      detailBtn.type = 'button';
      detailBtn.className = 'history-detail-btn';
      detailBtn.textContent = 'Lihat detail';
      detailBtn.addEventListener('click', () => {
        openConfirmModal(item, { isReview: true });
      });

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'history-copy-btn';
      copyBtn.textContent = 'Salin kode';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(item.ticket);
          showToast(`Kode tiket ${item.ticket} disalin.`);
        } catch {
          showToast(`Catat kode tiketmu: ${item.ticket}`);
        }
      });

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'history-cancel-btn';
      cancelBtn.textContent = 'Batalkan';
      let cancelTimer = null;
      cancelBtn.addEventListener('click', () => {
        if (cancelBtn.dataset.confirming !== 'true') {
          cancelBtn.dataset.confirming = 'true';
          cancelBtn.classList.add('is-confirming');
          cancelBtn.textContent = 'Klik lagi: Yakin batal?';
          cancelTimer = setTimeout(() => {
            cancelBtn.dataset.confirming = 'false';
            cancelBtn.classList.remove('is-confirming');
            cancelBtn.textContent = 'Batalkan';
          }, 4000);
          return;
        }
        clearTimeout(cancelTimer);
        const updated = loadAppointments().filter((entry) => entry.ticket !== item.ticket);
        saveAppointments(updated);
        renderHistory();
        showToast(`Tiket ${item.ticket} dibatalkan.`);
      });

      actions.append(detailBtn, copyBtn, cancelBtn);
      body.append(title, meta, actions);
      card.append(head, body);
      listEl.appendChild(card);
    });
  }

  let lastConfirmTrigger = null;

  function openConfirmModal(record, { isReview = false, syncStatus = null } = {}) {
    const modal = $('#confirmModal');
    const titleEl = $('#modalTitle');
    const codeEl = $('#modalTicketCode');
    const summaryEl = $('#modalSummary');
    if (!modal || !codeEl || !summaryEl) return;

    lastConfirmTrigger = document.activeElement;
    if (titleEl) {
      if (isReview) {
        titleEl.textContent = 'Detail tiket konselingmu.';
      } else if (syncStatus === 'failed') {
        titleEl.textContent = 'Tiket tersimpan di perangkatmu.';
      } else {
        titleEl.textContent = 'Pesanmu sudah kami simpan.';
      }
    }
    codeEl.textContent = record.ticket;
    summaryEl.replaceChildren();

    const rows = [
      ['Nama', record.nama],
      ['Layanan', record.layanan],
      ['Konselor', record.konselor],
      ['Jadwal', `${formatDateID(record.tanggal)}, ${record.waktu}`],
      ['Metode', record.metode],
      ['Urgensi', record.urgensi],
    ];
    if (record.topik) {
      rows.push(['Topik', record.topik]);
    }
    if (syncStatus === 'synced') {
      rows.push(['Status Kirim', 'Terkirim ke Ruang BK']);
    } else if (syncStatus === 'failed') {
      rows.push(['Status Kirim', 'Belum terkirim (tersimpan lokal)']);
    }

    rows.forEach(([label, value]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      row.append(dt, dd);
      summaryEl.appendChild(row);
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#closeModalBtn')?.focus();
  }

  function initModal() {
    const modal = $('#confirmModal');
    const closeBtn = $('#closeModalBtn');
    const copyBtn = $('#copyTicketBtn');
    const codeEl = $('#modalTicketCode');
    if (!modal) return;

    const closeModal = () => {
      modal.hidden = true;
      if (!hasOpenDialog()) {
        document.body.style.overflow = '';
      }
      if (lastConfirmTrigger && typeof lastConfirmTrigger.focus === 'function') {
        lastConfirmTrigger.focus();
      }
      lastConfirmTrigger = null;
    };

    closeBtn?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusableElements(modal);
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

    const printBtn = $('#printTicketBtn');

    copyBtn?.addEventListener('click', async () => {
      const code = codeEl?.textContent || '';
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        showToast(`Kode tiket ${code} disalin.`);
      } catch {
        showToast(`Catat kode tiketmu: ${code}`);
      }
    });

    printBtn?.addEventListener('click', () => {
      document.body.classList.add('is-printing-ticket');
      const cleanup = () => {
        document.body.classList.remove('is-printing-ticket');
        window.removeEventListener('afterprint', cleanup);
      };
      window.addEventListener('afterprint', cleanup);
      window.print();
      setTimeout(cleanup, 1000);
    });
  }

  async function submitToGoogleSheet(record) {
    if (!GOOGLE_SHEET_ENDPOINT) {
      return { ok: false, skipped: true };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SHEET_REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(GOOGLE_SHEET_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(record),
        signal: controller.signal,
      });

      if (!response.ok) {
        return { ok: false, error: `HTTP ${response.status}` };
      }

      const data = await response.json();
      return data && data.ok === true
        ? { ok: true }
        : { ok: false, error: data?.error || 'Respons server tidak valid.' };
    } catch (err) {
      const isTimeout = err && err.name === 'AbortError';
      return {
        ok: false,
        error: isTimeout ? 'Koneksi terlalu lama (timeout).' : 'Tidak dapat terhubung ke server.',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function initBookingForm() {
    const form = $('#bookingForm');
    const anonCheckbox = $('#anonMode');
    const nameGroup = $('#nameFieldGroup');
    const nameInput = $('#nama');
    const statusInput = $('#status');
    const statusReq = $('#statusReq');
    const dateInput = $('#tanggal');
    const topicInput = $('#topik');
    const charCount = $('#charCount');
    const errorEl = $('#formError');
    const clearHistoryBtn = $('#clearHistoryBtn');

    if (!form) return;

    const todayISO = getTodayLocalISO();
    const defaultDateISO = getNextSchoolDayISO();
    const waktuSelect = $('#waktu');
    if (dateInput) {
      dateInput.min = todayISO;
      dateInput.value = defaultDateISO;
    }

    const syncTimeSlotAvailability = () => {
      if (!dateInput || !waktuSelect) return;
      const selectedDate = dateInput.value;
      const isToday = selectedDate === getTodayLocalISO();
      const wib = getWibDate();
      const nowMinutes = wib.getHours() * 60 + wib.getMinutes();

      Array.from(waktuSelect.options).forEach((opt) => {
        const slotMin = SLOT_MINUTES[opt.value];
        if (typeof slotMin !== 'number') return;
        const isPast = isToday && nowMinutes >= slotMin;
        opt.disabled = isPast;
        if (!opt.dataset.baseLabel) opt.dataset.baseLabel = opt.textContent;
        opt.textContent = isPast ? `${opt.dataset.baseLabel} — Terlewat` : opt.dataset.baseLabel;
      });

      if (waktuSelect.selectedOptions[0]?.disabled) {
        waktuSelect.value = '';
      }
    };

    dateInput?.addEventListener('change', syncTimeSlotAvailability);
    syncTimeSlotAvailability();

    if (topicInput && charCount) {
      topicInput.addEventListener('input', () => {
        charCount.textContent = `${topicInput.value.length} / 500`;
      });
    }

    const syncAnonUI = () => {
      const isAnon = Boolean(anonCheckbox?.checked);
      nameGroup?.classList.toggle('is-hidden', isAnon);
      if (nameInput) nameInput.required = !isAnon;
      if (statusInput) {
        statusInput.required = !isAnon;
        statusInput.placeholder = isAnon
          ? 'Opsional (boleh dikosongkan)'
          : 'Contoh: XI IPA 2 / Orang Tua';
      }
      if (statusReq) statusReq.hidden = isAnon;
    };

    anonCheckbox?.addEventListener('change', syncAnonUI);
    syncAnonUI();

    const clearFieldInvalid = (el) => {
      if (!el) return;
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    };

    const clearAllInvalid = () => {
      $$('.is-invalid', form).forEach(clearFieldInvalid);
    };

    $$('input, select, textarea', form).forEach((field) => {
      field.addEventListener('input', () => clearFieldInvalid(field));
      field.addEventListener('change', () => clearFieldInvalid(field));
    });

    const showError = (msg, targetEl) => {
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.hidden = false;
      }
      if (targetEl) {
        targetEl.classList.add('is-invalid');
        targetEl.setAttribute('aria-invalid', 'true');
        if (errorEl) targetEl.setAttribute('aria-describedby', 'formError');
        targetEl.focus();
      }
      if (errorEl) {
        const rect = errorEl.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > window.innerHeight) {
          showToast(msg);
        }
      }
    };

    const clearError = () => {
      clearAllInvalid();
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.hidden = true;
    };

    const submitBtn = $('button[type="submit"]', form);
    const submitBtnBaseText = submitBtn ? submitBtn.textContent.trim() : '';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.dataset.submitting === 'true') return;
      clearError();

      const isAnon = Boolean(anonCheckbox?.checked);
      const nama = isAnon ? 'Anonim' : sanitizeText(nameInput?.value || '', 100);
      const status = sanitizeText(statusInput?.value || '', 80) || (isAnon ? 'Anonim' : '');
      const layananEl = $('#jenisLayanan');
      const waktuEl = $('#waktu');
      const layanan = layananEl?.value || '';
      const konselor = $('#pilihKonselor')?.value || 'Pilihkan Bidang Terbaik';
      const tanggal = dateInput?.value || '';
      const waktu = waktuEl?.value || '';
      const metode = $('input[name="metode"]:checked')?.value || 'Tatap Muka (Ruang BK)';
      const urgensi = $('input[name="urgensi"]:checked')?.value === 'Segera' ? 'Segera' : 'Normal';
      const topik = sanitizeText(topicInput?.value || '', 500);

      if (!isAnon && !nama) {
        showError('Mohon isi Nama Lengkap atau aktifkan Mode Anonim.', nameInput);
        return;
      }
      if (!isAnon && !status) {
        showError('Mohon isi Kelas atau Status (misal: XI IPA 2 / Orang Tua).', statusInput);
        return;
      }
      if (!layanan) {
        showError('Mohon pilih Jenis Layanan terlebih dahulu.', layananEl);
        return;
      }
      if (!tanggal) {
        showError('Mohon pilih tanggal janji temu.', dateInput);
        return;
      }
      if (tanggal < getTodayLocalISO()) {
        showError('Tanggal tidak boleh di masa lalu. Silakan pilih hari sekolah mendatang.', dateInput);
        return;
      }
      if (isWeekendISO(tanggal)) {
        showError('Ruang BK melayani pada hari Senin sampai Jumat. Silakan pilih hari sekolah.', dateInput);
        return;
      }
      const counselorSchedule = COUNSELOR_SCHEDULES[konselor];
      if (counselorSchedule) {
        const chosenDay = getDayOfWeekISO(tanggal);
        if (!counselorSchedule.days.includes(chosenDay)) {
          showError(
            `${konselor} melayani pada hari ${counselorSchedule.label}. Silakan pilih hari tersebut atau ubah ke "Pilihkan Bidang Terbaik".`,
            dateInput
          );
          return;
        }
      }
      if (!waktu) {
        showError('Mohon pilih slot waktu yang diinginkan.', waktuEl);
        return;
      }
      const slotMin = SLOT_MINUTES[waktu];
      if (tanggal === getTodayLocalISO() && typeof slotMin === 'number') {
        const wib = getWibDate();
        if (wib.getHours() * 60 + wib.getMinutes() >= slotMin) {
          showError(`Slot ${waktu} hari ini sudah terlewat. Silakan pilih slot lain atau tanggal berikutnya.`, waktuEl);
          return;
        }
      }
      if (topik.length < 5) {
        showError('Tuliskan topik singkat minimal 5 karakter agar konselor bisa bersiap.', topicInput);
        return;
      }

      const record = {
        ticket: generateTicketCode(),
        nama,
        status,
        layanan,
        konselor,
        tanggal,
        waktu,
        metode,
        urgensi,
        topik,
        createdAt: new Date().toISOString(),
      };

      form.dataset.submitting = 'true';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = GOOGLE_SHEET_ENDPOINT ? 'Mengirim...' : 'Menyimpan...';
      }

      let syncStatus = null;
      try {
        const existing = loadAppointments();
        existing.unshift(record);
        const savedOk = saveAppointments(existing);
        if (!savedOk) {
          showError('Penyimpanan lokal browser penuh atau diblokir. Catat kode tiketmu setelah mengirim ulang atau bersihkan ruang penyimpanan.');
          return;
        }

        const result = await submitToGoogleSheet(record);
        if (result.ok) {
          syncStatus = 'synced';
          showToast('Pengajuan berhasil dikirim ke Ruang BK.');
        } else if (!result.skipped) {
          syncStatus = 'failed';
          showToast('Tersimpan lokal, namun gagal terkirim ke server. Tunjukkan kode tiketmu ke Ruang BK.');
        }

        renderHistory();
        openConfirmModal(record, { syncStatus });

        form.reset();
        syncAnonUI();
        if (dateInput) dateInput.value = getNextSchoolDayISO();
        syncTimeSlotAvailability();
        if (charCount) charCount.textContent = '0 / 500';
      } finally {
        form.dataset.submitting = 'false';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtnBaseText;
        }
      }
    });

    let clearConfirmTimer = null;
    const resetClearBtn = () => {
      if (!clearHistoryBtn) return;
      clearHistoryBtn.dataset.confirming = 'false';
      clearHistoryBtn.classList.remove('is-confirming');
      clearHistoryBtn.textContent = 'Hapus Semua Riwayat (Privasi)';
      clearTimeout(clearConfirmTimer);
      clearConfirmTimer = null;
    };

    clearHistoryBtn?.addEventListener('click', () => {
      if (clearHistoryBtn.dataset.confirming !== 'true') {
        clearHistoryBtn.dataset.confirming = 'true';
        clearHistoryBtn.classList.add('is-confirming');
        clearHistoryBtn.textContent = 'Klik sekali lagi untuk konfirmasi hapus';
        clearConfirmTimer = setTimeout(resetClearBtn, 4000);
        return;
      }
      resetClearBtn();
      saveAppointments([]);
      renderHistory();
      showToast('Semua riwayat lokal telah dihapus.');
    });

    renderHistory();
  }

  function initFAQ() {
    const questions = $$('.faq-question');
    questions.forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';

        questions.forEach((otherBtn) => {
          const otherItem = otherBtn.closest('.faq-item');
          const otherPanel = otherBtn.nextElementSibling;
          otherBtn.setAttribute('aria-expanded', 'false');
          otherItem?.classList.remove('is-open');
          if (otherPanel) otherPanel.setAttribute('aria-hidden', 'true');
        });

        if (!isExpanded) {
          btn.setAttribute('aria-expanded', 'true');
          item?.classList.add('is-open');
          const panel = btn.nextElementSibling;
          if (panel) panel.setAttribute('aria-hidden', 'false');
        }
      });
    });
  }

  const DAILY_QUOTES = [
    '“Kamu tidak harus menunggu sampai semuanya terasa berat untuk mulai bercerita.”',
    '“Meminta bantuan bukan tanda lemah. Itu cara paling jujur untuk menjaga dirimu tetap utuh.”',
    '“Tidak semua hal harus selesai hari ini. Cukup ambil satu langkah kecil yang bisa kamu lakukan sekarang.”',
    '“Bingung menentukan arah masa depan itu wajar; kamu selalu punya ruang untuk bertanya dan mencari tahu.”',
    '“Perasaanmu valid, bahkan ketika orang lain di sekitarmu belum sepenuhnya memahaminya.”',
  ];

  function initQuoteShuffler() {
    const quoteEl = $('#dailyQuote');
    const shuffleBtn = $('#shuffleQuoteBtn');
    if (!quoteEl || !shuffleBtn) return;

    let currentIndex = 0;

    shuffleBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % DAILY_QUOTES.length;
      quoteEl.classList.add('is-fading');
      setTimeout(() => {
        quoteEl.textContent = DAILY_QUOTES[currentIndex];
        quoteEl.classList.remove('is-fading');
      }, 160);
    });
  }

  function initQueryPrefill() {
    const params = new URLSearchParams(window.location.search);
    const service = params.get('layanan');
    const counselor = params.get('konselor');
    const urgency = params.get('urgensi');
    const anonParam = params.get('anonim');
    if (!service && !counselor && !urgency && !anonParam) return;

    const serviceSelect = $('#jenisLayanan');
    const counselorSelect = $('#pilihKonselor');
    const anonCheckbox = $('#anonMode');
    if (!serviceSelect && !counselorSelect) return;

    let applied = false;

    const hasOptionValue = (selectEl, val) =>
      Boolean(selectEl && val && Array.from(selectEl.options).some((opt) => opt.value === val));

    if (hasOptionValue(serviceSelect, service)) {
      serviceSelect.value = service;
      applied = true;
    }
    if (hasOptionValue(counselorSelect, counselor)) {
      counselorSelect.value = counselor;
      applied = true;
    }
    if (urgency === 'Segera') {
      const urgentRadio = $('input[name="urgensi"][value="Segera"]');
      if (urgentRadio) {
        urgentRadio.checked = true;
        applied = true;
      }
    }
    if (anonCheckbox && (anonParam === '1' || anonParam === 'true' || service === 'Curhat / Aduan Anonim')) {
      anonCheckbox.checked = true;
      anonCheckbox.dispatchEvent(new Event('change'));
      applied = true;
    }

    if (!applied) return;

    setTimeout(() => {
      scrollToBooking();
      showToast('Pilihanmu sudah otomatis diisikan ke formulir.');
    }, 150);
  }

  function initHeaderScrollState() {
    const header = $('.site-header');
    if (header) {
      const updateHeaderState = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      updateHeaderState();
      window.addEventListener('scroll', updateHeaderState, { passive: true });
    }

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) return;

    const sections = $$('main > section:not(:first-child)');
    if (!sections.length) return;

    const revealVisibleOrTarget = () => {
      const hashId = window.location.hash ? window.location.hash.slice(1) : '';
      sections.forEach((sec) => {
        if (sec.classList.contains('is-shown')) return;
        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80 || (hashId && sec.id === hashId)) {
          sec.classList.add('is-shown');
          observer.unobserve(sec);
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-shown');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: '80px 0px' }
    );

    sections.forEach((sec) => {
      sec.classList.add('section-reveal');
      observer.observe(sec);
    });

    revealVisibleOrTarget();
    window.addEventListener('hashchange', revealVisibleOrTarget);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initYear();
    initOfficeStatus();
    initTheme();
    initMobileNav();
    initCounselorAvailability();
    initMoodCheckIn();
    initBreathingExercise();
    initQuickSelectButtons();
    initModal();
    initBookingForm();
    initFAQ();
    initQuoteShuffler();
    initQueryPrefill();
    initHeaderScrollState();
  });
})();
