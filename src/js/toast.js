(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var DEFAULT_DURATION = 4000;

  var VARIANT_ICONS = {
    info: 'info',
    success: 'check-circle',
    warning: 'alert-triangle',
    danger: 'x-circle'
  };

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
    var duration = typeof opts.duration === 'number' && !isNaN(opts.duration)
      ? opts.duration
      : DEFAULT_DURATION;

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

    var timerId = null;
    if (duration > 0) {
      timerId = root.setTimeout(function () {
        removeToastElement(toastEl, null);
      }, duration);
    }

    closeBtn.addEventListener('click', function () {
      removeToastElement(toastEl, timerId);
    });

    stack.appendChild(toastEl);
    return toastEl;
  }

  Wakuframe.toast = showToast;

  Wakuframe.initToasts = function () {
    if (typeof document === 'undefined') {
      return;
    }

    var triggers = document.querySelectorAll('[data-wk-toast-trigger]');
    for (var i = 0; i < triggers.length; i++) {
      (function (trigger) {
        if (trigger.getAttribute('data-wk-toast-bound') === 'true') {
          return;
        }
        trigger.setAttribute('data-wk-toast-bound', 'true');
        trigger.addEventListener('click', function () {
          var rawDuration = trigger.getAttribute('data-wk-toast-duration');
          var parsedDuration = rawDuration !== null && rawDuration !== '' ? Number(rawDuration) : DEFAULT_DURATION;
          showToast({
            title: trigger.getAttribute('data-wk-toast-title') || 'Notification',
            message: trigger.getAttribute('data-wk-toast-message') || '',
            variant: trigger.getAttribute('data-wk-toast-variant') || 'info',
            duration: parsedDuration
          });
        });
      })(triggers[i]);
    }

    var alertCloseButtons = document.querySelectorAll('[data-wk-alert-close]');
    for (var j = 0; j < alertCloseButtons.length; j++) {
      (function (btn) {
        if (btn.getAttribute('data-wk-alert-bound') === 'true') {
          return;
        }
        btn.setAttribute('data-wk-alert-bound', 'true');
        btn.addEventListener('click', function () {
          var alertEl = typeof btn.closest === 'function' ? btn.closest('.wk-alert') : null;
          if (alertEl && alertEl.parentNode) {
            alertEl.parentNode.removeChild(alertEl);
          }
        });
      })(alertCloseButtons[j]);
    }
  };
})(window);
