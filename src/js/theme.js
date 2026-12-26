(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var KEY = 'wk-theme-prefs';
  var LINK_ID = 'wk-font-stylesheet';
  var PALETTES = ['pop', 'candy', 'acid'];
  var MODES = ['light', 'dark', 'system'];
  var HUES = ['blue', 'azure', 'indigo', 'purple', 'pink', 'red', 'orange', 'yellow', 'lime', 'green', 'teal', 'cyan'];
  var FONTS = ['system', 'space-grotesk', 'plus-jakarta', 'outfit', 'bricolage', 'ibm-plex', 'jetbrains-mono'];
  var RADII = ['0', '4', '8', '12'];
  var GF = 'https://fonts.googleapis.com/css2?family=';
  var DS = '&display=swap';
  var FONT_SPECS = [
    ['space-grotesk', 'Space+Grotesk:wght@400;500;700'],
    ['plus-jakarta', 'Plus+Jakarta+Sans:wght@400;500;700;800'],
    ['outfit', 'Outfit:wght@400;500;700;800'],
    ['bricolage', 'Bricolage+Grotesque:wght@400;500;700;800'],
    ['ibm-plex', 'IBM+Plex+Sans:wght@400;500;700'],
    ['jetbrains-mono', 'JetBrains+Mono:wght@400;500;700;800']
  ];
  var FONT_URLS = {};
  for (var fi = 0; fi < FONT_SPECS.length; fi++) {
    FONT_URLS[FONT_SPECS[fi][0]] = GF + FONT_SPECS[fi][1] + DS;
  }

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function inList(l, v) { return typeof v === 'string' && l.indexOf(v) !== -1; }
  function sysDark() {
    try { return typeof root.matchMedia === 'function' && root.matchMedia('(prefers-color-scheme: dark)').matches; }
    catch (e) { return false; }
  }
  function readStore() {
    try { var r = typeof root.localStorage !== 'undefined' ? root.localStorage.getItem(KEY) : null; return r ? JSON.parse(r) : null; }
    catch (e) { return null; }
  }
  function writeStore(s) {
    try {
      if (typeof root.localStorage !== 'undefined') {
        root.localStorage.setItem(KEY, JSON.stringify({ palette: s.palette, mode: s.mode, primary: s.primary, secondary: s.secondary, font: s.font, radius: s.radius }));
      }
    } catch (e) {}
  }
  function clearStore() {
    try { if (typeof root.localStorage !== 'undefined') root.localStorage.removeItem(KEY); } catch (e) {}
  }
  function setAttr(el, k, v) { if (v) el.setAttribute('data-wk-' + k, v); else el.removeAttribute('data-wk-' + k); }

  function syncFont(font) {
    if (typeof document === 'undefined' || !document.head) return;
    var el = document.documentElement;
    var cur = document.getElementById(LINK_ID);
    var off = el && el.getAttribute('data-wk-font-load') === 'off';
    var url = (!off && has(FONT_URLS, font)) ? FONT_URLS[font] : '';
    if (!url) { if (cur && cur.parentNode) cur.parentNode.removeChild(cur); return; }
    var links = document.getElementsByTagName('link');
    for (var i = 0; i < links.length; i++) {
      var l = links[i];
      if (l.id !== LINK_ID && /(?:^|\s)stylesheet(?:\s|$)/i.test(l.rel || '') && l.getAttribute('href') === url) {
        if (cur && cur.parentNode) cur.parentNode.removeChild(cur);
        return;
      }
    }
    if (cur) { if (cur.getAttribute('href') !== url) cur.setAttribute('href', url); return; }
    var lk = document.createElement('link');
    lk.id = LINK_ID;
    lk.rel = 'stylesheet';
    lk.href = url;
    document.head.appendChild(lk);
  }

  function makeState(p, m, pr, se, fn, rd) {
    return { palette: p, mode: m, resolvedMode: m === 'system' ? (sysDark() ? 'dark' : 'light') : m, primary: pr, secondary: se, font: fn, radius: rd };
  }

  function getState() {
    var el = typeof document !== 'undefined' ? document.documentElement : null;
    var ap = el && el.getAttribute('data-wk-palette');
    var am = el && el.getAttribute('data-wk-mode');
    var s = (!ap && !am) ? readStore() : null;
    function pick(list, attr, sv, fb) {
      var av = el && el.getAttribute('data-wk-' + attr);
      return inList(list, av) ? av : (s && inList(list, sv) ? sv : fb);
    }
    var sr = s && s.radius != null ? String(s.radius) : null;
    return makeState(
      pick(PALETTES, 'palette', s && s.palette, 'pop'),
      pick(MODES, 'mode', s && s.mode, 'light'),
      pick(HUES, 'primary', s && s.primary, null),
      pick(HUES, 'secondary', s && s.secondary, null),
      pick(FONTS, 'font', s && s.font, 'system'),
      pick(RADII, 'radius', sr, '0')
    );
  }

  function emit(s) {
    if (typeof document !== 'undefined' && typeof CustomEvent === 'function') {
      try { document.dispatchEvent(new CustomEvent('wk:theme-change', { detail: s })); } catch (e) {}
    }
  }

  function apply(s) {
    if (typeof document === 'undefined' || !document.documentElement) return;
    var el = document.documentElement;
    setAttr(el, 'palette', s.palette);
    setAttr(el, 'mode', s.mode);
    setAttr(el, 'primary', s.primary);
    setAttr(el, 'secondary', s.secondary);
    setAttr(el, 'font', s.font && s.font !== 'system' ? s.font : '');
    setAttr(el, 'radius', s.radius && s.radius !== '0' ? s.radius : '');
    syncFont(s.font);
  }

  function setState(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var c = getState();
    var r = has(o, 'radius') ? (o.radius != null ? String(o.radius) : '') : null;
    var next = makeState(
      has(o, 'palette') && inList(PALETTES, o.palette) ? o.palette : c.palette,
      has(o, 'mode') && inList(MODES, o.mode) ? o.mode : c.mode,
      has(o, 'primary') ? (inList(HUES, o.primary) ? o.primary : null) : c.primary,
      has(o, 'secondary') ? (inList(HUES, o.secondary) ? o.secondary : null) : c.secondary,
      has(o, 'font') ? (inList(FONTS, o.font) ? o.font : 'system') : c.font,
      has(o, 'radius') ? (inList(RADII, r) ? r : '0') : c.radius
    );
    apply(next);
    writeStore(next);
    emit(next);
    return next;
  }

  function resetState() {
    var next = makeState('pop', 'light', null, null, 'system', '0');
    clearStore();
    apply(next);
    emit(next);
    return next;
  }

  var mediaBound = false, mq = null, clickBound = false;
  function onMedia() { var c = getState(); if (c.mode === 'system') emit(c); }
  function onClick(ev) {
    var b = ev.target && typeof ev.target.closest === 'function'
      ? ev.target.closest('[data-wk-palette-set], [data-wk-mode-set], [data-wk-theme-reset]')
      : null;
    if (!b) return;
    if (b.hasAttribute('data-wk-theme-reset')) { resetState(); return; }
    var o = {};
    if (b.hasAttribute('data-wk-palette-set')) o.palette = b.getAttribute('data-wk-palette-set');
    if (b.hasAttribute('data-wk-mode-set')) o.mode = b.getAttribute('data-wk-mode-set');
    setState(o);
  }

  function initTheme() {
    apply(getState());
    if (!clickBound && typeof document !== 'undefined') { document.addEventListener('click', onClick); clickBound = true; }
    if (!mediaBound && typeof root.matchMedia === 'function') {
      mq = root.matchMedia('(prefers-color-scheme: dark)');
      if (mq && mq.addEventListener) { mq.addEventListener('change', onMedia); mediaBound = true; }
      else if (mq && mq.addListener) { mq.addListener(onMedia); mediaBound = true; }
    }
  }

  function destroyTheme() {
    if (clickBound && typeof document !== 'undefined') { document.removeEventListener('click', onClick); clickBound = false; }
    if (mediaBound && mq) {
      if (mq.removeEventListener) mq.removeEventListener('change', onMedia);
      else if (mq.removeListener) mq.removeListener(onMedia);
      mediaBound = false;
      mq = null;
    }
  }

  Wakuframe.theme = { PALETTES: PALETTES.slice(), MODES: MODES.slice(), HUES: HUES.slice(), FONTS: FONTS.slice(), RADII: RADII.slice(), FONT_URLS: FONT_URLS, get: getState, set: setState, reset: resetState };
  if (typeof Wakuframe.register === 'function') Wakuframe.register('theme', { init: initTheme, destroy: destroyTheme });
  else initTheme();
})(window);
