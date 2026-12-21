(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  Wakuframe.config = {
  "brandName": "Wakuframe",
  "brandShort": "WK",
  "tagline": "Neo-Brutalist Admin UI Kit",
  "version": "0.6.5",
  "releaseDate": "2026-12-21",
  "copyrightYear": "2026"
};

  Wakuframe.applyConfig = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var cfg = Wakuframe.config || {};
    var bindings = [
      ['[data-wk-brand]', cfg.brandName],
      ['[data-wk-brand-short]', cfg.brandShort],
      ['[data-wk-tagline]', cfg.tagline],
      ['[data-wk-version]', cfg.version],
      ['[data-wk-year]', cfg.copyrightYear]
    ];

    for (var i = 0; i < bindings.length; i++) {
      var selector = bindings[i][0];
      var value = bindings[i][1];
      if (typeof value !== 'string') {
        continue;
      }
      if (scope.nodeType === 1 && typeof scope.matches === 'function' && scope.matches(selector)) {
        scope.textContent = value;
      }
      var nodes = scope.querySelectorAll(selector);
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].textContent = value;
      }
    }

    if (scope === document) {
      var pageMeta = document.querySelector('meta[name="wk-page-title"]');
      var pageTitle = pageMeta ? (pageMeta.getAttribute('content') || '').trim() : '';
      var brandName = cfg.brandName || 'Wakuframe';
      document.title = pageTitle ? pageTitle + ' \u2014 ' + brandName : brandName;
    }
  };
})(window);
