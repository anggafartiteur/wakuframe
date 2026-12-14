# Wakuframe + Vite

## Setup

```bash
npm install wakuframe
```

Import the stylesheet, optional theme override, and JS entry in `src/main.js` (see [`main.js`](main.js)).

## Notes

- To switch themes, import `wakuframe/themes/mint.css` or `wakuframe/themes/dark.css` **after** `wakuframe/css` and set `data-wk-theme="mint"` (or `"dark"`) on `<html>`.
- If you mount HTML dynamically or use Vite HMR with custom views, call `Wakuframe.init(rootEl)` after updating the DOM and `Wakuframe.destroy(rootEl)` before removing the subtree.
