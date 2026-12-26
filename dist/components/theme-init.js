(function () {
  'use strict';

  var d = typeof document !== 'undefined' ? document.documentElement : null;
  if (!d) return;

  var p = 'pop', m = 'light', pr = '', se = '', fn = '', rd = '';
  var H = /^(?:blue|azure|indigo|purple|pink|red|orange|yellow|lime|green|teal|cyan)$/;
  var F = /^(?:space-grotesk|plus-jakarta|outfit|bricolage|ibm-plex|jetbrains-mono)$/;
  var R = /^(?:4|8|12)$/;

  try {
    var s = typeof localStorage !== 'undefined' && JSON.parse(localStorage.getItem('wk-theme-prefs') || 'null');
    if (s && typeof s === 'object') {
      if (/^(?:pop|candy|acid)$/.test(s.palette)) p = s.palette;
      if (/^(?:light|dark|system)$/.test(s.mode)) m = s.mode;
      if (H.test(s.primary)) pr = s.primary;
      if (H.test(s.secondary)) se = s.secondary;
      if (F.test(s.font)) fn = s.font;
      var rv = s.radius != null ? String(s.radius) : '';
      if (R.test(rv)) rd = rv;
    }
  } catch (e) {
    /* Storage blocked or invalid JSON: keep safe defaults. */
  }

  function a(k, v) { if (v) d.setAttribute('data-wk-' + k, v); }
  a('palette', p);
  a('mode', m);
  a('primary', pr);
  a('secondary', se);
  a('font', fn);
  a('radius', rd);
})();
