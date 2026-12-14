(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var STORAGE_KEY = 'wk-sidebar-collapsed';
  var DESKTOP_BREAKPOINT = 960;
  var globalListenersBound = false;
  var lastToggleButton = null;

  function readCollapsedPreference() {
    try {
      return root.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  function writeCollapsedPreference(collapsed) {
    try {
      root.localStorage.setItem(STORAGE_KEY, collapsed ? 'true' : 'false');
    } catch (e) {
      // Ignore storage failures under restricted file:// or private browsing contexts.
    }
  }

  function setExpandedAttrs(elements, isExpanded) {
    var value = isExpanded ? 'true' : 'false';
    for (var i = 0; i < elements.length; i++) {
      elements[i].setAttribute('aria-expanded', value);
    }
  }

  function focusFirstDrawerElement(sidebar) {
    if (!sidebar) {
      return;
    }
    var closeBtn = sidebar.querySelector('[data-wk-sidebar-close]');
    if (closeBtn && typeof closeBtn.focus === 'function') {
      closeBtn.focus();
      return;
    }
    var firstFocusable = sidebar.querySelector('a[href], button:not([disabled])');
    if (firstFocusable && typeof firstFocusable.focus === 'function') {
      firstFocusable.focus();
    }
  }

  function closeOpenDrawer(restoreFocus) {
    var activeSidebar = document.querySelector('.wk-sidebar--open');
    if (!activeSidebar) {
      return;
    }
    var activeBackdrop = document.querySelector('.wk-sidebar-backdrop');
    var activeToggles = document.querySelectorAll('[data-wk-sidebar-toggle]');
    activeSidebar.classList.remove('wk-sidebar--open');
    if (activeBackdrop) {
      activeBackdrop.classList.remove('wk-sidebar-backdrop--open');
    }
    if (document.body) {
      document.body.classList.remove('wk-body-locked');
    }
    setExpandedAttrs(activeToggles, false);

    if (restoreFocus) {
      var returnFocusTarget = lastToggleButton || document.querySelector('[data-wk-sidebar-toggle]');
      if (returnFocusTarget && typeof returnFocusTarget.focus === 'function') {
        returnFocusTarget.focus();
      }
    }
  }

  Wakuframe.initSidebar = function () {
    if (typeof document === 'undefined') {
      return;
    }

    var shell = document.querySelector('.wk-shell');
    var sidebar = document.querySelector('.wk-sidebar');
    var backdrop = document.querySelector('.wk-sidebar-backdrop');
    var collapseButtons = document.querySelectorAll('[data-wk-sidebar-collapse]');
    var toggleButtons = document.querySelectorAll('[data-wk-sidebar-toggle]');
    var closeButtons = document.querySelectorAll('[data-wk-sidebar-close]');

    function syncCollapseState(collapsed) {
      if (shell) {
        if (collapsed) {
          shell.classList.add('wk-shell--collapsed');
        } else {
          shell.classList.remove('wk-shell--collapsed');
        }
      }
      setExpandedAttrs(collapseButtons, !collapsed);
    }

    function openDrawer(triggerEl) {
      if (!sidebar) {
        return;
      }
      lastToggleButton = triggerEl || document.querySelector('[data-wk-sidebar-toggle]');
      sidebar.classList.add('wk-sidebar--open');
      if (backdrop) {
        backdrop.classList.add('wk-sidebar-backdrop--open');
      }
      if (document.body) {
        document.body.classList.add('wk-body-locked');
      }
      setExpandedAttrs(toggleButtons, true);
      focusFirstDrawerElement(sidebar);
    }

    if (shell) {
      syncCollapseState(readCollapsedPreference());
    }

    for (var i = 0; i < collapseButtons.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-wk-sidebar-bound') === 'true') {
          return;
        }
        btn.setAttribute('data-wk-sidebar-bound', 'true');
        btn.addEventListener('click', function () {
          if (!shell) {
            return;
          }
          var nextCollapsed = !shell.classList.contains('wk-shell--collapsed');
          syncCollapseState(nextCollapsed);
          writeCollapsedPreference(nextCollapsed);
        });
      })(collapseButtons[i]);
    }

    for (var j = 0; j < toggleButtons.length; j++) {
      (function (btn) {
        if (btn.getAttribute('data-wk-sidebar-bound') === 'true') {
          return;
        }
        btn.setAttribute('data-wk-sidebar-bound', 'true');
        btn.addEventListener('click', function () {
          if (sidebar && sidebar.classList.contains('wk-sidebar--open')) {
            closeOpenDrawer(true);
          } else {
            openDrawer(btn);
          }
        });
      })(toggleButtons[j]);
    }

    for (var k = 0; k < closeButtons.length; k++) {
      (function (btn) {
        if (btn.getAttribute('data-wk-sidebar-bound') === 'true') {
          return;
        }
        btn.setAttribute('data-wk-sidebar-bound', 'true');
        btn.addEventListener('click', function () {
          closeOpenDrawer(true);
        });
      })(closeButtons[k]);
    }

    if (backdrop && backdrop.getAttribute('data-wk-sidebar-bound') !== 'true') {
      backdrop.setAttribute('data-wk-sidebar-bound', 'true');
      backdrop.addEventListener('click', function () {
        closeOpenDrawer(true);
      });
    }

    if (!globalListenersBound) {
      globalListenersBound = true;

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' || event.key === 'Esc') {
          closeOpenDrawer(true);
        }
      });

      root.addEventListener('resize', function () {
        if (root.innerWidth >= DESKTOP_BREAKPOINT) {
          closeOpenDrawer(false);
        }
      });
    }
  };
})(window);
