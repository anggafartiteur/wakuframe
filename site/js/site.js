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

  function clearLegacyThemeOverride() {
    document.documentElement.removeAttribute('data-wk-theme');
    var themeLink = document.getElementById('wk-site-theme-css');
    if (themeLink && themeLink.parentNode) {
      themeLink.parentNode.removeChild(themeLink);
    }
  }

  function initCustomizer() {
    var panel = document.getElementById('wk-customizer-panel');
    var backdrop = document.querySelector('[data-wk-customizer-backdrop]');
    var openButtons = document.querySelectorAll('[data-wk-customizer-open]');
    var closeButtons = document.querySelectorAll('[data-wk-customizer-close]');
    if (!panel || openButtons.length === 0) {
      return;
    }

    var lastTrigger = null;

    function updateGroupChecks(selector, activeValue) {
      var nodes = panel.querySelectorAll(selector);
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var attrName = node.hasAttribute('data-wk-palette-choice')
          ? 'data-wk-palette-choice'
          : (node.hasAttribute('data-wk-mode-choice')
              ? 'data-wk-mode-choice'
              : (node.hasAttribute('data-wk-primary-choice') ? 'data-wk-primary-choice' : 'data-wk-secondary-choice'));
        var isMatch = activeValue ? node.getAttribute(attrName) === activeValue : false;
        node.setAttribute('aria-checked', isMatch ? 'true' : 'false');
        node.setAttribute('tabindex', isMatch || (!activeValue && i === 0) ? '0' : '-1');
      }
    }

    function syncCustomizerUi(state) {
      var s = state || (Wakuframe.theme ? Wakuframe.theme.get() : { palette: 'pop', mode: 'system', primary: null, secondary: null });
      updateGroupChecks('[data-wk-palette-choice]', s.palette);
      updateGroupChecks('[data-wk-mode-choice]', s.mode);
      updateGroupChecks('[data-wk-primary-choice]', s.primary);
      updateGroupChecks('[data-wk-secondary-choice]', s.secondary);
    }

    function setOpen(open, restoreFocus) {
      panel.hidden = !open;
      if (open) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
      if (backdrop) {
        backdrop.hidden = !open;
        if (open) {
          backdrop.removeAttribute('hidden');
        } else {
          backdrop.setAttribute('hidden', '');
        }
      }
      for (var i = 0; i < openButtons.length; i++) {
        openButtons[i].setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open) {
        syncCustomizerUi();
        var closeBtn = panel.querySelector('[data-wk-customizer-close]');
        if (closeBtn && typeof closeBtn.focus === 'function') {
          closeBtn.focus();
        }
      } else if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    for (var i = 0; i < openButtons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          lastTrigger = btn;
          setOpen(panel.hidden, false);
        });
      })(openButtons[i]);
    }

    for (var j = 0; j < closeButtons.length; j++) {
      closeButtons[j].addEventListener('click', function () {
        setOpen(false, true);
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', function () {
        setOpen(false, true);
      });
    }

    document.addEventListener('keydown', function (event) {
      if ((event.key === 'Escape' || event.key === 'Esc') && !panel.hidden) {
        event.preventDefault();
        setOpen(false, true);
      }
    });

    function applyChoice(btn) {
      if (!Wakuframe.theme) {
        return;
      }
      clearLegacyThemeOverride();
      if (btn.hasAttribute('data-wk-palette-choice')) {
        Wakuframe.theme.set({ palette: btn.getAttribute('data-wk-palette-choice') });
      } else if (btn.hasAttribute('data-wk-mode-choice')) {
        Wakuframe.theme.set({ mode: btn.getAttribute('data-wk-mode-choice') });
      } else if (btn.hasAttribute('data-wk-primary-choice')) {
        Wakuframe.theme.set({ primary: btn.getAttribute('data-wk-primary-choice') });
      } else if (btn.hasAttribute('data-wk-secondary-choice')) {
        Wakuframe.theme.set({ secondary: btn.getAttribute('data-wk-secondary-choice') });
      }
    }

    var groups = panel.querySelectorAll('[role="radiogroup"]');
    for (var g = 0; g < groups.length; g++) {
      (function (group) {
        var radios = group.querySelectorAll('[role="radio"]');
        for (var r = 0; r < radios.length; r++) {
          (function (radio, index) {
            radio.addEventListener('click', function () {
              applyChoice(radio);
            });
            radio.addEventListener('keydown', function (event) {
              var nextIdx = -1;
              if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                nextIdx = (index + 1) % radios.length;
              } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                nextIdx = (index - 1 + radios.length) % radios.length;
              } else if (event.key === ' ' || event.key === 'Enter') {
                event.preventDefault();
                applyChoice(radio);
                return;
              }
              if (nextIdx !== -1) {
                event.preventDefault();
                applyChoice(radios[nextIdx]);
                radios[nextIdx].focus();
              }
            });
          })(radios[r], r);
        }
      })(groups[g]);
    }

    var resetBtn = panel.querySelector('[data-wk-customizer-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearLegacyThemeOverride();
        if (Wakuframe.theme) {
          Wakuframe.theme.reset();
        }
      });
    }

    document.addEventListener('wk:theme-change', function (event) {
      syncCustomizerUi(event.detail);
    });

    syncCustomizerUi();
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

  Wakuframe.setSiteTheme = setSiteTheme;
  Wakuframe.initSite = function () {
    initThemeSwitchers();
    initCustomizer();
    initCopyButtons();
    initSiteNav();
    initDocSearch();
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', Wakuframe.initSite);
    } else {
      Wakuframe.initSite();
    }
  }
})(window);
