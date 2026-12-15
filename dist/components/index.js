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
