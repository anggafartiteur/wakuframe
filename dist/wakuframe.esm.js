/* Wakuframe ESM Wrapper — executes and re-exports the browser IIFE API */
const _wkRoot = typeof window !== 'undefined' ? window : globalThis;

(function (window) {
/* === src/js/config.js === */
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

  Wakuframe.config = {
  "brandName": "Wakuframe",
  "brandShort": "WK",
  "tagline": "Neo-Brutalist Admin UI Kit",
  "version": "0.6.3",
  "releaseDate": "2026-12-21",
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

/* === src/js/sidebar.js === */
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

/* === src/js/dropdown.js === */
(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var globalListenersBound = false;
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

  function getParts(dropdown) {
    return {
      toggle: dropdown.querySelector('[data-wk-dropdown-toggle]'),
      menu: dropdown.querySelector('[data-wk-dropdown-menu]')
    };
  }

  function getMenuItems(menu) {
    if (!menu) {
      return [];
    }
    var all = menu.querySelectorAll('.wk-dropdown-item');
    var items = [];
    for (var i = 0; i < all.length; i++) {
      if (!all[i].disabled && all[i].getAttribute('aria-disabled') !== 'true') {
        items.push(all[i]);
      }
    }
    return items;
  }

  function isDropdownOpen(dropdown) {
    return !!dropdown && dropdown.classList.contains('wk-dropdown--open');
  }

  function closeDropdown(dropdown, restoreFocus) {
    if (!isDropdownOpen(dropdown)) {
      return;
    }
    var parts = getParts(dropdown);
    dropdown.classList.remove('wk-dropdown--open');
    if (parts.menu) {
      parts.menu.classList.remove('wk-dropdown-menu--flipped');
    }
    if (parts.toggle) {
      parts.toggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus && typeof parts.toggle.focus === 'function') {
        parts.toggle.focus();
      }
    }
    emit(dropdown, 'wk:dropdown:close', { dropdown: dropdown });
  }

  function closeAllDropdowns(exceptDropdown, restoreFocus) {
    var openMenus = document.querySelectorAll('[data-wk-dropdown].wk-dropdown--open');
    for (var i = 0; i < openMenus.length; i++) {
      if (openMenus[i] !== exceptDropdown) {
        closeDropdown(openMenus[i], restoreFocus);
      }
    }
  }

  function openDropdown(dropdown) {
    if (!dropdown) {
      return;
    }
    var wasOpen = isDropdownOpen(dropdown);
    closeAllDropdowns(dropdown, false);
    var parts = getParts(dropdown);
    dropdown.classList.add('wk-dropdown--open');
    if (parts.menu) {
      parts.menu.classList.remove('wk-dropdown-menu--flipped');
      if (typeof parts.menu.getBoundingClientRect === 'function' && typeof root.innerWidth === 'number') {
        var r = parts.menu.getBoundingClientRect();
        if (r.left < 4 || r.right > root.innerWidth - 4) {
          parts.menu.classList.add('wk-dropdown-menu--flipped');
        }
      }
    }
    if (parts.toggle) {
      parts.toggle.setAttribute('aria-expanded', 'true');
    }
    if (!wasOpen) {
      emit(dropdown, 'wk:dropdown:open', { dropdown: dropdown });
    }
  }

  function focusItemAt(items, index) {
    if (!items.length) {
      return;
    }
    var safeIndex = ((index % items.length) + items.length) % items.length;
    if (typeof items[safeIndex].focus === 'function') {
      items[safeIndex].focus();
    }
  }

  function bindDropdown(dropdown) {
    var parts = getParts(dropdown);
    var toggle = parts.toggle;
    var menu = parts.menu;
    if (!toggle || !menu) {
      return;
    }

    if (!toggle.hasAttribute('aria-haspopup')) {
      toggle.setAttribute('aria-haspopup', 'menu');
    }
    if (!toggle.hasAttribute('aria-expanded')) {
      toggle.setAttribute('aria-expanded', isDropdownOpen(dropdown) ? 'true' : 'false');
    }
    if (!menu.hasAttribute('role')) {
      menu.setAttribute('role', 'menu');
    }

    var allItems = menu.querySelectorAll('.wk-dropdown-item');
    for (var i = 0; i < allItems.length; i++) {
      if (!allItems[i].hasAttribute('role')) {
        allItems[i].setAttribute('role', 'menuitem');
      }
    }

    if (dropdown.getAttribute('data-wk-dropdown-bound') === 'true') {
      return;
    }
    dropdown.setAttribute('data-wk-dropdown-bound', 'true');
    var bag = [];

    listen(bag, toggle, 'click', function (event) {
      event.preventDefault();
      if (isDropdownOpen(dropdown)) {
        closeDropdown(dropdown, false);
      } else {
        openDropdown(dropdown);
      }
    });

    listen(bag, toggle, 'keydown', function (event) {
      var items = getMenuItems(menu);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openDropdown(dropdown);
        focusItemAt(items, 0);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openDropdown(dropdown);
        focusItemAt(items, items.length - 1);
      } else if (event.key === 'Escape' || event.key === 'Esc') {
        if (isDropdownOpen(dropdown)) {
          event.preventDefault();
          closeDropdown(dropdown, true);
        }
      } else if (event.key === 'Tab') {
        closeDropdown(dropdown, false);
      }
    });

    listen(bag, menu, 'keydown', function (event) {
      var items = getMenuItems(menu);
      if (!items.length) {
        return;
      }
      var currentIndex = items.indexOf(document.activeElement);

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusItemAt(items, currentIndex < 0 ? 0 : currentIndex + 1);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        focusItemAt(items, currentIndex < 0 ? items.length - 1 : currentIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        focusItemAt(items, 0);
      } else if (event.key === 'End') {
        event.preventDefault();
        focusItemAt(items, items.length - 1);
      } else if (event.key === 'Escape' || event.key === 'Esc') {
        event.preventDefault();
        closeDropdown(dropdown, true);
      } else if (event.key === 'Tab') {
        closeDropdown(dropdown, false);
      }
    });

    listen(bag, menu, 'click', function (event) {
      var target = event.target;
      var item = target && typeof target.closest === 'function' ? target.closest('.wk-dropdown-item') : null;
      if (item && !item.disabled && item.getAttribute('aria-disabled') !== 'true' && !item.hasAttribute('data-wk-dropdown-keep-open')) {
        closeDropdown(dropdown, false);
      }
    });

    boundEntries.push([dropdown, bag]);
  }

  Wakuframe.initDropdowns = function (container) {
    if (typeof document === 'undefined') {
      return;
    }

    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var dropdowns = findAll(scope, '[data-wk-dropdown]');
    for (var i = 0; i < dropdowns.length; i++) {
      bindDropdown(dropdowns[i]);
    }

    if (!globalListenersBound) {
      globalListenersBound = true;
      document.addEventListener('click', function (event) {
        var target = event.target;
        var insideDropdown = target && typeof target.closest === 'function' ? target.closest('[data-wk-dropdown]') : null;
        closeAllDropdowns(insideDropdown, false);
      });
      document.addEventListener('touchstart', function (event) {
        var target = event.target;
        var insideDropdown = target && typeof target.closest === 'function' ? target.closest('[data-wk-dropdown]') : null;
        if (!insideDropdown) {
          closeAllDropdowns(null, false);
        }
      }, { passive: true });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' || event.key === 'Esc') {
          closeAllDropdowns(null, true);
        }
      });
    }
  };

  Wakuframe.destroyDropdowns = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    for (var i = boundEntries.length - 1; i >= 0; i--) {
      var e = boundEntries[i];
      if (scope === document || e[0] === scope || (scope.contains && scope.contains(e[0]))) {
        closeDropdown(e[0], false);
        for (var j = 0; j < e[1].length; j++) {
          if (typeof e[1][j][0].removeEventListener === 'function') {
            e[1][j][0].removeEventListener(e[1][j][1], e[1][j][2]);
          }
        }
        e[0].removeAttribute('data-wk-dropdown-bound');
        boundEntries.splice(i, 1);
      }
    }
  };
})(window);

/* === src/js/modal.js === */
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

/* === src/js/tabs.js === */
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

  function listen(bag, target, type, fn) {
    target.addEventListener(type, fn);
    bag.push([target, type, fn]);
  }

  function getOwnedTabs(container) {
    var allTabs = container.querySelectorAll('[role="tab"]');
    var owned = [];
    for (var i = 0; i < allTabs.length; i++) {
      var tab = allTabs[i];
      var parentTabs = typeof tab.closest === 'function' ? tab.closest('[data-wk-tabs]') : container;
      if (parentTabs === container) {
        owned.push(tab);
      }
    }
    return owned;
  }

  function isTabEnabled(tab) {
    return !tab.disabled && tab.getAttribute('aria-disabled') !== 'true';
  }

  function resolvePanel(container, tab) {
    var panelId = tab.getAttribute('aria-controls');
    return panelId ? (document.getElementById(panelId) || container.querySelector('#' + panelId)) : null;
  }

  function activateTab(container, tabs, targetTab, shouldFocus, shouldEmit) {
    if (!targetTab || !isTabEnabled(targetTab)) {
      return;
    }

    var activePanel = null;
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var isSelected = tab === targetTab;
      var panel = resolvePanel(container, tab);
      if (isSelected) {
        activePanel = panel;
      }
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      tab.classList[isSelected ? 'add' : 'remove']('wk-tab--active');

      if (panel) {
        if (isSelected) {
          panel.removeAttribute('hidden');
          panel.hidden = false;
        } else {
          panel.setAttribute('hidden', '');
          panel.hidden = true;
        }
      }
    }

    if (shouldFocus && typeof targetTab.focus === 'function') {
      targetTab.focus();
    }
    if (shouldEmit) {
      emit(targetTab, 'wk:tab:change', { tab: targetTab, panel: activePanel, container: container });
    }
  }

  function findNextEnabledTab(tabs, startIndex, step) {
    var total = tabs.length;
    for (var offset = 1; offset <= total; offset++) {
      var idx = (((startIndex + step * offset) % total) + total) % total;
      if (isTabEnabled(tabs[idx])) {
        return tabs[idx];
      }
    }
    return null;
  }

  function bindTabsContainer(container) {
    var tabs = getOwnedTabs(container);
    if (!tabs.length) {
      return;
    }

    var initialTab = null;
    for (var i = 0; i < tabs.length; i++) {
      if (isTabEnabled(tabs[i]) && (tabs[i].getAttribute('aria-selected') === 'true' || tabs[i].classList.contains('wk-tab--active'))) {
        initialTab = tabs[i];
        break;
      }
    }
    if (!initialTab) {
      for (var j = 0; j < tabs.length; j++) {
        if (isTabEnabled(tabs[j])) {
          initialTab = tabs[j];
          break;
        }
      }
    }
    if (initialTab) {
      activateTab(container, tabs, initialTab, false, false);
    }

    if (container.getAttribute('data-wk-tabs-bound') === 'true') {
      return;
    }
    container.setAttribute('data-wk-tabs-bound', 'true');
    var bag = [];

    for (var k = 0; k < tabs.length; k++) {
      (function (tab) {
        listen(bag, tab, 'click', function () {
          activateTab(container, getOwnedTabs(container), tab, false, true);
        });

        listen(bag, tab, 'keydown', function (event) {
          var currentTabs = getOwnedTabs(container);
          var index = currentTabs.indexOf(tab);
          if (index < 0) {
            return;
          }
          var dirRtl = root.document && root.document.documentElement && (root.document.documentElement.getAttribute('dir') || '').toLowerCase() === 'rtl';
          if (typeof root.getComputedStyle === 'function' && container && container.nodeType === 1) {
            dirRtl = root.getComputedStyle(container).direction === 'rtl' || dirRtl;
          }
          var forwardKey = dirRtl ? 'ArrowLeft' : 'ArrowRight';
          var backwardKey = dirRtl ? 'ArrowRight' : 'ArrowLeft';
          var nextTab = null;
          if (event.key === forwardKey) nextTab = findNextEnabledTab(currentTabs, index, 1);
          else if (event.key === backwardKey) nextTab = findNextEnabledTab(currentTabs, index, -1);
          else if (event.key === 'Home') nextTab = findNextEnabledTab(currentTabs, currentTabs.length - 1, 1);
          else if (event.key === 'End') nextTab = findNextEnabledTab(currentTabs, 0, -1);

          if (nextTab) {
            event.preventDefault();
            activateTab(container, currentTabs, nextTab, true, true);
          }
        });
      })(tabs[k]);
    }

    boundEntries.push([container, bag]);
  }

  Wakuframe.initTabs = function (container) {
    if (typeof document === 'undefined') {
      return;
    }
    var scope = container && typeof container.querySelectorAll === 'function' ? container : document;
    var containers = findAll(scope, '[data-wk-tabs]');
    for (var i = 0; i < containers.length; i++) {
      bindTabsContainer(containers[i]);
    }
  };

  Wakuframe.destroyTabs = function (container) {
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
        e[0].removeAttribute('data-wk-tabs-bound');
        boundEntries.splice(i, 1);
      }
    }
  };
})(window);

/* === src/js/toast.js === */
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
})(_wkRoot);

const Wakuframe = _wkRoot.Wakuframe;

export default Wakuframe;
export const {
  config,
  iconNames,
  applyConfig,
  initIcons,
  initSidebar,
  initDropdowns,
  initModals,
  openModal,
  closeModal,
  initTabs,
  initToasts,
  toast,
  initTooltips,
  register,
  init,
  destroy
} = Wakuframe;
