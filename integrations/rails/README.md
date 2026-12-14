# Wakuframe for Ruby on Rails

Zero-dependency integration for **Wakuframe v0.2.0** in Ruby on Rails 7+ (Propshaft, Sprockets, Importmap) with Hotwire Turbo lifecycle support.

> **Environment Note:** A Ruby / Rails runtime smoke test was **not** executed in this build environment. Verify asset compilation and Turbo Drive navigation in your target Rails application.

---

## 1. Asset Pipeline Setup

Copy `dist/` from the Wakuframe repository (or install the `wakuframe` npm package via `jsbundling-rails` / `cssbundling-rails`) into your Rails asset paths:

### Option A: Propshaft (Rails 7.1+ / Rails 8 default)

Copy `dist/wakuframe.min.css`, `dist/themes/*.min.css`, and `dist/wakuframe.esm.js` (or `dist/wakuframe.min.js`):

```sh
mkdir -p app/assets/stylesheets/wakuframe/themes
cp dist/wakuframe.min.css app/assets/stylesheets/wakuframe/wakuframe.min.css
cp dist/themes/*.min.css app/assets/stylesheets/wakuframe/themes/
cp dist/wakuframe.esm.js app/javascript/wakuframe.esm.js
```

### Option B: Sprockets

Add the copied `vendor/assets/wakuframe` directory to `config/initializers/assets.rb`:

```ruby
Rails.application.config.assets.paths << Rails.root.join("vendor/assets/wakuframe")
Rails.application.config.assets.precompile += %w[
  wakuframe.min.css
  themes/dark.min.css
  themes/mint.min.css
  wakuframe.min.js
]
```

### Option C: Importmap (`config/importmap.rb`)

Pin the ESM bundle (`dist/wakuframe.esm.js`) and the Turbo bridge [`app/javascript/wakuframe_turbo.js`](app/javascript/wakuframe_turbo.js):

```ruby
pin "wakuframe", to: "wakuframe.esm.js"
pin "wakuframe_turbo", to: "wakuframe_turbo.js"
```

Then import `wakuframe_turbo` in `app/javascript/application.js`:

```js
import "@hotwired/turbo-rails";
import "wakuframe_turbo";
```

---

## 2. Layout & Turbo Lifecycle

Copy [`app/views/layouts/wakuframe.html.erb`](app/views/layouts/wakuframe.html.erb) into your app's `app/views/layouts/` directory and select it in a controller:

```ruby
class Admin::BaseController < ApplicationController
  layout "wakuframe"
end
```

### How `wakuframe_turbo.js` Handles Turbo Navigation

- `turbo:before-cache`: Calls `Wakuframe.destroy(document.body)` before Turbo snapshots the DOM so open modals, dropdowns, tooltips, and `-bound` markers are not cached in an open/stale state.
- `turbo:load`: Calls `Wakuframe.init(document)` on initial load and every Turbo Drive visit.
- `turbo:frame-load`: Calls `Wakuframe.init(event.target)` so newly streamed `<turbo-frame>` fragments bind icons, dropdowns, modals, tabs, and toast triggers idempotently.
- `turbo:before-stream-render`: Wraps `event.detail.render` to call `Wakuframe.init(target)` after Turbo Stream mutations.
