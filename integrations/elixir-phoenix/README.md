# Wakuframe for Elixir & Phoenix (Static Assets + LiveView Hook)

Integration starter for **Wakuframe v0.2.0** with Phoenix 1.7+ verified routes, HEEx layouts, and Phoenix LiveView `WakuframeHook`.

> **Environment Note:** An Elixir / Phoenix (`mix phx.server`) runtime smoke test was **not** executed in this build environment. Verify `mix compile`, asset bundling (`esbuild`), and LiveView patching in your target Phoenix application.

---

## 1. Copy Static Assets into Phoenix

Copy `dist/` into `priv/static/assets/wakuframe/` (or `assets/vendor/wakuframe/` if bundling via `esbuild`):

```sh
# From repository root (bash/zsh)
mkdir -p priv/static/assets/wakuframe
cp -r dist/* priv/static/assets/wakuframe/
```

Ensure `Plug.Static` in `lib/app_web/endpoint.ex` serves `"assets"` (default in Phoenix 1.7+).

---

## 2. Register `WakuframeHook` in `assets/js/app.js`

Copy [`assets/js/wakuframe_hook.js`](assets/js/wakuframe_hook.js) into your Phoenix project's `assets/js/` directory and wire it into `LiveSocket`:

```js
import { Socket } from "phoenix";
import { LiveSocket } from "phoenix_live_view";
import WakuframeHook, { attachWakuframeLiveViewEvents } from "./wakuframe_hook";

const csrfToken = document
  .querySelector("meta[name='csrf-token']")
  ?.getAttribute("content");

const liveSocket = new LiveSocket("/live", Socket, {
  params: { _csrf_token: csrfToken },
  hooks: {
    WakuframeHook
  }
});

attachWakuframeLiveViewEvents();
liveSocket.connect();
```

If you are bundling Wakuframe via `esbuild` instead of loading `/assets/wakuframe/wakuframe.min.js`, copy `dist/wakuframe.esm.js` into `assets/vendor/wakuframe.esm.js` and import it inside `wakuframe_hook.js` (or `app.js`).

---

## 3. Use `wakuframe.html.heex` Layout

Copy [`lib/app_web/components/layouts/wakuframe.html.heex`](lib/app_web/components/layouts/wakuframe.html.heex) into your Phoenix web components directory and assign it as your app layout (or via `put_layout(html: {AppWeb.Layouts, :wakuframe})`).

- `phx-hook="WakuframeHook"` on `<main class="wk-content" id="wk-main-content" phx-hook="WakuframeHook">` automatically calls `Wakuframe.init(this.el)` on `mounted()` and `updated()`, and `Wakuframe.destroy(this.el)` on `beforeUpdate()` and `destroyed()`.
- `phx:page-loading-stop` re-initializes the document shell after `live_navigate` / `live_redirect` transitions.
