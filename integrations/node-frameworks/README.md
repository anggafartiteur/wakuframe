# Wakuframe — Node & JS Framework Starters

Minimal starters and router re-initialization guides for popular Node and JavaScript meta-frameworks.

## Included Starters

| Framework | Folder | Re-Init Hook |
| --- | --- | --- |
| Vite | [`vite/`](vite/README.md) | `Wakuframe.init()` on mount / HMR |
| Next.js (App Router) | [`nextjs/`](nextjs/README.md) | `useEffect` + `usePathname()` |
| Nuxt 3 | [`nuxt/`](nuxt/README.md) | `nuxtApp.hook('page:finish', ...)` |
| SvelteKit | [`sveltekit/`](sveltekit/README.md) | `afterNavigate(...)` |
| Astro | [`astro/`](astro/README.md) | `astro:page-load` & `astro:before-swap` |
| Express + EJS | [`express-ejs/`](express-ejs/README.md) | Static `/vendor/wakuframe` mount (server-rendered) |

## Why Client-Router Re-Initialization Matters

Wakuframe binds interactive behaviors (sidebar toggles, dropdowns, modals, tabs, toast triggers, SVG icon sprite injection) to DOM nodes via `Wakuframe.init(root)`.

In client-side routed apps:

1. **On navigation**: call `Wakuframe.init()` after the new route DOM renders so newly mounted widgets bind cleanly (existing bound nodes are tracked safely).
2. **Before teardown / swap**: call `Wakuframe.destroy()` (or `Wakuframe.destroy(container)`) to close open modals/sidebars/dropdowns and release body scroll locks.
3. **SSR frameworks (Next.js, Nuxt, SvelteKit, Astro)**: import `wakuframe/css` in your root layout/config and import the JS API only in client code (`'use client'`, `.client.ts`, `onMount`/`afterNavigate`, or Astro `<script>`).
