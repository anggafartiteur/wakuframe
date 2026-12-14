<script>
  import 'wakuframe/css';
  import 'wakuframe/themes/mint.css';
  import { onDestroy, onMount, tick } from 'svelte';
  import { afterNavigate, beforeNavigate } from '$app/navigation';

  let wk;

  onMount(async () => {
    const mod = await import('wakuframe');
    wk = mod.default;
    wk.init();
  });

  beforeNavigate(() => {
    wk?.destroy();
  });

  afterNavigate(async () => {
    await tick();
    wk?.init();
  });

  onDestroy(() => {
    wk?.destroy();
  });
</script>

<div class="wk-shell">
  <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
    <div class="wk-sidebar-brand">
      <a href="/" class="wk-brand-link">
        <span class="wk-brand-mark" data-wk-brand-short>WK</span>
        <span class="wk-brand-text">
          <strong class="wk-brand-name" data-wk-brand>Wakuframe</strong>
          <span class="wk-brand-version">v<span data-wk-version>0.2.0</span></span>
        </span>
      </a>
      <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x" /></svg>
      </button>
    </div>

    <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
      <div class="wk-nav-group">
        <span class="wk-nav-label">Workspace</span>
        <ul class="wk-nav-list">
          <li>
            <a href="/" class="wk-nav-link wk-nav-link--active" aria-current="page">
              <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-dashboard" /></svg>
              <span class="wk-nav-text">Dashboard</span>
            </a>
          </li>
        </ul>
      </div>
    </nav>
  </aside>

  <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

  <div class="wk-main">
    <header class="wk-topbar">
      <div class="wk-topbar-left">
        <button
          type="button"
          class="wk-topbar-menu-btn"
          data-wk-sidebar-toggle
          aria-controls="wk-sidebar"
          aria-expanded="false"
          aria-label="Open navigation"
        >
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-menu" /></svg>
        </button>
        <button
          type="button"
          class="wk-topbar-collapse-btn"
          data-wk-sidebar-collapse
          aria-controls="wk-sidebar"
          aria-expanded="true"
          aria-label="Toggle sidebar"
        >
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-left" /></svg>
        </button>
      </div>
    </header>

    <main class="wk-content">
      <slot />
    </main>

    <footer class="wk-footer">
      <div class="wk-footer-inner">
        <p class="wk-mb-0">&copy; <span data-wk-year>2026</span> <strong data-wk-brand>Wakuframe</strong></p>
        <p class="wk-font-mono wk-text-xs wk-mb-0">v<span data-wk-version>0.2.0</span></p>
      </div>
    </footer>
  </div>
</div>
