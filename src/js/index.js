(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  Wakuframe.init = function () {
    if (typeof Wakuframe.applyConfig === 'function') {
      Wakuframe.applyConfig();
    }
    if (typeof Wakuframe.initIcons === 'function') {
      Wakuframe.initIcons();
    }
    if (typeof Wakuframe.initSidebar === 'function') {
      Wakuframe.initSidebar();
    }

    var optionalModules = [
      'initDropdowns',
      'initModals',
      'initTabs',
      'initToasts'
    ];
    for (var i = 0; i < optionalModules.length; i++) {
      var fnName = optionalModules[i];
      if (typeof Wakuframe[fnName] === 'function') {
        Wakuframe[fnName]();
      }
    }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', Wakuframe.init);
    } else {
      Wakuframe.init();
    }
  }
})(window);
