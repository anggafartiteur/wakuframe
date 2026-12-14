(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var boundEntries = [];

  function findAll(scope, selector) {
    var out = [];
    if (scope && scope.nodeType === 1 && typeof scope.matches === 'function' && scope.matches(selector)) {
      out.push(scope);
    }
    var list = scope.querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) {
      out.push(list[i]);
    }
    return out;
  }

  function emit(target, name, detail) {
    if (target && typeof target.dispatchEvent === 'function') {
      target.dispatchEvent(
        typeof root.CustomEvent === 'function'
          ? new root.CustomEvent(name, { bubbles: true, detail: detail || {} })
          : { type: name, bubbles: true, detail: detail || {} }
      );
    }
  }

  function initCallouts(container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var triggers = findAll(scope, '[data-wk-callout-dismiss]');

    for (var i = 0; i < triggers.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-wk-callout-bound') === 'true') {
          return;
        }
        btn.setAttribute('data-wk-callout-bound', 'true');

        function onClick() {
          var calloutEl = typeof btn.closest === 'function' ? btn.closest('.wk-callout') : null;
          if (!calloutEl) {
            return;
          }
          emit(calloutEl, 'wk:callout:dismiss', { callout: calloutEl, trigger: btn });
          if (calloutEl.parentNode) {
            calloutEl.parentNode.removeChild(calloutEl);
          }
        }

        btn.addEventListener('click', onClick);
        boundEntries.push([btn, onClick]);
      })(triggers[i]);
    }
  }

  function destroyCallouts(container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    for (var i = boundEntries.length - 1; i >= 0; i--) {
      var entry = boundEntries[i];
      var btn = entry[0];
      if (scope === document || btn === scope || (scope.contains && scope.contains(btn))) {
        if (typeof btn.removeEventListener === 'function') {
          btn.removeEventListener('click', entry[1]);
        }
        btn.removeAttribute('data-wk-callout-bound');
        boundEntries.splice(i, 1);
      }
    }
  }

  if (typeof Wakuframe.register === 'function') {
    Wakuframe.register('callout', {
      init: initCallouts,
      destroy: destroyCallouts
    });
  }
})(window);
