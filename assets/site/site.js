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
    var isHttpSecure = Boolean(root.isSecureContext) && (!root.location || root.location.protocol !== 'file:');
    if (isHttpSecure && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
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

  function initDocSearch() {
    var rootBox = document.querySelector('[data-wk-doc-search]');
    var input = document.getElementById('wk-doc-search-input');
    var resultsEl = document.getElementById('wk-doc-search-results');
    if (!rootBox || !input || !resultsEl) {
      return;
    }

    var indexData = Array.isArray(root.WAKUFRAME_SEARCH_INDEX) ? root.WAKUFRAME_SEARCH_INDEX : [];
    var relRoot = getRelRoot();

    function hideResults() {
      resultsEl.hidden = true;
      resultsEl.setAttribute('hidden', '');
      input.setAttribute('aria-expanded', 'false');
    }

    function showResults() {
      resultsEl.hidden = false;
      resultsEl.removeAttribute('hidden');
      input.setAttribute('aria-expanded', 'true');
    }

    function clearResults() {
      while (resultsEl.firstChild) {
        resultsEl.removeChild(resultsEl.firstChild);
      }
    }

    function findMatch(item, queryLower) {
      var titleLower = (item.title || '').toLowerCase();
      var descLower = (item.description || '').toLowerCase();
      var groupLower = (item.group || '').toLowerCase();
      var headings = Array.isArray(item.headings) ? item.headings : [];
      var matchedHeading = null;

      for (var i = 0; i < headings.length; i++) {
        var hText = headings[i] && headings[i].text ? headings[i].text : '';
        if (hText.toLowerCase().indexOf(queryLower) !== -1) {
          matchedHeading = headings[i];
          break;
        }
      }

      if (
        titleLower.indexOf(queryLower) !== -1 ||
        descLower.indexOf(queryLower) !== -1 ||
        groupLower.indexOf(queryLower) !== -1 ||
        matchedHeading
      ) {
        return { item: item, matchedHeading: matchedHeading };
      }
      return null;
    }

    function renderResults(rawQuery) {
      var query = (rawQuery || '').trim();
      clearResults();
      if (!query) {
        hideResults();
        return;
      }

      var queryLower = query.toLowerCase();
      var matches = [];
      for (var i = 0; i < indexData.length; i++) {
        var hit = findMatch(indexData[i], queryLower);
        if (hit) {
          matches.push(hit);
          if (matches.length >= 8) {
            break;
          }
        }
      }

      if (matches.length === 0) {
        var emptyEl = document.createElement('p');
        emptyEl.className = 'wk-doc-search-empty wk-mb-0';
        emptyEl.textContent = 'No documentation pages matched "' + query + '".';
        resultsEl.appendChild(emptyEl);
        showResults();
        return;
      }

      var list = document.createElement('ul');
      list.className = 'wk-doc-search-list';

      for (var j = 0; j < matches.length; j++) {
        var entry = matches[j].item;
        var heading = matches[j].matchedHeading;
        var li = document.createElement('li');
        li.className = 'wk-doc-search-item';

        var link = document.createElement('a');
        link.className = 'wk-doc-search-link';
        link.setAttribute('href', relRoot + entry.url + (heading && heading.id ? '#' + heading.id : ''));

        var head = document.createElement('div');
        head.className = 'wk-doc-search-head';

        var titleSpan = document.createElement('span');
        titleSpan.className = 'wk-doc-search-title';
        titleSpan.textContent = heading ? entry.title + ' — ' + heading.text : entry.title;

        var groupBadge = document.createElement('span');
        groupBadge.className = 'wk-badge wk-badge--outline';
        groupBadge.textContent = entry.group || 'Docs';

        head.appendChild(titleSpan);
        head.appendChild(groupBadge);

        var descSpan = document.createElement('span');
        descSpan.className = 'wk-doc-search-desc';
        descSpan.textContent = entry.description || '';

        link.appendChild(head);
        link.appendChild(descSpan);
        link.addEventListener('click', function () {
          hideResults();
        });

        li.appendChild(link);
        list.appendChild(li);
      }

      resultsEl.appendChild(list);
      showResults();
    }

    input.addEventListener('input', function () {
      renderResults(input.value);
    });

    input.addEventListener('focus', function () {
      if ((input.value || '').trim()) {
        renderResults(input.value);
      }
    });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' || event.key === 'Esc') {
        if (!resultsEl.hidden) {
          event.preventDefault();
          hideResults();
        } else if (input.value) {
          input.value = '';
        }
      }
    });

    document.addEventListener('click', function (event) {
      if (!rootBox.contains(event.target)) {
        hideResults();
      }
    });
  }

  function initDemoMenuFilter() {
    var input = document.querySelector('[data-wk-demo-filter]');
    var menu = document.querySelector('[data-wk-demo-menu]');
    if (!input || !menu) {
      return;
    }
    var groups = menu.querySelectorAll('[data-wk-demo-group]');
    var items = menu.querySelectorAll('[data-wk-demo-menu-item]');
    var emptyMsg = document.querySelector('[data-wk-demo-filter-empty]');
    var initialOpen = [];
    for (var g = 0; g < groups.length; g++) {
      initialOpen.push(groups[g].hasAttribute('open'));
    }

    function applyFilter() {
      var q = (input.value || '').trim().toLowerCase();
      var visibleTotal = 0;
      for (var i = 0; i < items.length; i++) {
        var hay = (items[i].getAttribute('data-wk-demo-search') || items[i].textContent || '').toLowerCase();
        var match = !q || hay.indexOf(q) !== -1;
        items[i].hidden = !match;
        if (match) {
          visibleTotal++;
        }
      }
      for (var j = 0; j < groups.length; j++) {
        var grpItems = groups[j].querySelectorAll('[data-wk-demo-menu-item]');
        var grpVisible = 0;
        for (var k = 0; k < grpItems.length; k++) {
          if (!grpItems[k].hidden) {
            grpVisible++;
          }
        }
        groups[j].hidden = Boolean(q) && grpVisible === 0;
        if (q) {
          if (grpVisible > 0) {
            groups[j].setAttribute('open', '');
          }
        } else if (initialOpen[j]) {
          groups[j].setAttribute('open', '');
        } else {
          groups[j].removeAttribute('open');
        }
      }
      var submenu = menu.querySelector('[data-wk-demo-submenu]');
      if (submenu && q && visibleTotal > 0) {
        submenu.setAttribute('open', '');
      }
      if (emptyMsg) {
        emptyMsg.hidden = visibleTotal > 0;
      }
    }

    input.addEventListener('input', applyFilter);
    input.addEventListener('keydown', function (event) {
      if ((event.key === 'Escape' || event.key === 'Esc') && input.value) {
        event.preventDefault();
        input.value = '';
        applyFilter();
      }
    });
  }

  function initDemoDirToggle() {
    var buttons = document.querySelectorAll('[data-wk-preview-dir]');
    var stages = document.querySelectorAll('[data-wk-preview-stage]');
    if (!buttons.length || !stages.length) {
      return;
    }

    function setPreviewDir(dir) {
      var valid = dir === 'rtl' ? 'rtl' : 'ltr';
      for (var i = 0; i < stages.length; i++) {
        stages[i].setAttribute('dir', valid);
      }
      for (var j = 0; j < buttons.length; j++) {
        var isActive = buttons[j].getAttribute('data-wk-preview-dir') === valid;
        buttons[j].setAttribute('aria-pressed', isActive ? 'true' : 'false');
        buttons[j].classList.toggle('wk-btn--primary', isActive);
        buttons[j].classList.toggle('wk-btn--secondary', !isActive);
      }
    }

    for (var k = 0; k < buttons.length; k++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          setPreviewDir(btn.getAttribute('data-wk-preview-dir') || 'ltr');
        });
      })(buttons[k]);
    }
  }

  function formatThemeSnippet(state) {
    var s = state || (Wakuframe.theme && typeof Wakuframe.theme.get === 'function'
      ? Wakuframe.theme.get()
      : { palette: 'pop', mode: 'light', font: 'system', radius: '0' });
    var attrs = ['lang="en"'];
    if (s.palette && s.palette !== 'pop') {
      attrs.push('data-wk-palette="' + s.palette + '"');
    }
    if (s.mode && s.mode !== 'light') {
      attrs.push('data-wk-mode="' + s.mode + '"');
    }
    if (s.font && s.font !== 'system') {
      attrs.push('data-wk-font="' + s.font + '"');
    }
    if (s.radius && s.radius !== '0') {
      attrs.push('data-wk-radius="' + s.radius + '"');
    }
    var snippet = '<!-- Load dist/components/theme-init.min.js in <head> and dist/themes/palettes.min.css -->\n<html ' + attrs.join(' ') + '>';
    var fontUrls = Wakuframe.theme && Wakuframe.theme.FONT_URLS;
    if (s.font && s.font !== 'system' && fontUrls && Object.prototype.hasOwnProperty.call(fontUrls, s.font)) {
      snippet += '\n<!-- Font loaded from Google Fonts -->\n<link rel="stylesheet" href="' + fontUrls[s.font] + '">';
    }
    return snippet;
  }

  function initCopyThemeSettings() {
    var buttons = document.querySelectorAll('[data-wk-copy-theme-settings]');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        var timer = null;
        var labelNode = btn.querySelector('[data-wk-copy-label]') || btn;
        var defaultLabel = labelNode.textContent;
        var copiedLabel = btn.getAttribute('data-wk-copied-label') || 'Copied';

        btn.addEventListener('click', function () {
          var snippet = formatThemeSnippet();
          btn.setAttribute('data-wk-last-copied', snippet);
          copyCodeText(snippet, function () {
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

  function initColorSwatches() {
    var swatches = document.querySelectorAll('[data-wk-copy-color]');
    if (!swatches.length) {
      return;
    }
    var live = document.querySelector('[data-wk-color-live]');
    for (var i = 0; i < swatches.length; i++) {
      (function (btn) {
        var timer = null;
        var statusEl = btn.querySelector('[data-wk-copy-status]');
        var defaultStatus = statusEl ? statusEl.textContent : '';
        btn.addEventListener('click', function () {
          var value = btn.getAttribute('data-wk-copy-color') || '';
          if (!value) {
            return;
          }
          copyCodeText(value, function () {
            if (timer) {
              clearTimeout(timer);
            }
            btn.setAttribute('data-wk-copied', 'true');
            document.documentElement.setAttribute('data-wk-last-copied', value);
            if (statusEl) {
              statusEl.textContent = 'Copied';
            }
            if (live) {
              live.textContent = 'Copied ' + value;
            }
            timer = setTimeout(function () {
              btn.removeAttribute('data-wk-copied');
              if (statusEl) {
                statusEl.textContent = defaultStatus;
              }
              timer = null;
            }, 1800);
          });
        });
      })(swatches[i]);
    }
  }

  Wakuframe.setSiteTheme = setSiteTheme;
  Wakuframe.formatThemeSnippet = formatThemeSnippet;
  Wakuframe.initSite = function () {
    initThemeSwitchers();
    initCopyButtons();
    initColorSwatches();
    initCopyThemeSettings();
    initSiteNav();
    initDocSearch();
    initDemoMenuFilter();
    initDemoDirToggle();
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', Wakuframe.initSite);
    } else {
      Wakuframe.initSite();
    }
  }
})(window);
