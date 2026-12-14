(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  Wakuframe.config = {
  "brandName": "Wakuframe",
  "brandShort": "WK",
  "tagline": "Neo-Brutalist Admin UI Kit",
  "version": "0.1.0",
  "copyrightYear": "2026"
};

  Wakuframe.applyConfig = function () {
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
      var nodes = document.querySelectorAll(selector);
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].textContent = value;
      }
    }

    var pageMeta = document.querySelector('meta[name="wk-page-title"]');
    var pageTitle = pageMeta ? (pageMeta.getAttribute('content') || '').trim() : '';
    var brandName = cfg.brandName || 'Wakuframe';
    document.title = pageTitle ? pageTitle + ' \u2014 ' + brandName : brandName;
  };
})(window);
