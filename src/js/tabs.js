(function (root) {
  'use strict';

  var Wakuframe = root.Wakuframe = root.Wakuframe || {};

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
    if (!panelId) {
      return null;
    }
    return document.getElementById(panelId) || container.querySelector('#' + panelId);
  }

  function activateTab(container, tabs, targetTab, shouldFocus) {
    if (!targetTab || !isTabEnabled(targetTab)) {
      return;
    }

    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var isSelected = tab === targetTab;
      var panel = resolvePanel(container, tab);

      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected) {
        tab.classList.add('wk-tab--active');
      } else {
        tab.classList.remove('wk-tab--active');
      }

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
      activateTab(container, tabs, initialTab, false);
    }

    if (container.getAttribute('data-wk-tabs-bound') === 'true') {
      return;
    }
    container.setAttribute('data-wk-tabs-bound', 'true');

    for (var k = 0; k < tabs.length; k++) {
      (function (tab) {
        tab.addEventListener('click', function () {
          activateTab(container, getOwnedTabs(container), tab, false);
        });

        tab.addEventListener('keydown', function (event) {
          var currentTabs = getOwnedTabs(container);
          var index = currentTabs.indexOf(tab);
          if (index < 0) {
            return;
          }

          var nextTab = null;
          if (event.key === 'ArrowRight') {
            nextTab = findNextEnabledTab(currentTabs, index, 1);
          } else if (event.key === 'ArrowLeft') {
            nextTab = findNextEnabledTab(currentTabs, index, -1);
          } else if (event.key === 'Home') {
            nextTab = findNextEnabledTab(currentTabs, currentTabs.length - 1, 1);
          } else if (event.key === 'End') {
            nextTab = findNextEnabledTab(currentTabs, 0, -1);
          }

          if (nextTab) {
            event.preventDefault();
            activateTab(container, currentTabs, nextTab, true);
          }
        });
      })(tabs[k]);
    }
  }

  Wakuframe.initTabs = function () {
    if (typeof document === 'undefined') {
      return;
    }

    var containers = document.querySelectorAll('[data-wk-tabs]');
    for (var i = 0; i < containers.length; i++) {
      bindTabsContainer(containers[i]);
    }
  };
})(window);
