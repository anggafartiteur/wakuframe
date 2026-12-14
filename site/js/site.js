(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var VALID_THEMES = { default: true, dark: true, mint: true };

  function getRelRoot() {
    if (!document.body) {
      return '';
    }
    return document.body.getAttribute('data-wk-site-root') || '';
  }

  function setSiteTheme(themeName) {
    var theme = VALID_THEMES[themeName] ? themeName : 'default';
    document.documentElement.setAttribute('data-wk-theme', theme);

    var themeLink = document.getElementById('wk-site-theme-css');
    if (!themeLink && document.head) {
      themeLink = document.createElement('link');
      themeLink.id = 'wk-site-theme-css';
      themeLink.rel = 'stylesheet';
      document.head.appendChild(themeLink);
    }
    if (themeLink) {
      themeLink.setAttribute('href', getRelRoot() + 'dist/themes/' + theme + '.min.css');
    }

    var buttons = document.querySelectorAll('[data-wk-theme-pick]');
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var isMatch = btn.getAttribute('data-wk-theme-pick') === theme;
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    }

    var statusNodes = document.querySelectorAll('[data-wk-theme-status]');
    for (var j = 0; j < statusNodes.length; j++) {
      statusNodes[j].textContent = theme;
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'wk-sr-only';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(area);
    }
  }

  function copyCodeText(text, onDone) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text);
        onDone();
      });
      return;
    }
    fallbackCopy(text);
    onDone();
  }

  function initThemeSwitchers() {
    var buttons = document.querySelectorAll('[data-wk-theme-pick]');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var theme = btn.getAttribute('data-wk-theme-pick') || 'default';
          setSiteTheme(theme);
        });
      })(buttons[i]);
    }
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll('.wk-copy-btn');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        var timer = null;
        var labelNode = btn.querySelector('[data-wk-copy-label]') || btn;
        var defaultLabel = labelNode.textContent;
        var copiedLabel = btn.getAttribute('data-wk-copied-label') || 'Copied';

        btn.addEventListener('click', function () {
          var block = typeof btn.closest === 'function' ? btn.closest('.wk-code-block') : null;
          if (!block) {
            return;
          }
          var codeEl = block.querySelector('pre code') || block.querySelector('pre');
          if (!codeEl) {
            return;
          }
          var text = (codeEl.textContent || '').trim();
          copyCodeText(text, function () {
            if (timer) {
              clearTimeout(timer);
            }
            labelNode.textContent = copiedLabel;
            btn.classList.add('wk-copy-btn--copied');
            timer = setTimeout(function () {
              labelNode.textContent = defaultLabel;
              btn.classList.remove('wk-copy-btn--copied');
              timer = null;
            }, 1800);
          });
        });
      })(buttons[i]);
    }
  }

  function initSiteNav() {
    var header = document.querySelector('.wk-site-header');
    var toggle = document.querySelector('[data-wk-site-menu-toggle]');
    var nav = document.getElementById('wk-site-nav');
    var backdrop = document.querySelector('[data-wk-site-nav-backdrop]');
    var closeBtn = document.querySelector('[data-wk-site-menu-close]');
    if (!toggle || !nav) {
      return;
    }

    function setOpen(open, restoreFocus) {
      nav.classList.toggle('wk-site-nav--open', open);
      if (header) {
        header.classList.toggle('wk-site-header--nav-open', open);
      }
      if (backdrop) {
        backdrop.classList.toggle('wk-site-nav-backdrop--open', open);
      }
      if (document.body) {
        document.body.classList.toggle('wk-body-locked', open);
      }
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');

      if (open) {
        var target = closeBtn || nav.querySelector('a, button');
        if (target && typeof target.focus === 'function') {
          target.focus();
        }
      } else if (restoreFocus && typeof toggle.focus === 'function') {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.contains('wk-site-nav--open');
      setOpen(!isOpen, false);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setOpen(false, true);
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', function () {
        setOpen(false, true);
      });
    }

    var navLinks = nav.querySelectorAll('a');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        if (nav.classList.contains('wk-site-nav--open')) {
          setOpen(false, false);
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if ((event.key === 'Escape' || event.key === 'Esc') && nav.classList.contains('wk-site-nav--open')) {
        setOpen(false, true);
      }
    });

    root.addEventListener('resize', function () {
      if (root.innerWidth >= 960 && nav.classList.contains('wk-site-nav--open')) {
        setOpen(false, false);
      }
    });
  }

  Wakuframe.setSiteTheme = setSiteTheme;
  Wakuframe.initSite = function () {
    initThemeSwitchers();
    initCopyButtons();
    initSiteNav();
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', Wakuframe.initSite);
    } else {
      Wakuframe.initSite();
    }
  }
})(window);
