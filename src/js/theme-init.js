(function () {
  'use strict';

  var STORAGE_KEY = 'wk-theme-prefs';
  var PALETTES = { pop: 1, candy: 1, acid: 1 };
  var MODES = { light: 1, dark: 1, system: 1 };
  var HUES = {
    blue: 1, azure: 1, indigo: 1, purple: 1, pink: 1, red: 1,
    orange: 1, yellow: 1, lime: 1, green: 1, teal: 1, cyan: 1
  };

  var docEl = typeof document !== 'undefined' ? document.documentElement : null;
  if (!docEl) {
    return;
  }

  var palette = 'pop';
  var mode = 'system';
  var primary = '';
  var secondary = '';

  try {
    var raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (PALETTES[parsed.palette]) palette = parsed.palette;
        if (MODES[parsed.mode]) mode = parsed.mode;
        if (HUES[parsed.primary]) primary = parsed.primary;
        if (HUES[parsed.secondary]) secondary = parsed.secondary;
      }
    }
  } catch (e) {
    /* Storage blocked or unavailable: keep safe pop/system defaults. */
  }

  docEl.setAttribute('data-wk-palette', palette);
  docEl.setAttribute('data-wk-mode', mode);
  if (primary) {
    docEl.setAttribute('data-wk-primary', primary);
  }
  if (secondary) {
    docEl.setAttribute('data-wk-secondary', secondary);
  }
})();
