(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var globalListenersBound = false;
  var openStack = [];

  var FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  function resolveModal(idOrEl) {
    if (!idOrEl || typeof document === 'undefined') {
      return null;
    }
    if (typeof idOrEl === 'string') {
      var cleanId = idOrEl.charAt(0) === '#' ? idOrEl.slice(1) : idOrEl;
      return document.getElementById(cleanId);
    }
    if (idOrEl.nodeType === 1) {
      return idOrEl;
    }
    return null;
  }

  function isElementVisible(el) {
    if (!el) {
      return false;
    }
    if (el.hasAttribute('hidden')) {
      return false;
    }
    return el.offsetParent !== null || el.getClientRects().length > 0;
  }

  function getFocusableElements(container) {
    if (!container) {
      return [];
    }
    var candidates = container.querySelectorAll(FOCUSABLE_SELECTOR);
    var result = [];
    for (var i = 0; i < candidates.length; i++) {
      if (isElementVisible(candidates[i])) {
        result.push(candidates[i]);
      }
    }
    return result;
  }

  function getTopOpenModal() {
    if (openStack.length > 0) {
      return openStack[openStack.length - 1].modal;
    }
    return document.querySelector('.wk-modal--open');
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
    if (!document.body) {
      return;
    }
    var hasOpenModal = !!document.querySelector('.wk-modal--open');
    var hasOpenSidebar = !!document.querySelector('.wk-sidebar--open');
    if (hasOpenModal || hasOpenSidebar) {
      document.body.classList.add('wk-body-locked');
    } else {
      document.body.classList.remove('wk-body-locked');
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
    if (!modal.classList.contains('wk-modal--open')) {
      openStack.push({
        modal: modal,
        previousFocus: previousFocus
      });
      modal.classList.add('wk-modal--open');
    }

    modal.setAttribute('aria-hidden', 'false');
    syncBodyLock();
    focusModalDialog(modal);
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

    if (entry && entry.previousFocus && typeof entry.previousFocus.focus === 'function') {
      if (document.documentElement.contains(entry.previousFocus)) {
        entry.previousFocus.focus();
      }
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

  Wakuframe.initModals = function () {
    if (typeof document === 'undefined') {
      return;
    }

    var modals = document.querySelectorAll('.wk-modal');
    for (var i = 0; i < modals.length; i++) {
      (function (modal) {
        if (!modal.hasAttribute('aria-hidden')) {
          modal.setAttribute('aria-hidden', modal.classList.contains('wk-modal--open') ? 'false' : 'true');
        }
        if (modal.getAttribute('data-wk-modal-bound') === 'true') {
          return;
        }
        modal.setAttribute('data-wk-modal-bound', 'true');

        modal.addEventListener('click', function (event) {
          if (event.target === modal) {
            closeModal(modal);
          }
        });
      })(modals[i]);
    }

    var openTriggers = document.querySelectorAll('[data-wk-modal-open]');
    for (var j = 0; j < openTriggers.length; j++) {
      (function (trigger) {
        if (trigger.getAttribute('data-wk-modal-bound') === 'true') {
          return;
        }
        trigger.setAttribute('data-wk-modal-bound', 'true');
        trigger.addEventListener('click', function (event) {
          event.preventDefault();
          var targetId = trigger.getAttribute('data-wk-modal-open');
          openModal(targetId);
        });
      })(openTriggers[j]);
    }

    var closeTriggers = document.querySelectorAll('[data-wk-modal-close]');
    for (var k = 0; k < closeTriggers.length; k++) {
      (function (trigger) {
        if (trigger.getAttribute('data-wk-modal-bound') === 'true') {
          return;
        }
        trigger.setAttribute('data-wk-modal-bound', 'true');
        trigger.addEventListener('click', function (event) {
          event.preventDefault();
          var parentModal = typeof trigger.closest === 'function' ? trigger.closest('.wk-modal') : null;
          closeModal(parentModal);
        });
      })(closeTriggers[k]);
    }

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
})(window);
