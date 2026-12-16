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
