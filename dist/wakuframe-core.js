/* === src/js/config.js === */
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  Wakuframe.config = {
  "brandName": "Wakuframe",
  "brandShort": "WK",
  "tagline": "Neo-Brutalist Admin UI Kit",
  "version": "0.7.0",
  "releaseDate": "2026-12-26",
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

/* === src/js/icons.js === */
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  var ICON_DEFS = [
    ['dashboard', '<rect x="3" y="3" width="8" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="11" width="7" height="10"/><rect x="3" y="15" width="8" height="6"/>'],
    ['list', '<rect x="3" y="5" width="2" height="2"/><line x1="9" y1="6" x2="21" y2="6"/><rect x="3" y="11" width="2" height="2"/><line x1="9" y1="12" x2="21" y2="12"/><rect x="3" y="17" width="2" height="2"/><line x1="9" y1="18" x2="21" y2="18"/>'],
    ['form', '<rect x="3" y="3" width="18" height="18"/><line x1="7" y1="8" x2="17" y2="8"/><rect x="7" y="11" width="10" height="3"/><rect x="7" y="16" width="6" height="2"/>'],
    ['components', '<polygon points="12 3 21 8 12 13 3 8"/><polyline points="3 12 12 17 21 12"/><polyline points="3 16 12 21 21 16"/>'],
    ['login', '<polyline points="14 4 20 4 20 20 14 20"/><line x1="4" y1="12" x2="15" y2="12"/><polyline points="11 8 15 12 11 16"/>'],
    ['alert-triangle', '<polygon points="12 3 21 20 3 20"/><line x1="12" y1="10" x2="12" y2="14"/><line x1="12" y1="17" x2="12.01" y2="17"/>'],
    ['search', '<circle cx="10.5" cy="10.5" r="6.5"/><line x1="15.5" y1="15.5" x2="20.5" y2="20.5"/>'],
    ['menu', '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>'],
    ['chevron-left', '<polyline points="15 5 8 12 15 19"/>'],
    ['chevron-right', '<polyline points="9 5 16 12 9 19"/>'],
    ['chevron-down', '<polyline points="5 9 12 16 19 9"/>'],
    ['chevron-up', '<polyline points="5 15 12 8 19 15"/>'],
    ['user', '<circle cx="12" cy="8" r="4"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>'],
    ['settings', '<circle cx="12" cy="12" r="3"/><polygon points="10 3 14 3 15 6 18 7 20 5 22 8 20 11 21 14 19 17 16 17 14 20 10 20 8 17 5 17 3 14 4 11 2 8 4 5 6 7 9 6"/>'],
    ['logout', '<polyline points="10 4 4 4 4 20 10 20"/><line x1="9" y1="12" x2="20" y2="12"/><polyline points="16 8 20 12 16 16"/>'],
    ['plus', '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'],
    ['edit', '<polyline points="12 4 4 4 4 20 20 20 20 12"/><polygon points="18 3 21 6 11 16 8 16 8 13"/>'],
    ['trash', '<line x1="4" y1="6" x2="20" y2="6"/><polyline points="9 6 9 3 15 3 15 6"/><rect x="6" y="6" width="12" height="15"/><line x1="10" y1="10" x2="10" y2="17"/><line x1="14" y1="10" x2="14" y2="17"/>'],
    ['eye', '<polygon points="2 12 7 6 17 6 22 12 17 18 7 18"/><circle cx="12" cy="12" r="3"/>'],
    ['check', '<polyline points="4 13 9 18 20 6"/>'],
    ['x', '<line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/>'],
    ['info', '<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12.01" y2="8"/>'],
    ['check-circle', '<circle cx="12" cy="12" r="9"/><polyline points="8.5 12.5 11 15 16 9.5"/>'],
    ['x-circle', '<circle cx="12" cy="12" r="9"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>'],
    ['bell', '<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4l2-2z"/><line x1="10" y1="21" x2="14" y2="21"/>'],
    ['arrow-up', '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="6 11 12 5 18 11"/>'],
    ['arrow-down', '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="6 13 12 19 18 13"/>'],
    ['arrow-up-down', '<line x1="7" y1="19" x2="7" y2="5"/><polyline points="4 8 7 5 10 8"/><line x1="17" y1="5" x2="17" y2="19"/><polyline points="14 16 17 19 20 16"/>'],
    ['filter', '<polygon points="3 4 21 4 14 13 14 20 10 18 10 13"/>'],
    ['download', '<polyline points="4 15 4 20 20 20 20 15"/><line x1="12" y1="4" x2="12" y2="15"/><polyline points="7 11 12 16 17 11"/>'],
    ['upload', '<polyline points="4 15 4 20 20 20 20 15"/><line x1="12" y1="16" x2="12" y2="5"/><polyline points="7 9 12 4 17 9"/>'],
    ['folder', '<polygon points="3 5 10 5 12 8 21 8 21 19 3 19"/>'],
    ['clock', '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/>'],
    ['home', '<polygon points="3 11 12 4 21 11 21 20 3 20"/><rect x="10" y="14" width="4" height="6"/>']
  ];

  Wakuframe.iconNames = ICON_DEFS.map(function (entry) {
    return entry[0];
  });

  Wakuframe.initIcons = function () {
    if (typeof document === 'undefined') {
      return;
    }
    if (document.getElementById('wk-icon-sprite')) {
      return;
    }

    var target = document.body || document.documentElement;
    if (!target) {
      return;
    }

    var svgNS = 'http://www.w3.org/2000/svg';
    var sprite = document.createElementNS(svgNS, 'svg');
    sprite.setAttribute('id', 'wk-icon-sprite');
    sprite.setAttribute('class', 'wk-icon-sprite');
    sprite.setAttribute('aria-hidden', 'true');

    var markup = '';
    for (var i = 0; i < ICON_DEFS.length; i++) {
      markup += '<symbol id="wk-icon-' + ICON_DEFS[i][0] + '" viewBox="0 0 24 24">' + ICON_DEFS[i][1] + '</symbol>';
    }
    sprite.innerHTML = markup;

    if (target.firstChild) {
      target.insertBefore(sprite, target.firstChild);
    } else {
      target.appendChild(sprite);
    }
  };
})(window);

/* === src/js/index.js === */
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  var tooltipsBound = false;
  var plugins = [];

  function getScope(container) {
    return container && typeof container.querySelectorAll === 'function' ? container : document;
  }

  function closeOpenTooltips(exceptTooltip, container) {
    var scope = getScope(container);
    var openTips = scope.querySelectorAll('.wk-tooltip--open');
    for (var i = 0; i < openTips.length; i++) {
      if (openTips[i] !== exceptTooltip) {
        openTips[i].classList.remove('wk-tooltip--open');
      }
    }
    if (scope.nodeType === 1 && scope.classList && scope.classList.contains('wk-tooltip--open') && scope !== exceptTooltip) {
      scope.classList.remove('wk-tooltip--open');
    }
  }

  Wakuframe.initTooltips = function () {
    if (typeof document === 'undefined' || tooltipsBound) {
      return;
    }
    tooltipsBound = true;

    document.addEventListener('click', function (event) {
      var target = event.target;
      var tip = target && typeof target.closest === 'function'
        ? target.closest('.wk-tooltip[data-wk-tooltip]')
        : null;

      if (
        !tip ||
        tip.hasAttribute('data-wk-dropdown-toggle') ||
        tip.hasAttribute('data-wk-modal-open') ||
        tip.hasAttribute('data-wk-toast-trigger')
      ) {
        closeOpenTooltips(null);
        return;
      }

      var wasOpen = tip.classList.contains('wk-tooltip--open');
      closeOpenTooltips(tip);
      if (wasOpen) {
        tip.classList.remove('wk-tooltip--open');
      } else {
        tip.classList.add('wk-tooltip--open');
      }
    });

    document.addEventListener('touchstart', function (event) {
      var target = event.target;
      var tip = target && typeof target.closest === 'function'
        ? target.closest('.wk-tooltip[data-wk-tooltip]')
        : null;
      if (!tip) {
        closeOpenTooltips(null);
      }
    }, { passive: true });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' || event.key === 'Esc') {
        closeOpenTooltips(null);
      }
    });
  };

  Wakuframe.destroyTooltips = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    closeOpenTooltips(null, container);
  };

  Wakuframe.register = function (name, plugin) {
    if (typeof name !== 'string' || !name || !plugin || typeof plugin !== 'object') {
      return;
    }
    var entry = {
      name: name,
      init: typeof plugin.init === 'function' ? plugin.init : null,
      destroy: typeof plugin.destroy === 'function' ? plugin.destroy : null
    };
    var replaced = false;
    for (var i = 0; i < plugins.length; i++) {
      if (plugins[i].name === name) {
        plugins[i] = entry;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      plugins.push(entry);
    }

    if (typeof document !== 'undefined' && document.readyState !== 'loading' && entry.init) {
      entry.init(document);
    }
  };

  Wakuframe.init = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = getScope(container);
    var initModules = [
      'applyConfig',
      'initIcons',
      'initSidebar',
      'initDropdowns',
      'initModals',
      'initTabs',
      'initToasts',
      'initTooltips'
    ];
    for (var i = 0; i < initModules.length; i++) {
      var fnName = initModules[i];
      if (typeof Wakuframe[fnName] === 'function') {
        Wakuframe[fnName](scope);
      }
    }
    for (var j = 0; j < plugins.length; j++) {
      if (plugins[j].init) {
        plugins[j].init(scope);
      }
    }
  };

  Wakuframe.destroy = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = getScope(container);
    for (var j = plugins.length - 1; j >= 0; j--) {
      if (plugins[j].destroy) {
        plugins[j].destroy(scope);
      }
    }
    var destroyModules = [
      'destroyTooltips',
      'destroyToasts',
      'destroyTabs',
      'destroyModals',
      'destroyDropdowns',
      'destroySidebar'
    ];
    for (var i = 0; i < destroyModules.length; i++) {
      var fnName = destroyModules[i];
      if (typeof Wakuframe[fnName] === 'function') {
        Wakuframe[fnName](scope);
      }
    }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        Wakuframe.init(document);
      });
    } else {
      Wakuframe.init(document);
    }
  }
})(window);
