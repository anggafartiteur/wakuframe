# Wakuframe + SvelteKit

## Setup

```bash
npm install wakuframe
```

1. Import `wakuframe/css` and an optional theme (`wakuframe/themes/mint.css`) in `src/routes/+layout.svelte`.
2. Dynamically import `wakuframe` inside `onMount` / `afterNavigate` (or guard with `browser` from `$app/environment`) so SSR stays pure and every client navigation re-binds interactive widgets.
3. Set `data-wk-theme="mint"` on `<html>` in `src/app.html` if using the Mint theme.
