export default defineNuxtConfig({
  css: [
    'wakuframe/css',
    'wakuframe/themes/mint.css',
  ],
  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
        'data-wk-theme': 'mint',
      },
    },
  },
});
