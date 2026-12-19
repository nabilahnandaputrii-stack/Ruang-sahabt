/* Ruang Sahabat BK - Early Theme Initializer (CSP-safe external script) */
(() => {
  'use strict';
  try {
    const t = localStorage.getItem('rsbk_theme');
    if (t === 'dark' || t === 'light') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
})();
