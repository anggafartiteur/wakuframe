(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  var HUES = [
    'blue', 'azure', 'indigo', 'purple', 'pink', 'red',
    'orange', 'yellow', 'lime', 'green', 'teal', 'cyan'
  ];

  var PALETTES = [
    { id: 'pop', name: 'Pop Classic' },
    { id: 'candy', name: 'Candy Pastel' },
    { id: 'acid', name: 'Acid Mono' }
  ];
  var FONTS = [
    { id: 'system', name: 'System' },
    { id: 'space-grotesk', name: 'Space Grotesk' },
    { id: 'plus-jakarta', name: 'Plus Jakarta Sans' },
    { id: 'outfit', name: 'Outfit' },
    { id: 'bricolage', name: 'Bricolage Grotesque' },
    { id: 'ibm-plex', name: 'IBM Plex Sans' },
    { id: 'jetbrains-mono', name: 'JetBrains Mono' }
  ];
  var RADII = ['0', '4', '8', '12'];

  /* Single localization dictionary object (seed for kit UI strings). */
  var STRINGS = {
    en: {
      trigger: 'Try the colors',
      title: 'Try the colors',
      closeLabel: 'Close color panel',
      paletteLabel: 'Palette',
      modeLabel: 'Mode',
      mainLabel: 'Main color',
      secondaryLabel: 'Secondary color',
      fontLabel: 'Font',
      radiusLabel: 'Corners',
      fontSystem: 'System',
      previewLabel: 'Live preview',
      previewBtn1: 'Primary Button',
      previewBtn2: 'Secondary',
      previewBadge1: 'Active',
      previewBadge2: 'Ready',
      previewAlert: 'Every button, badge, and alert box updates right away.',
      resetBtn: 'Reset',
      note: 'Saved only in this browser.',
      modes: { light: 'Light', dark: 'Dark', system: 'System' },
      hues: {
        blue: 'Blue',
        azure: 'Azure',
        indigo: 'Indigo',
        purple: 'Purple',
        pink: 'Pink',
        red: 'Red',
        orange: 'Orange',
        yellow: 'Yellow',
        lime: 'Lime',
        green: 'Green',
        teal: 'Teal',
        cyan: 'Cyan'
      }
    },
    id: {
      trigger: 'Coba warnanya',
      title: 'Coba warnanya',
      closeLabel: 'Tutup panel warna',
      paletteLabel: 'Palet',
      modeLabel: 'Mode',
      mainLabel: 'Warna utama',
      secondaryLabel: 'Warna kedua',
      fontLabel: 'Huruf',
      radiusLabel: 'Sudut',
      fontSystem: 'Sistem',
      previewLabel: 'Pratinjau langsung',
      previewBtn1: 'Aksi Utama',
      previewBtn2: 'Kedua',
      previewBadge1: 'Aktif',
      previewBadge2: 'Siap',
      previewAlert: 'Semua tombol, lencana, dan kotak info langsung ikut berubah.',
      resetBtn: 'Atur ulang',
      note: 'Pilihanmu hanya disimpan di browser ini.',
      modes: { light: 'Terang', dark: 'Gelap', system: 'Sistem' },
      hues: {
        blue: 'Biru',
        azure: 'Biru Langit',
        indigo: 'Nila',
        purple: 'Ungu',
        pink: 'Merah Muda',
        red: 'Merah',
        orange: 'Oranye',
        yellow: 'Kuning',
        lime: 'Limau',
        green: 'Hijau',
        teal: 'Toska',
        cyan: 'Sian'
      }
    }
  };

  var boundEvents = false;
  var lastTrigger = null;
  var inlineCounter = 0;

  function isPanelDisabled() {
    if (typeof document === 'undefined') {
      return true;
    }
    var htmlAttr = document.documentElement ? document.documentElement.getAttribute('data-wk-theme-panel') : null;
    var bodyAttr = document.body ? document.body.getAttribute('data-wk-theme-panel') : null;
    return htmlAttr === 'off' || bodyAttr === 'off';
  }

  function getLocale() {
    if (typeof document === 'undefined' || !document.documentElement) {
      return 'en';
    }
    var lang = (document.documentElement.getAttribute('lang') || '').trim().toLowerCase();
    return lang.indexOf('id') === 0 ? 'id' : 'en';
  }

  function getStrings() {
    return STRINGS[getLocale()] || STRINGS.en;
  }

  function escapeText(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clearLegacyThemeOverride() {
    if (typeof document === 'undefined' || !document.documentElement) {
      return;
    }
    document.documentElement.removeAttribute('data-wk-theme');
    var themeLink = document.getElementById('wk-site-theme-css');
    if (themeLink && themeLink.parentNode) {
      themeLink.parentNode.removeChild(themeLink);
    }
  }

  function buildControlsMarkup(idPrefix, includePreview) {
    var t = getStrings();
    var paletteButtons = PALETTES.map(function (p) {
      return '<button type="button" class="wk-theme-panel-palette" role="radio" aria-checked="false" data-wk-palette-choice="' + p.id + '">' +
        '<span>' + escapeText(p.name) + '</span>' +
        '<span class="wk-theme-panel-chips" data-wk-palette="' + p.id + '" aria-hidden="true">' +
          '<span class="wk-theme-panel-chip wk-theme-panel-chip--paper"></span>' +
          '<span class="wk-theme-panel-chip wk-theme-panel-chip--primary"></span>' +
          '<span class="wk-theme-panel-chip wk-theme-panel-chip--secondary"></span>' +
        '</span>' +
      '</button>';
    }).join('');

    var modeOrder = ['light', 'dark', 'system'];
    var modeButtons = modeOrder.map(function (m) {
      return '<button type="button" class="wk-theme-panel-mode" role="radio" aria-checked="false" data-wk-mode-choice="' + m + '">' +
        escapeText(t.modes[m] || m) +
      '</button>';
    }).join('');

    function buildSwatches(attrName) {
      return HUES.map(function (hue) {
        var label = escapeText(t.hues[hue] || hue);
        return '<button type="button" class="wk-theme-panel-swatch wk-theme-panel-swatch--' + hue + '" role="radio" aria-checked="false" aria-label="' + label + '" title="' + label + '" ' + attrName + '="' + hue + '">' +
          '<span class="wk-theme-panel-swatch-mark" aria-hidden="true"></span>' +
        '</button>';
      }).join('');
    }

    var pId = idPrefix + '-palette-lbl';
    var mId = idPrefix + '-mode-lbl';
    var mainId = idPrefix + '-main-lbl';
    var secId = idPrefix + '-sec-lbl';
    var fId = idPrefix + '-font-lbl';
    var rId = idPrefix + '-radius-lbl';

    var fontButtons = FONTS.map(function (f) {
      var lbl = f.id === 'system' ? t.fontSystem : f.name;
      return '<button type="button" class="wk-theme-panel-font" role="radio" aria-checked="false" data-wk-font-choice="' + f.id + '">' +
        escapeText(lbl) + '</button>';
    }).join('');
    var radiusButtons = RADII.map(function (r) {
      return '<button type="button" class="wk-theme-panel-radius" role="radio" aria-checked="false" data-wk-radius-choice="' + r + '">' +
        r + 'px</button>';
    }).join('');

    var markup =
      '<div class="wk-theme-panel-group">' +
        '<span class="wk-theme-panel-label" id="' + pId + '">' + escapeText(t.paletteLabel) + '</span>' +
        '<div class="wk-theme-panel-palettes" role="radiogroup" aria-labelledby="' + pId + '">' + paletteButtons + '</div>' +
      '</div>' +
      '<div class="wk-theme-panel-group">' +
        '<span class="wk-theme-panel-label" id="' + mId + '">' + escapeText(t.modeLabel) + '</span>' +
        '<div class="wk-theme-panel-modes" role="radiogroup" aria-labelledby="' + mId + '">' + modeButtons + '</div>' +
      '</div>' +
      '<div class="wk-theme-panel-group">' +
        '<span class="wk-theme-panel-label" id="' + mainId + '">' + escapeText(t.mainLabel) + '</span>' +
        '<div class="wk-theme-panel-swatches" role="radiogroup" aria-labelledby="' + mainId + '">' + buildSwatches('data-wk-primary-choice') + '</div>' +
      '</div>' +
      '<div class="wk-theme-panel-group">' +
        '<span class="wk-theme-panel-label" id="' + secId + '">' + escapeText(t.secondaryLabel) + '</span>' +
        '<div class="wk-theme-panel-swatches" role="radiogroup" aria-labelledby="' + secId + '">' + buildSwatches('data-wk-secondary-choice') + '</div>' +
      '</div>' +
      '<div class="wk-theme-panel-group">' +
        '<span class="wk-theme-panel-label" id="' + fId + '">' + escapeText(t.fontLabel) + '</span>' +
        '<div class="wk-theme-panel-fonts" role="radiogroup" aria-labelledby="' + fId + '">' + fontButtons + '</div>' +
      '</div>' +
      '<div class="wk-theme-panel-group">' +
        '<span class="wk-theme-panel-label" id="' + rId + '">' + escapeText(t.radiusLabel) + '</span>' +
        '<div class="wk-theme-panel-radii" role="radiogroup" aria-labelledby="' + rId + '">' + radiusButtons + '</div>' +
      '</div>';

    if (includePreview) {
      markup += '<div class="wk-theme-panel-preview">' +
        '<span class="wk-theme-panel-label">' + escapeText(t.previewLabel) + '</span>' +
        '<div class="wk-theme-panel-preview-row">' +
          '<button type="button" class="wk-btn wk-btn--sm wk-btn--primary">' + escapeText(t.previewBtn1) + '</button>' +
          '<button type="button" class="wk-btn wk-btn--sm wk-btn--accent">' + escapeText(t.previewBtn2) + '</button>' +
          '<span class="wk-badge wk-badge--success">' + escapeText(t.previewBadge1) + '</span>' +
          '<span class="wk-badge wk-badge--info">' + escapeText(t.previewBadge2) + '</span>' +
        '</div>' +
        '<div class="wk-alert wk-alert--info">' +
          '<span class="wk-alert-icon" aria-hidden="true">' +
            '<svg class="wk-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="square"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>' +
          '</span>' +
          '<div class="wk-alert-body"><p class="wk-alert-desc wk-mb-0">' + escapeText(t.previewAlert) + '</p></div>' +
        '</div>' +
      '</div>';
    }

    return markup +
      '<div class="wk-theme-panel-foot">' +
        '<p class="wk-theme-panel-note">' + escapeText(t.note) + '</p>' +
        '<button type="button" class="wk-btn wk-btn--sm wk-btn--secondary" data-wk-theme-panel-reset>' + escapeText(t.resetBtn) + '</button>' +
      '</div>';
  }

  function buildPanelMarkup() {
    var t = getStrings();
    return '<div class="wk-theme-panel-backdrop" data-wk-theme-panel-backdrop hidden></div>' +
      '<div id="wk-theme-panel" class="wk-theme-panel" data-wk-theme-panel-root role="dialog" aria-modal="true" aria-labelledby="wk-theme-panel-title" hidden>' +
        '<div class="wk-theme-panel-head">' +
          '<h2 id="wk-theme-panel-title" class="wk-theme-panel-title">' + escapeText(t.title) + '</h2>' +
          '<button type="button" class="wk-theme-panel-close" data-wk-theme-panel-close aria-label="' + escapeText(t.closeLabel) + '">' +
            '<svg class="wk-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
          '</button>' +
        '</div>' +
        buildControlsMarkup('wk-tp', true) +
      '</div>';
  }

  function updateGroupChecks(panel, attrName, activeValue) {
    var nodes = panel.querySelectorAll('[' + attrName + ']');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var isMatch = activeValue ? node.getAttribute(attrName) === activeValue : false;
      node.setAttribute('aria-checked', isMatch ? 'true' : 'false');
      node.setAttribute('tabindex', isMatch || (!activeValue && i === 0) ? '0' : '-1');
    }
  }

  function syncUi(state) {
    if (typeof document === 'undefined') {
      return;
    }
    var roots = document.querySelectorAll('[data-wk-theme-panel-root]');
    if (!roots.length) {
      return;
    }
    var s = state || (Wakuframe.theme ? Wakuframe.theme.get() : { palette: 'pop', mode: 'light', primary: null, secondary: null, font: 'system', radius: '0' });
    var displayPrimary = s.primary || (s.palette === 'pop' ? 'yellow' : null);
    var displaySecondary = s.secondary || (s.palette === 'pop' ? 'pink' : null);
    for (var i = 0; i < roots.length; i++) {
      var el = roots[i];
      updateGroupChecks(el, 'data-wk-palette-choice', s.palette);
      updateGroupChecks(el, 'data-wk-mode-choice', s.mode);
      updateGroupChecks(el, 'data-wk-primary-choice', displayPrimary);
      updateGroupChecks(el, 'data-wk-secondary-choice', displaySecondary);
      updateGroupChecks(el, 'data-wk-font-choice', s.font || 'system');
      updateGroupChecks(el, 'data-wk-radius-choice', s.radius != null ? String(s.radius) : '0');
    }
  }

  function setOpen(open, restoreFocus) {
    var panel = typeof document !== 'undefined' ? document.getElementById('wk-theme-panel') : null;
    if (!panel) {
      return;
    }
    var backdrop = document.querySelector('[data-wk-theme-panel-backdrop]');
    var openers = document.querySelectorAll('[data-wk-theme-panel-open], [data-wk-customizer-open], [data-wk-theme-panel-fab]');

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

    for (var i = 0; i < openers.length; i++) {
      openers[i].setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (open) {
      syncUi();
      var closeBtn = panel.querySelector('[data-wk-theme-panel-close]');
      if (closeBtn && typeof closeBtn.focus === 'function') {
        closeBtn.focus();
      }
    } else if (restoreFocus && lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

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
    } else if (btn.hasAttribute('data-wk-font-choice')) {
      Wakuframe.theme.set({ font: btn.getAttribute('data-wk-font-choice') });
    } else if (btn.hasAttribute('data-wk-radius-choice')) {
      Wakuframe.theme.set({ radius: btn.getAttribute('data-wk-radius-choice') });
    }
  }

  function handleDocumentClick(event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') {
      return;
    }

    var opener = target.closest('[data-wk-theme-panel-open], [data-wk-customizer-open], [data-wk-theme-panel-fab]');
    if (opener) {
      var panel = document.getElementById('wk-theme-panel');
      if (panel) {
        lastTrigger = opener;
        setOpen(panel.hidden, false);
      }
      return;
    }

    if (target.closest('[data-wk-theme-panel-close]') || target.closest('[data-wk-theme-panel-backdrop]')) {
      setOpen(false, true);
      return;
    }

    var radio = target.closest('[data-wk-theme-panel-root] [role="radio"]');
    if (radio) {
      applyChoice(radio);
      return;
    }

    if (target.closest('[data-wk-theme-panel-reset]')) {
      clearLegacyThemeOverride();
      if (Wakuframe.theme) {
        Wakuframe.theme.reset();
      }
    }
  }

  function handleDocumentKeydown(event) {
    if (typeof document === 'undefined') {
      return;
    }
    var panel = document.getElementById('wk-theme-panel');
    if ((event.key === 'Escape' || event.key === 'Esc') && panel && !panel.hidden) {
      event.preventDefault();
      setOpen(false, true);
      return;
    }
    var target = event.target;
    var radio = target && typeof target.closest === 'function' ? target.closest('[data-wk-theme-panel-root] [role="radio"]') : null;
    if (!radio) {
      return;
    }
    var rootEl = radio.closest('[data-wk-theme-panel-root]');
    if (rootEl && rootEl.id === 'wk-theme-panel' && rootEl.hidden) {
      return;
    }
    var group = radio.closest('[role="radiogroup"]');
    if (!group) {
      return;
    }
    var radios = group.querySelectorAll('[role="radio"]');
    var idx = Array.prototype.indexOf.call(radios, radio);
    if (idx === -1) {
      return;
    }

    var isRtl = document.documentElement && (document.documentElement.getAttribute('dir') || '').toLowerCase() === 'rtl';
    var forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    var backwardKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    var nextIdx = -1;

    if (event.key === forwardKey || event.key === 'ArrowDown') {
      nextIdx = (idx + 1) % radios.length;
    } else if (event.key === backwardKey || event.key === 'ArrowUp') {
      nextIdx = (idx - 1 + radios.length) % radios.length;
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
  }

  function handleThemeChange(event) {
    syncUi(event && event.detail);
  }

  function bindEvents() {
    if (!boundEvents && typeof document !== 'undefined') {
      document.addEventListener('click', handleDocumentClick);
      document.addEventListener('keydown', handleDocumentKeydown);
      document.addEventListener('wk:theme-change', handleThemeChange);
      boundEvents = true;
    }
  }

  function mountInlinePanel(container) {
    if (!container || typeof container.setAttribute !== 'function' || isPanelDisabled()) {
      return;
    }
    if (container.getAttribute('data-wk-theme-panel-mounted') === 'true') {
      syncUi();
      return;
    }
    inlineCounter += 1;
    container.classList.add('wk-theme-panel-inline');
    container.setAttribute('data-wk-theme-panel-root', '');
    container.setAttribute('data-wk-theme-panel-mounted', 'true');
    container.innerHTML = buildControlsMarkup('wk-tp-inline-' + inlineCounter, false);
    bindEvents();
    syncUi();
  }

  function destroyThemePanel() {
    if (typeof document === 'undefined') {
      return;
    }
    var fab = document.querySelector('[data-wk-theme-panel-fab]');
    var panel = document.getElementById('wk-theme-panel');
    var backdrop = document.querySelector('[data-wk-theme-panel-backdrop]');
    if (fab && fab.parentNode) fab.parentNode.removeChild(fab);
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);

    var inlines = document.querySelectorAll('[data-wk-theme-panel-inline]');
    for (var i = 0; i < inlines.length; i++) {
      inlines[i].innerHTML = '';
      inlines[i].removeAttribute('data-wk-theme-panel-root');
      inlines[i].removeAttribute('data-wk-theme-panel-mounted');
    }

    if (boundEvents) {
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('keydown', handleDocumentKeydown);
      document.removeEventListener('wk:theme-change', handleThemeChange);
      boundEvents = false;
    }
    lastTrigger = null;
  }

  function initThemePanel() {
    if (typeof document === 'undefined' || !document.body) {
      return;
    }
    if (isPanelDisabled()) {
      destroyThemePanel();
      return;
    }

    if (document.querySelector('.wk-bottom-nav')) {
      document.body.setAttribute('data-wk-has-bottom-nav', 'true');
    }

    if (!document.querySelector('[data-wk-theme-panel-fab]')) {
      var t = getStrings();
      var fab = document.createElement('button');
      fab.type = 'button';
      fab.className = 'wk-theme-panel-fab';
      fab.setAttribute('data-wk-theme-panel-fab', '');
      fab.setAttribute('aria-haspopup', 'dialog');
      fab.setAttribute('aria-controls', 'wk-theme-panel');
      fab.setAttribute('aria-expanded', 'false');
      fab.setAttribute('aria-label', t.trigger);
      fab.innerHTML =
        '<span class="wk-theme-panel-fab-icon" aria-hidden="true">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="square">' +
            '<circle cx="12" cy="12" r="9"/><circle cx="9.5" cy="10" r="1.2" fill="currentColor"/><circle cx="14.5" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="15" r="1.2" fill="currentColor"/>' +
          '</svg>' +
        '</span>' +
        '<span class="wk-theme-panel-fab-label">' + escapeText(t.trigger) + '</span>';
      document.body.appendChild(fab);
    }

    if (!document.getElementById('wk-theme-panel')) {
      var holder = document.createElement('div');
      holder.innerHTML = buildPanelMarkup();
      while (holder.firstChild) {
        document.body.appendChild(holder.firstChild);
      }
    }

    var inlines = document.querySelectorAll('[data-wk-theme-panel-inline]');
    for (var i = 0; i < inlines.length; i++) {
      mountInlinePanel(inlines[i]);
    }

    bindEvents();
    syncUi();
  }

  Wakuframe.initThemePanel = initThemePanel;
  Wakuframe.destroyThemePanel = destroyThemePanel;
  Wakuframe.themePanel = {
    strings: STRINGS,
    open: function () { setOpen(true, false); },
    close: function () { setOpen(false, false); },
    mount: mountInlinePanel
  };

  if (typeof Wakuframe.register === 'function') {
    Wakuframe.register('themePanel', {
      init: initThemePanel,
      destroy: destroyThemePanel
    });
  } else if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initThemePanel);
    } else {
      initThemePanel();
    }
  }
})(window);
