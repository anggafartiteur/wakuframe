(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var DEFAULT_DURATION = 4000;
  var boundEntries = [];

  var VARIANT_ICONS = {
    info: 'info',
    success: 'check-circle',
    warning: 'alert-triangle',
    danger: 'x-circle'
  };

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

  function listen(bag, target, type, fn) {
    target.addEventListener(type, fn);
    bag.push([target, type, fn]);
  }

  function createIconSvg(iconName) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'wk-icon');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#wk-icon-' + iconName);
    svg.appendChild(use);
    return svg;
  }

  function ensureToastStack() {
    if (typeof document === 'undefined') {
      return null;
    }
    var stack = document.querySelector('.wk-toast-stack');
    if (stack) {
      if (!stack.hasAttribute('aria-live')) {
        stack.setAttribute('aria-live', 'polite');
      }
      return stack;
    }
    var target = document.body || document.documentElement;
    if (!target) {
      return null;
    }
    stack = document.createElement('div');
    stack.className = 'wk-toast-stack';
    stack.setAttribute('aria-live', 'polite');
    stack.setAttribute('aria-atomic', 'false');
    target.appendChild(stack);
    return stack;
  }

  function removeToastElement(toastEl, timerId) {
    if (timerId) {
      root.clearTimeout(timerId);
    }
    if (toastEl && toastEl.parentNode) {
      toastEl.parentNode.removeChild(toastEl);
    }
  }

  function showToast(options) {
    if (typeof document === 'undefined') {
      return null;
    }
    var opts = options || {};
    var title = opts.title != null ? String(opts.title) : 'Notification';
    var message = opts.message != null ? String(opts.message) : '';
    var rawVariant = opts.variant ? String(opts.variant).toLowerCase() : 'info';
    var variant = VARIANT_ICONS[rawVariant] ? rawVariant : 'info';
    var duration = typeof opts.duration === 'number' && !isNaN(opts.duration) ? opts.duration : DEFAULT_DURATION;

    var stack = ensureToastStack();
    if (!stack) {
      return null;
    }

    var toastEl = document.createElement('div');
    toastEl.className = 'wk-toast wk-toast--' + variant;
    toastEl.setAttribute('role', variant === 'danger' ? 'alert' : 'status');

    var headerEl = document.createElement('div');
    headerEl.className = 'wk-toast-header';

    var titleWrap = document.createElement('span');
    titleWrap.className = 'wk-toast-title';
    titleWrap.appendChild(createIconSvg(VARIANT_ICONS[variant]));

    var titleText = document.createElement('span');
    titleText.textContent = title;
    titleWrap.appendChild(titleText);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wk-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.appendChild(createIconSvg('x'));

    headerEl.appendChild(titleWrap);
    headerEl.appendChild(closeBtn);
    toastEl.appendChild(headerEl);

    if (message !== '') {
      var bodyEl = document.createElement('div');
      bodyEl.className = 'wk-toast-body';
      bodyEl.textContent = message;
      toastEl.appendChild(bodyEl);
    }

    var timerId = duration > 0 ? root.setTimeout(function () {
      removeToastElement(toastEl, null);
    }, duration) : null;

    closeBtn.addEventListener('click', function () {
      removeToastElement(toastEl, timerId);
    });

    stack.appendChild(toastEl);
    emit(toastEl, 'wk:toast:show', {
      toast: toastEl,
      title: title,
      message: message,
      variant: variant,
      duration: duration
    });
    return toastEl;
  }

  Wakuframe.toast = showToast;

  Wakuframe.initToasts = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;

    function bindAttr(selector, attr, handler) {
      var list = findAll(scope, selector);
      for (var i = 0; i < list.length; i++) {
        (function (el) {
          if (el.getAttribute(attr) === 'true') {
            return;
          }
          el.setAttribute(attr, 'true');
          var bag = [];
          listen(bag, el, 'click', function () {
            handler(el);
          });
          boundEntries.push([el, bag, attr]);
        })(list[i]);
      }
    }

    bindAttr('[data-wk-toast-trigger]', 'data-wk-toast-bound', function (trigger) {
      var rawDuration = trigger.getAttribute('data-wk-toast-duration');
      showToast({
        title: trigger.getAttribute('data-wk-toast-title') || 'Notification',
        message: trigger.getAttribute('data-wk-toast-message') || '',
        variant: trigger.getAttribute('data-wk-toast-variant') || 'info',
        duration: rawDuration !== null && rawDuration !== '' ? Number(rawDuration) : DEFAULT_DURATION
      });
    });

    bindAttr('[data-wk-alert-close]', 'data-wk-alert-bound', function (btn) {
      var alertEl = typeof btn.closest === 'function' ? btn.closest('.wk-alert') : null;
      if (alertEl && alertEl.parentNode) {
        alertEl.parentNode.removeChild(alertEl);
      }
    });
  };

  Wakuframe.destroyToasts = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    for (var i = boundEntries.length - 1; i >= 0; i--) {
      var e = boundEntries[i];
      if (scope === document || e[0] === scope || (scope.contains && scope.contains(e[0]))) {
        for (var j = 0; j < e[1].length; j++) {
          if (typeof e[1][j][0].removeEventListener === 'function') {
            e[1][j][0].removeEventListener(e[1][j][1], e[1][j][2]);
          }
        }
        e[0].removeAttribute(e[2]);
        boundEntries.splice(i, 1);
      }
    }
  };
})(window);
