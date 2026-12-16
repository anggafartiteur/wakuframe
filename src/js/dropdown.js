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
