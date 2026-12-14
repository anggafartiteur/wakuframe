# Wakuframe + Astro

## Setup

```bash
npm install wakuframe
```

1. Use `src/layouts/WakuframeLayout.astro` as your base layout.
2. It imports `wakuframe/css` and an optional theme in the frontmatter so Astro bundles the CSS cleanly.
3. Its client `<script>` calls `Wakuframe.init()` on initial load and on `astro:page-load`, and calls `Wakuframe.destroy()` on `astro:before-swap` when Astro `<ClientRouter />` (View Transitions) is enabled.
