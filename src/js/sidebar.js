(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var STORAGE_KEY = 'wk-sidebar-collapsed';
  var DESKTOP_BREAKPOINT = 960;
  var globalListenersBound = false;
  var lastToggleButton = null;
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

  function listen(bag, target, type, fn) {
    target.addEventListener(type, fn);
    bag.push([target, type, fn]);
  }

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
    var target = sidebar.querySelector('[data-wk-sidebar-close]') || sidebar.querySelector('a[href], button:not([disabled])');
    if (target && typeof target.focus === 'function') {
      target.focus();
    }
  }

  function closeOpenDrawer(restoreFocus) {
    var activeSidebar = document.querySelector('.wk-sidebar--open');
    if (!activeSidebar) {
      return;
    }
    var activeBackdrop = document.querySelector('.wk-sidebar-backdrop');
    activeSidebar.classList.remove('wk-sidebar--open');
    if (activeBackdrop) {
      activeBackdrop.classList.remove('wk-sidebar-backdrop--open');
    }
    if (document.body) {
      document.body.classList.remove('wk-body-locked');
    }
    setExpandedAttrs(document.querySelectorAll('[data-wk-sidebar-toggle]'), false);
    emit(activeSidebar, 'wk:sidebar:close', { sidebar: activeSidebar });

    if (restoreFocus) {
      var returnFocusTarget = lastToggleButton || document.querySelector('[data-wk-sidebar-toggle]');
      if (returnFocusTarget && typeof returnFocusTarget.focus === 'function') {
        returnFocusTarget.focus();
      }
    }
  }

  Wakuframe.initSidebar = function (container) {
    if (typeof document === 'undefined') {
      return;
    }

    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var shellList = findAll(scope, '.wk-shell');
    var shell = shellList[0] || document.querySelector('.wk-shell');
    var sidebar = findAll(scope, '.wk-sidebar')[0] || document.querySelector('.wk-sidebar');
    var backdrop = findAll(scope, '.wk-sidebar-backdrop')[0] || document.querySelector('.wk-sidebar-backdrop');

    function syncCollapseState(collapsed) {
      if (shell) {
        shell.classList[collapsed ? 'add' : 'remove']('wk-shell--collapsed');
      }
      setExpandedAttrs(document.querySelectorAll('[data-wk-sidebar-collapse]'), !collapsed);
    }

    function openDrawer(triggerEl) {
      var activeSidebar = document.querySelector('.wk-sidebar') || sidebar;
      if (!activeSidebar) {
        return;
      }
      var activeBackdrop = document.querySelector('.wk-sidebar-backdrop') || backdrop;
      lastToggleButton = triggerEl || document.querySelector('[data-wk-sidebar-toggle]');
      activeSidebar.classList.add('wk-sidebar--open');
      if (activeBackdrop) {
        activeBackdrop.classList.add('wk-sidebar-backdrop--open');
      }
      if (document.body) {
        document.body.classList.add('wk-body-locked');
      }
      setExpandedAttrs(document.querySelectorAll('[data-wk-sidebar-toggle]'), true);
      emit(activeSidebar, 'wk:sidebar:open', { sidebar: activeSidebar, trigger: lastToggleButton });
      focusFirstDrawerElement(activeSidebar);
    }

    if (shellList.length > 0) {
      syncCollapseState(readCollapsedPreference());
    }

    function bindAttr(selector, attr, handler) {
      var list = findAll(scope, selector);
      for (var i = 0; i < list.length; i++) {
        (function (el) {
          if (el.getAttribute(attr) === 'true') {
            return;
          }
          el.setAttribute(attr, 'true');
          var bag = [];
          listen(bag, el, 'click', function (event) {
            handler(el, event);
          });
          boundEntries.push([el, bag, attr]);
        })(list[i]);
      }
    }

    bindAttr('[data-wk-sidebar-collapse]', 'data-wk-sidebar-bound', function () {
      var targetShell = document.querySelector('.wk-shell') || shell;
      if (!targetShell) {
        return;
      }
      var nextCollapsed = !targetShell.classList.contains('wk-shell--collapsed');
      syncCollapseState(nextCollapsed);
      writeCollapsedPreference(nextCollapsed);
    });

    bindAttr('[data-wk-sidebar-toggle]', 'data-wk-sidebar-bound', function (btn) {
      var activeSidebar = document.querySelector('.wk-sidebar') || sidebar;
      if (activeSidebar && activeSidebar.classList.contains('wk-sidebar--open')) {
        closeOpenDrawer(true);
      } else {
        openDrawer(btn);
      }
    });

    bindAttr('[data-wk-sidebar-close]', 'data-wk-sidebar-bound', function () {
      closeOpenDrawer(true);
    });

    bindAttr('.wk-sidebar-backdrop', 'data-wk-sidebar-bound', function () {
      closeOpenDrawer(true);
    });

    bindAttr('.wk-sidebar', 'data-wk-sidebar-nav-bound', function (el, event) {
      var target = event.target;
      var navLink = target && typeof target.closest === 'function' ? target.closest('.wk-nav-link') : null;
      if (navLink && el.classList.contains('wk-sidebar--open')) {
        closeOpenDrawer(true);
      }
    });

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

  Wakuframe.destroySidebar = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    if (findAll(scope, '.wk-sidebar--open').length > 0) {
      closeOpenDrawer(false);
    }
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
