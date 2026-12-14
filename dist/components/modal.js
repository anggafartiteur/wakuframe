(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var globalListenersBound = false;
  var openStack = [];
  var boundEntries = [];

  var FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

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

  function resolveModal(idOrEl) {
    if (!idOrEl || typeof document === 'undefined') {
      return null;
    }
    if (typeof idOrEl === 'string') {
      return document.getElementById(idOrEl.charAt(0) === '#' ? idOrEl.slice(1) : idOrEl);
    }
    return idOrEl.nodeType === 1 ? idOrEl : null;
  }

  function getFocusableElements(container) {
    if (!container) {
      return [];
    }
    var candidates = container.querySelectorAll(FOCUSABLE_SELECTOR);
    var result = [];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el.hasAttribute('hidden') && (el.offsetParent !== null || el.getClientRects().length > 0)) {
        result.push(el);
      }
    }
    return result;
  }

  function getTopOpenModal() {
    return openStack.length > 0 ? openStack[openStack.length - 1].modal : document.querySelector('.wk-modal--open');
  }

  function removeStackEntry(modal) {
    for (var i = openStack.length - 1; i >= 0; i--) {
      if (openStack[i].modal === modal) {
        return openStack.splice(i, 1)[0];
      }
    }
    return null;
  }

  function syncBodyLock() {
    if (document.body) {
      document.body.classList[document.querySelector('.wk-modal--open, .wk-sidebar--open') ? 'add' : 'remove']('wk-body-locked');
    }
  }

  function focusModalDialog(modal) {
    var dialog = modal.querySelector('.wk-modal-dialog') || modal;
    var focusables = getFocusableElements(dialog);
    if (focusables.length > 0) {
      focusables[0].focus();
      return;
    }
    if (!dialog.hasAttribute('tabindex')) {
      dialog.setAttribute('tabindex', '-1');
    }
    if (typeof dialog.focus === 'function') {
      dialog.focus();
    }
  }

  function openModal(idOrEl) {
    var modal = resolveModal(idOrEl);
    if (!modal) {
      return;
    }
    var previousFocus = document.activeElement;
    var wasOpen = modal.classList.contains('wk-modal--open');
    if (!wasOpen) {
      openStack.push({ modal: modal, previousFocus: previousFocus });
      modal.classList.add('wk-modal--open');
    }
    modal.setAttribute('aria-hidden', 'false');
    syncBodyLock();
    focusModalDialog(modal);
    if (!wasOpen) {
      emit(modal, 'wk:modal:open', { modal: modal });
    }
  }

  function closeModal(el) {
    if (typeof document === 'undefined') {
      return;
    }
    var modal = el ? resolveModal(el) : getTopOpenModal();
    if (!modal || !modal.classList.contains('wk-modal--open')) {
      return;
    }
    modal.classList.remove('wk-modal--open');
    modal.setAttribute('aria-hidden', 'true');
    var entry = removeStackEntry(modal);
    syncBodyLock();
    emit(modal, 'wk:modal:close', { modal: modal });
    if (entry && entry.previousFocus && typeof entry.previousFocus.focus === 'function' && document.documentElement.contains(entry.previousFocus)) {
      entry.previousFocus.focus();
    }
  }

  function handleTabTrap(event, modal) {
    var dialog = modal.querySelector('.wk-modal-dialog') || modal;
    var focusables = getFocusableElements(dialog);
    if (!focusables.length) {
      event.preventDefault();
      return;
    }
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  }

  Wakuframe.openModal = openModal;
  Wakuframe.closeModal = closeModal;

  Wakuframe.initModals = function (container) {
    if (typeof document === 'undefined') {
      return;
    }

    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;

    function bindList(selector, handler) {
      var list = findAll(scope, selector);
      for (var i = 0; i < list.length; i++) {
        (function (el) {
          if (selector === '.wk-modal' && !el.hasAttribute('aria-hidden')) {
            el.setAttribute('aria-hidden', el.classList.contains('wk-modal--open') ? 'false' : 'true');
          }
          if (el.getAttribute('data-wk-modal-bound') === 'true') {
            return;
          }
          el.setAttribute('data-wk-modal-bound', 'true');
          var bag = [];
          listen(bag, el, 'click', function (event) {
            handler(el, event);
          });
          boundEntries.push([el, bag]);
        })(list[i]);
      }
    }

    bindList('.wk-modal', function (modal, event) {
      if (event.target === modal) {
        closeModal(modal);
      }
    });

    bindList('[data-wk-modal-open]', function (trigger, event) {
      event.preventDefault();
      openModal(trigger.getAttribute('data-wk-modal-open'));
    });

    bindList('[data-wk-modal-close]', function (trigger, event) {
      event.preventDefault();
      closeModal(typeof trigger.closest === 'function' ? trigger.closest('.wk-modal') : null);
    });

    if (!globalListenersBound) {
      globalListenersBound = true;
      document.addEventListener('keydown', function (event) {
        var activeModal = getTopOpenModal();
        if (!activeModal) {
          return;
        }
        if (event.key === 'Escape' || event.key === 'Esc') {
          event.preventDefault();
          closeModal(activeModal);
        } else if (event.key === 'Tab') {
          handleTabTrap(event, activeModal);
        }
      });
    }
  };

  Wakuframe.destroyModals = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    for (var i = boundEntries.length - 1; i >= 0; i--) {
      var e = boundEntries[i];
      if (scope === document || e[0] === scope || (scope.contains && scope.contains(e[0]))) {
        if (e[0].classList && e[0].classList.contains('wk-modal--open')) {
          closeModal(e[0]);
        }
        for (var j = 0; j < e[1].length; j++) {
          if (typeof e[1][j][0].removeEventListener === 'function') {
            e[1][j][0].removeEventListener(e[1][j][1], e[1][j][2]);
          }
        }
        e[0].removeAttribute('data-wk-modal-bound');
        boundEntries.splice(i, 1);
      }
    }
  };
})(window);
