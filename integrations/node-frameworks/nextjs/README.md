# Wakuframe + Next.js (App Router)

## Setup

```bash
npm install wakuframe
```

1. Import `wakuframe/css` (and an optional theme) in `app/layout.tsx`.
2. Render `<WakuframeInit />` from `components/WakuframeInit.tsx` inside `<body>`. It dynamically imports `wakuframe` on the client and re-runs `Wakuframe.init()` whenever `usePathname()` changes.

## Notes

- Keep `data-wk-theme="mint"` (or `"default"` / `"dark"`) on `<html lang="en" data-wk-theme="mint">`.
- `WakuframeInit` calls `Wakuframe.destroy()` in its `useEffect` cleanup so open modals, dropdowns, and sidebar body-scroll locks reset cleanly across route transitions.
