(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};
  var globalListenersBound = false;

  function getParts(dropdown) {
    var toggle = dropdown.querySelector('[data-wk-dropdown-toggle]');
    var menu = dropdown.querySelector('[data-wk-dropdown-menu]');
    return {
      toggle: toggle,
      menu: menu
    };
  }

  function getMenuItems(menu) {
    if (!menu) {
      return [];
    }
    var all = menu.querySelectorAll('.wk-dropdown-item');
    var items = [];
    for (var i = 0; i < all.length; i++) {
      var item = all[i];
      if (!item.disabled && item.getAttribute('aria-disabled') !== 'true') {
        items.push(item);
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
    if (parts.toggle) {
      parts.toggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus && typeof parts.toggle.focus === 'function') {
        parts.toggle.focus();
      }
    }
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
    closeAllDropdowns(dropdown, false);
    var parts = getParts(dropdown);
    dropdown.classList.add('wk-dropdown--open');
    if (parts.toggle) {
      parts.toggle.setAttribute('aria-expanded', 'true');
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

    toggle.addEventListener('click', function (event) {
      event.preventDefault();
      if (isDropdownOpen(dropdown)) {
        closeDropdown(dropdown, false);
      } else {
        openDropdown(dropdown);
      }
    });

    toggle.addEventListener('keydown', function (event) {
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

    menu.addEventListener('keydown', function (event) {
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

    menu.addEventListener('click', function (event) {
      var target = event.target;
      var item = target && typeof target.closest === 'function' ? target.closest('.wk-dropdown-item') : null;
      if (item && !item.disabled && item.getAttribute('aria-disabled') !== 'true') {
        if (!item.hasAttribute('data-wk-dropdown-keep-open')) {
          closeDropdown(dropdown, false);
        }
      }
    });
  }

  Wakuframe.initDropdowns = function () {
    if (typeof document === 'undefined') {
      return;
    }

    var dropdowns = document.querySelectorAll('[data-wk-dropdown]');
    for (var i = 0; i < dropdowns.length; i++) {
      bindDropdown(dropdowns[i]);
    }

    if (!globalListenersBound) {
      globalListenersBound = true;

      document.addEventListener('click', function (event) {
        var target = event.target;
        var insideDropdown = target && typeof target.closest === 'function'
          ? target.closest('[data-wk-dropdown]')
          : null;
        closeAllDropdowns(insideDropdown, false);
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' || event.key === 'Esc') {
          closeAllDropdowns(null, true);
        }
      });
    }
  };
})(window);
