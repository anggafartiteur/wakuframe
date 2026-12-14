import 'wakuframe/css';
import 'wakuframe/themes/mint.css';
import Wakuframe from 'wakuframe';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Wakuframe.init());
} else {
  Wakuframe.init();
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    Wakuframe.destroy();
  });
}
