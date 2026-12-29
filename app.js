(function () {
  'use strict';

  /* ---------- 1. Light and Night theme toggle ---------- */
  var themeToggle = document.getElementById('theme-toggle');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function getMode() {
    return document.documentElement.dataset.mode === 'light' ? 'light' : 'dark';
  }

  function applyMode(mode) {
    document.documentElement.dataset.mode = mode;
    try {
      localStorage.setItem('sangeeta-theme', mode);
    } catch (e) {}

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', mode === 'light' ? '#f4f5f0' : '#090b10');
    }

    if (themeToggle) {
      var isLight = mode === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to night mode' : 'Switch to light mode');
    }

    window.dispatchEvent(new CustomEvent('sangeeta-themechange', { detail: { mode: mode } }));
  }

  applyMode(getMode());

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      applyMode(getMode() === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------- 2. Mobile navigation ---------- */
  var menuBtn = document.getElementById('menu-toggle');
  var nav = document.getElementById('site-nav');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  /* ---------- 3. Project preview modal (<dialog>) ---------- */
  var dialog = document.getElementById('project-dialog');
  var dialogTitle = document.getElementById('dialog-title');
  var dialogPreview = document.getElementById('dialog-preview');
  var dialogDesc = document.getElementById('dialog-desc');
  var dialogTool = document.getElementById('dialog-tool');
  var dialogFocus = document.getElementById('dialog-focus');

  if (dialog && typeof dialog.showModal === 'function') {
    document.querySelectorAll('.project-view').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.project-card');
        if (!card) return;
        var visual = card.querySelector('.project-visual');

        if (dialogTitle) dialogTitle.textContent = card.dataset.title || '';
        if (dialogDesc) dialogDesc.textContent = card.dataset.description || '';
        if (dialogTool) dialogTool.textContent = card.dataset.tool || '';
        if (dialogFocus) dialogFocus.textContent = card.dataset.focus || '';
        if (dialogPreview && visual) {
          dialogPreview.innerHTML = '';
          dialogPreview.appendChild(visual.cloneNode(true));
        }

        dialog.showModal();
      });
    });

    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  /* ---------- 4. Scroll reveal ---------- */
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }
})();
