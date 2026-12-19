/* Ruang Sahabat BK - Pustaka Artikel & Panduan Siswa */

(() => {
  'use strict';

  const SAVED_KEY = 'rsbk_saved_articles_v1';
  const CHECKLIST_KEY = 'rsbk_article_checks_v1';
  const FONT_KEY = 'rsbk_reader_large_text';

  const ARTICLES = Array.isArray(window.RSBK_DATA?.articles) ? window.RSBK_DATA.articles : [];

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  let activeCategory = 'all';
  let searchQuery = '';
  let currentArticleId = null;
  let lastReaderTrigger = null;

  function getFocusableElements(container) {
    return $$(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    );
  }

  const VALID_ARTICLE_IDS = new Set(ARTICLES.map((a) => a.id));

  function loadSavedIds() {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((id) => typeof id === 'string' && VALID_ARTICLE_IDS.has(id));
    } catch {
      return [];
    }
  }

  function saveIds(ids) {
    try {
      const clean = Array.isArray(ids)
        ? ids.filter((id) => typeof id === 'string' && VALID_ARTICLE_IDS.has(id))
        : [];
      localStorage.setItem(SAVED_KEY, JSON.stringify(clean));
      return true;
    } catch {
      notify('Gagal menyimpan ke penyimpanan lokal browser.');
      return false;
    }
  }

  function loadChecklistMap() {
    const safeMap = Object.create(null);
    try {
      const raw = localStorage.getItem(CHECKLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return safeMap;
      Object.keys(parsed).forEach((key) => {
        if (!VALID_ARTICLE_IDS.has(key)) return;
        const val = parsed[key];
        if (!Array.isArray(val)) return;
        safeMap[key] = val.filter((n) => Number.isInteger(n) && n >= 0 && n < 20);
      });
    } catch {
      return safeMap;
    }
    return safeMap;
  }

  function saveChecklistMap(map) {
    try {
      const plain = {};
      Object.keys(map).forEach((key) => {
        if (VALID_ARTICLE_IDS.has(key) && Array.isArray(map[key])) {
          plain[key] = map[key].filter((n) => Number.isInteger(n) && n >= 0 && n < 20);
        }
      });
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(plain));
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  function isSaved(id) {
    return loadSavedIds().includes(id);
  }

  function toggleSaved(id) {
    const ids = loadSavedIds();
    const exists = ids.includes(id);
    const next = exists ? ids.filter((item) => item !== id) : [id, ...ids];
    if (!saveIds(next)) return exists;
    updateSavedCount();
    notify(exists ? 'Bacaan dihapus dari daftar tersimpan.' : 'Bacaan disimpan di perangkatmu.');
    return !exists;
  }

  function notify(message) {
    if (window.RSBK && typeof window.RSBK.showToast === 'function') {
      window.RSBK.showToast(message);
      return;
    }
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
    }, 2800);
  }

  function updateSavedCount() {
    const countEl = $('#savedCount');
    if (countEl) {
      countEl.textContent = String(loadSavedIds().length);
    }
  }

  function buildDiscussUrl(article) {
    const params = new URLSearchParams();
    if (article.service) params.set('layanan', article.service);
    if (article.counselor) params.set('konselor', article.counselor);
    return `konseling.html?${params.toString()}#janji-temu`;
  }

  function renderFeatured() {
    const container = $('#featuredArticle');
    const section = $('#featuredSection');
    if (!container || !section || !ARTICLES.length) return;

    const showFeatured = activeCategory === 'all' && searchQuery.trim() === '';
    section.hidden = !showFeatured;
    if (!showFeatured) return;

    const featured = ARTICLES.find((a) => a.featured) || ARTICLES[0];
    const saved = isSaved(featured.id);

    const copyDiv = document.createElement('div');
    copyDiv.className = 'featured-copy';

    const metaDiv = document.createElement('div');
    metaDiv.className = 'featured-meta';
    const kicker = document.createElement('span');
    kicker.className = 'section-kicker';
    kicker.textContent = `Panduan Pilihan · ${featured.category}`;
    const readTime = document.createElement('span');
    readTime.className = 'section-meta';
    readTime.textContent = featured.readTime;
    metaDiv.append(kicker, readTime);

    const h2 = document.createElement('h2');
    h2.textContent = featured.title;

    const p = document.createElement('p');
    p.textContent = featured.excerpt;

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'featured-actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn btn-primary';
    openBtn.dataset.openArticle = featured.id;
    openBtn.textContent = 'Baca Panduan';

    const bmBtn = document.createElement('button');
    bmBtn.type = 'button';
    bmBtn.className = `bookmark-btn${saved ? ' saved' : ''}`;
    bmBtn.dataset.bookmark = featured.id;
    bmBtn.setAttribute('aria-pressed', String(saved));
    bmBtn.textContent = saved ? 'Tersimpan' : 'Simpan Bacaan';

    actionsDiv.append(openBtn, bmBtn);
    copyDiv.append(metaDiv, h2, p, actionsDiv);

    const artDiv = document.createElement('div');
    artDiv.className = 'featured-art';
    const img = document.createElement('img');
    img.src = 'assets/img/bk-pustaka.jpg';
    img.alt = 'Ilustrasi siswa membaca panduan mandiri Ruang Sahabat BK dengan tenang di dekat jendela';
    img.width = 1152;
    img.height = 864;
    img.setAttribute('fetchpriority', 'high');
    artDiv.appendChild(img);

    container.replaceChildren(copyDiv, artDiv);
  }

  function getFilteredArticles() {
    const q = searchQuery.trim().toLowerCase();
    const savedIds = loadSavedIds();

    return ARTICLES.filter((article) => {
      if (activeCategory === 'saved' && !savedIds.includes(article.id)) {
        return false;
      }
      if (activeCategory !== 'all' && activeCategory !== 'saved' && article.category !== activeCategory) {
        return false;
      }
      if (q) {
        const haystack = `${article.title} ${article.excerpt} ${article.category} ${article.reviewer} ${article.keywords || ''}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }

  function renderGrid() {
    const grid = $('#articleGrid');
    const emptyEl = $('#libraryEmpty');
    const emptyTitle = $('#emptyTitle');
    const emptyDesc = $('#emptyDesc');
    const resultsMeta = $('#resultsMeta');
    const resetBtn = $('#resetFilterBtn');
    if (!grid) return;

    const isFiltered = activeCategory !== 'all' || searchQuery.trim() !== '';
    const featured = ARTICLES.find((a) => a.featured) || ARTICLES[0];
    const filtered = getFilteredArticles();
    const list = isFiltered || !featured ? filtered : filtered.filter((a) => a.id !== featured.id);

    if (resultsMeta) {
      resultsMeta.textContent = isFiltered
        ? `Menampilkan ${list.length} panduan`
        : `Menampilkan ${list.length} panduan lainnya`;
    }
    if (resetBtn) {
      resetBtn.hidden = !isFiltered;
    }

    grid.replaceChildren();

    if (list.length === 0) {
      if (emptyTitle && emptyDesc) {
        if (activeCategory === 'saved' && searchQuery.trim() === '') {
          emptyTitle.textContent = 'Belum ada bacaan yang disimpan.';
          emptyDesc.textContent = 'Tekan tombol Simpan pada panduan yang ingin kamu baca kembali nanti.';
        } else {
          emptyTitle.textContent = 'Belum ada bacaan yang cocok.';
          emptyDesc.textContent = 'Coba kata kunci lain atau lihat kembali semua kategori panduan.';
        }
      }
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    list.forEach((article) => {
      const saved = isSaved(article.id);
      const card = document.createElement('article');
      card.className = 'article-card';

      const head = document.createElement('div');
      head.className = 'article-card-head';

      const numSpan = document.createElement('span');
      numSpan.className = 'article-num';
      numSpan.textContent = article.num;

      const catSpan = document.createElement('span');
      catSpan.className = 'article-cat';
      catSpan.textContent = article.category;

      const bmBtn = document.createElement('button');
      bmBtn.type = 'button';
      bmBtn.className = `bookmark-btn${saved ? ' saved' : ''}`;
      bmBtn.dataset.bookmark = article.id;
      bmBtn.setAttribute('aria-pressed', String(saved));
      bmBtn.setAttribute('aria-label', saved ? 'Hapus dari tersimpan' : 'Simpan bacaan');
      bmBtn.textContent = saved ? 'Tersimpan' : 'Simpan';

      head.append(numSpan, catSpan, bmBtn);

      const titleEl = document.createElement('h3');
      titleEl.className = 'article-title';
      titleEl.textContent = article.title;

      const excerptEl = document.createElement('p');
      excerptEl.className = 'article-excerpt';
      excerptEl.textContent = article.excerpt;

      const foot = document.createElement('div');
      foot.className = 'article-card-foot';

      const readMeta = document.createElement('span');
      readMeta.className = 'section-meta';
      readMeta.textContent = article.readTime;

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn-editorial-link';
      openBtn.dataset.openArticle = article.id;
      openBtn.textContent = 'Baca Panduan';

      foot.append(readMeta, openBtn);
      card.append(head, titleEl, excerptEl, foot);
      grid.appendChild(card);
    });
  }

  function renderAll() {
    updateSavedCount();
    renderFeatured();
    renderGrid();
  }

  function syncUrlParam(articleId) {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    const url = new URL(window.location.href);
    if (articleId) {
      url.searchParams.set('baca', articleId);
    } else {
      url.searchParams.delete('baca');
    }
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  }

  function updateReadingProgress() {
    const scrollEl = $('#readerScroll');
    const barEl = $('#readerProgressBar');
    if (!scrollEl || !barEl) return;
    const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
    if (maxScroll <= 0) {
      barEl.style.width = '100%';
      return;
    }
    const pct = Math.min(100, Math.max(0, Math.round((scrollEl.scrollTop / maxScroll) * 100)));
    barEl.style.width = `${pct}%`;
  }

  function openReader(articleId) {
    const article = ARTICLES.find((a) => a.id === articleId);
    const modal = $('#articleModal');
    if (!article || !modal) return;

    lastReaderTrigger = document.activeElement;
    currentArticleId = article.id;
    syncUrlParam(article.id);

    $('#readerCategory').textContent = article.category;
    $('#readerReadTime').textContent = article.readTime;
    $('#readerTitle').textContent = article.title;
    $('#readerAuthor').textContent = `Ditinjau oleh ${article.reviewer}`;

    const bodyEl = $('#readerBody');
    bodyEl.replaceChildren();
    article.paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      bodyEl.appendChild(p);
    });

    const checklistEl = $('#readerChecklist');
    checklistEl.replaceChildren();
    const checkMap = loadChecklistMap();
    const checkedIndices = Array.isArray(checkMap[article.id]) ? checkMap[article.id] : [];

    article.checklist.forEach((item, idx) => {
      const li = document.createElement('li');
      const label = document.createElement('label');
      label.className = 'checklist-item';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = checkedIndices.includes(idx);
      checkbox.addEventListener('change', () => {
        const latestMap = loadChecklistMap();
        const set = new Set(Array.isArray(latestMap[article.id]) ? latestMap[article.id] : []);
        if (checkbox.checked) {
          set.add(idx);
        } else {
          set.delete(idx);
        }
        latestMap[article.id] = Array.from(set);
        saveChecklistMap(latestMap);
      });

      const span = document.createElement('span');
      span.textContent = item;

      label.append(checkbox, span);
      li.appendChild(label);
      checklistEl.appendChild(li);
    });

    const discussLink = $('#readerDiscussLink');
    if (discussLink) {
      discussLink.href = buildDiscussUrl(article);
    }

    syncModalBookmarkButton();

    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    const scrollEl = $('#readerScroll');
    if (scrollEl) {
      scrollEl.scrollTop = 0;
    }
    requestAnimationFrame(updateReadingProgress);
    $('#readerCloseBtn')?.focus();
  }

  function syncModalBookmarkButton() {
    const btn = $('#readerBookmarkBtn');
    if (!btn || !currentArticleId) return;
    const saved = isSaved(currentArticleId);
    btn.textContent = saved ? 'Tersimpan' : 'Simpan Bacaan';
    btn.classList.toggle('saved', saved);
    btn.setAttribute('aria-pressed', String(saved));
  }

  function closeReader() {
    const modal = $('#articleModal');
    if (!modal) return;
    modal.hidden = true;
    if (!$('[role="dialog"]:not([hidden])')) {
      document.body.style.overflow = '';
    }
    currentArticleId = null;
    syncUrlParam(null);
    if (lastReaderTrigger && typeof lastReaderTrigger.focus === 'function') {
      lastReaderTrigger.focus();
    }
    lastReaderTrigger = null;
  }

  function resetFilters() {
    activeCategory = 'all';
    searchQuery = '';
    const searchInput = $('#articleSearch');
    if (searchInput) searchInput.value = '';
    $$('.filter-pill').forEach((btn) => {
      const isAll = btn.dataset.category === 'all';
      btn.classList.toggle('active', isAll);
      btn.setAttribute('aria-pressed', String(isAll));
    });
    renderAll();
  }

  function initLibrary() {
    if (!$('#articleGrid')) return;

    $$('.filter-pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category || 'all';
        $$('.filter-pill').forEach((other) => {
          const isCurrent = other === btn;
          other.classList.toggle('active', isCurrent);
          other.setAttribute('aria-pressed', String(isCurrent));
        });
        renderAll();
      });
    });

    const searchInput = $('#articleSearch');
    searchInput?.addEventListener('input', (e) => {
      searchQuery = String(e.target.value || '').slice(0, 120);
      renderAll();
    });

    $('#resetFilterBtn')?.addEventListener('click', resetFilters);
    $('#emptyResetBtn')?.addEventListener('click', resetFilters);

    document.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-article]');
      if (openBtn) {
        openReader(openBtn.dataset.openArticle);
        return;
      }

      const bmBtn = e.target.closest('[data-bookmark]');
      if (bmBtn) {
        const targetId = bmBtn.dataset.bookmark;
        const wasFocused = document.activeElement === bmBtn;
        toggleSaved(targetId);
        renderAll();
        if (currentArticleId === targetId) {
          syncModalBookmarkButton();
        }
        if (wasFocused) {
          const sameBtn = $(`[data-bookmark="${CSS.escape(targetId)}"]`);
          if (sameBtn) {
            sameBtn.focus();
          } else {
            $('#emptyResetBtn:not([hidden]), #articleSearch')?.focus();
          }
        }
      }
    });

    const modal = $('#articleModal');
    const scrollEl = $('#readerScroll');
    scrollEl?.addEventListener('scroll', updateReadingProgress, { passive: true });

    $('#readerCloseBtn')?.addEventListener('click', closeReader);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeReader();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal || modal.hidden) return;
      if (e.key === 'Escape') {
        closeReader();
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

    $('#readerBookmarkBtn')?.addEventListener('click', () => {
      if (!currentArticleId) return;
      toggleSaved(currentArticleId);
      syncModalBookmarkButton();
      renderAll();
    });

    $('#readerShareBtn')?.addEventListener('click', async () => {
      if (!currentArticleId) return;
      const shareUrl = window.location.href;
      try {
        await navigator.clipboard.writeText(shareUrl);
        notify('Tautan panduan disalin ke clipboard.');
      } catch {
        notify('Salin tautan dari bilah alamat browser untuk membagikan panduan.');
      }
    });

    const fontToggle = $('#readerFontToggle');
    const fontLabel = $('#readerFontLabel');
    const modalBox = $('#readerModalBox');
    let savedLarge = false;
    try {
      savedLarge = localStorage.getItem(FONT_KEY) === 'true';
    } catch {
      savedLarge = false;
    }
    if (savedLarge && modalBox) {
      modalBox.classList.add('is-large-text');
      if (fontLabel) fontLabel.textContent = 'Besar';
    }

    fontToggle?.addEventListener('click', () => {
      const isLarge = Boolean(modalBox?.classList.toggle('is-large-text'));
      if (fontLabel) {
        fontLabel.textContent = isLarge ? 'Besar' : 'Normal';
      }
      try {
        localStorage.setItem(FONT_KEY, String(isLarge));
      } catch {
        // Ignore storage errors
      }
      requestAnimationFrame(updateReadingProgress);
    });

    renderAll();

    const deepLinkId = new URLSearchParams(window.location.search).get('baca');
    if (deepLinkId && ARTICLES.some((a) => a.id === deepLinkId)) {
      openReader(deepLinkId);
    }
  }

  document.addEventListener('DOMContentLoaded', initLibrary);
})();
