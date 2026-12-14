import Wakuframe from 'wakuframe';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('app:mounted', () => {
    Wakuframe.init();
  });

  nuxtApp.hook('page:start', () => {
    Wakuframe.destroy();
  });

  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(() => {
      Wakuframe.init();
    });
  });
});
