# Wakuframe + Nuxt 3

## Setup

```bash
npm install wakuframe
```

1. Add `wakuframe/css` (and an optional theme like `wakuframe/themes/mint.css`) plus `htmlAttrs: { 'data-wk-theme': 'mint' }` in `nuxt.config.ts`.
2. Add `plugins/wakuframe.client.ts` so Nuxt only loads `wakuframe` in the browser and re-initializes components on every `page:finish` navigation hook.
