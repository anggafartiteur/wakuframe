(function () {
  'use strict';

  var MAP = {
    '#colors': '../demo/start/colors/index.html',
    '#typography': '../demo/start/typography/index.html',
    '#icons': '../demo/layout/utilities/index.html',
    '#borders-shadows': '../demo/layout/utilities/index.html',
    '#buttons': '../demo/forms/button/index.html',
    '#forms': '../demo/forms/input/index.html',
    '#cards': '../demo/data-display/card/index.html',
    '#stats': '../demo/data-display/stat-card/index.html',
    '#tables': '../demo/data-display/table/index.html',
    '#badges-avatars': '../demo/data-display/badge/index.html',
    '#navigation-progress': '../demo/navigation/pagination/index.html',
    '#empty-chart': '../demo/data-display/empty-state/index.html',
    '#alerts': '../demo/feedback/alert/index.html',
    '#dropdowns-tabs': '../demo/feedback/dropdown/index.html',
    '#modals-toasts': '../demo/feedback/modal/index.html',
    '#tooltips': '../demo/feedback/tooltip/index.html'
  };

  var target = MAP[window.location.hash];
  if (target) {
    window.location.replace(target);
  }
})();
