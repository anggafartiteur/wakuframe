(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  var STORAGE_KEY = 'wk-theme-prefs';
  var PALETTES = ['pop', 'candy', 'acid'];
  var MODES = ['light', 'dark', 'system'];
  var HUES = [
    'blue', 'azure', 'indigo', 'purple', 'pink', 'red',
    'orange', 'yellow', 'lime', 'green', 'teal', 'cyan'
  ];

  function inList(list, val) {
    return typeof val === 'string' && list.indexOf(val) !== -1;
  }

  function resolveSystemDark() {
    try {
      return typeof root.matchMedia === 'function' && root.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (e) {
      return false;
    }
  }

  function readStorage() {
    try {
      var raw = typeof root.localStorage !== 'undefined' ? root.localStorage.getItem(STORAGE_KEY) : null;
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeStorage(state) {
    try {
      if (typeof root.localStorage === 'undefined') {
        return;
      }
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        palette: state.palette,
        mode: state.mode,
        primary: state.primary,
        secondary: state.secondary
      }));
    } catch (e) {
      /* Ignore storage quota or SecurityError in private contexts. */
    }
  }

  function removeStorage() {
    try {
      if (typeof root.localStorage !== 'undefined') {
        root.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      /* Ignore storage restrictions. */
    }
  }

  function getState() {
    var docEl = typeof document !== 'undefined' ? document.documentElement : null;
    var attrPalette = docEl ? docEl.getAttribute('data-wk-palette') : null;
    var attrMode = docEl ? docEl.getAttribute('data-wk-mode') : null;
    var attrPrimary = docEl ? docEl.getAttribute('data-wk-primary') : null;
    var attrSecondary = docEl ? docEl.getAttribute('data-wk-secondary') : null;
    var saved = (!attrPalette && !attrMode) ? readStorage() : null;

    var palette = inList(PALETTES, attrPalette)
      ? attrPalette
      : (saved && inList(PALETTES, saved.palette) ? saved.palette : 'pop');
    var mode = inList(MODES, attrMode)
      ? attrMode
      : (saved && inList(MODES, saved.mode) ? saved.mode : 'system');
    var primary = inList(HUES, attrPrimary)
      ? attrPrimary
      : (saved && inList(HUES, saved.primary) ? saved.primary : null);
    var secondary = inList(HUES, attrSecondary)
      ? attrSecondary
      : (saved && inList(HUES, saved.secondary) ? saved.secondary : null);

    return {
      palette: palette,
      mode: mode,
      resolvedMode: mode === 'system' ? (resolveSystemDark() ? 'dark' : 'light') : mode,
      primary: primary,
      secondary: secondary
    };
  }

  function emitChange(state) {
    if (typeof document === 'undefined' || typeof CustomEvent !== 'function') {
      return;
    }
    try {
      document.dispatchEvent(new CustomEvent('wk:theme-change', { detail: state }));
    } catch (e) {
      /* Safe fallback in restricted DOM mocks. */
    }
  }

  function applyAttributes(state) {
    if (typeof document === 'undefined' || !document.documentElement) {
      return;
    }
    var docEl = document.documentElement;
    docEl.setAttribute('data-wk-palette', state.palette);
    docEl.setAttribute('data-wk-mode', state.mode);
    if (state.primary) {
      docEl.setAttribute('data-wk-primary', state.primary);
    } else {
      docEl.removeAttribute('data-wk-primary');
    }
    if (state.secondary) {
      docEl.setAttribute('data-wk-secondary', state.secondary);
    } else {
      docEl.removeAttribute('data-wk-secondary');
    }
  }

  function setState(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var current = getState();

    var palette = Object.prototype.hasOwnProperty.call(opts, 'palette') && inList(PALETTES, opts.palette)
      ? opts.palette
      : current.palette;
    var mode = Object.prototype.hasOwnProperty.call(opts, 'mode') && inList(MODES, opts.mode)
      ? opts.mode
      : current.mode;

    var primary = current.primary;
    if (Object.prototype.hasOwnProperty.call(opts, 'primary')) {
      primary = inList(HUES, opts.primary) ? opts.primary : null;
    }

    var secondary = current.secondary;
    if (Object.prototype.hasOwnProperty.call(opts, 'secondary')) {
      secondary = inList(HUES, opts.secondary) ? opts.secondary : null;
    }

    var next = {
      palette: palette,
      mode: mode,
      resolvedMode: mode === 'system' ? (resolveSystemDark() ? 'dark' : 'light') : mode,
      primary: primary,
      secondary: secondary
    };

    applyAttributes(next);
    writeStorage(next);
    emitChange(next);
    return next;
  }

  function resetState() {
    var next = {
      palette: 'pop',
      mode: 'system',
      resolvedMode: resolveSystemDark() ? 'dark' : 'light',
      primary: null,
      secondary: null
    };
    removeStorage();
    applyAttributes(next);
    emitChange(next);
    return next;
  }

  var mediaBound = false;
  var mediaQuery = null;
  var clickBound = false;

  function handleMediaChange() {
    var current = getState();
    if (current.mode === 'system') {
      emitChange(current);
    }
  }

  function handleActionClick(event) {
    var target = event.target;
    var btn = target && typeof target.closest === 'function'
      ? target.closest('[data-wk-palette-set], [data-wk-mode-set], [data-wk-theme-reset]')
      : null;
    if (!btn) {
      return;
    }
    if (btn.hasAttribute('data-wk-theme-reset')) {
      resetState();
      return;
    }
    var opts = {};
    if (btn.hasAttribute('data-wk-palette-set')) {
      opts.palette = btn.getAttribute('data-wk-palette-set');
    }
    if (btn.hasAttribute('data-wk-mode-set')) {
      opts.mode = btn.getAttribute('data-wk-mode-set');
    }
    setState(opts);
  }

  function initTheme() {
    applyAttributes(getState());
    if (!clickBound && typeof document !== 'undefined') {
      document.addEventListener('click', handleActionClick);
      clickBound = true;
    }
    if (!mediaBound && typeof root.matchMedia === 'function') {
      mediaQuery = root.matchMedia('(prefers-color-scheme: dark)');
      if (mediaQuery && typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', handleMediaChange);
        mediaBound = true;
      } else if (mediaQuery && typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(handleMediaChange);
        mediaBound = true;
      }
    }
  }

  function destroyTheme() {
    if (clickBound && typeof document !== 'undefined') {
      document.removeEventListener('click', handleActionClick);
      clickBound = false;
    }
    if (mediaBound && mediaQuery) {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleMediaChange);
      } else if (typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(handleMediaChange);
      }
      mediaBound = false;
      mediaQuery = null;
    }
  }

  Wakuframe.theme = {
    PALETTES: PALETTES.slice(),
    MODES: MODES.slice(),
    HUES: HUES.slice(),
    get: getState,
    set: setState,
    reset: resetState
  };

  if (typeof Wakuframe.register === 'function') {
    Wakuframe.register('theme', {
      init: initTheme,
      destroy: destroyTheme
    });
  } else {
    initTheme();
  }
})(window);
