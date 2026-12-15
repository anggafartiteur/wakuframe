/**
 * Shared clean-room HTML templates & client script for stack smoke tests.
 */

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPageDocument({
  title,
  headLinks,
  bodyScripts,
  pageHeading,
  activeNav,
  navLinks,
  mainHtml,
  extraAfterShell = ''
}) {
  const navItemsHtml = navLinks
    .map((item) => {
      const active = item.key === activeNav;
      return `<li>
        <a href="${escapeHtml(item.href)}" class="wk-nav-link${active ? ' wk-nav-link--active' : ''}"${active ? ' aria-current="page"' : ''}>
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-${escapeHtml(item.icon)}"></use></svg>
          <span class="wk-nav-text">${escapeHtml(item.label)}</span>
        </a>
      </li>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en" data-wk-theme="default">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="${escapeHtml(title)}">
  <title>${escapeHtml(title)} — Wakuframe Stack Test</title>
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('wk_stack_theme');
        if (saved === 'dark' || saved === 'default') {
          document.documentElement.setAttribute('data-wk-theme', saved);
        }
      } catch (e) {}
    })();
  </script>
  ${headLinks}
</head>
<body>
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
      <div class="wk-sidebar-brand">
        <a href="${escapeHtml(navLinks[0].href)}" class="wk-brand-link">
          <span class="wk-brand-mark" data-wk-brand-short>WK</span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name" data-wk-brand>Wakuframe</strong>
            <span class="wk-brand-version">v<span data-wk-version>0.4.0</span></span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
        </button>
      </div>
      <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
        <div class="wk-nav-group">
          <span class="wk-nav-label">Stack Test</span>
          <ul class="wk-nav-list">
            ${navItemsHtml}
          </ul>
        </div>
      </nav>
    </aside>

    <div class="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true"></div>

    <div class="wk-main">
      <header class="wk-topbar">
        <div class="wk-topbar-left">
          <button type="button" class="wk-topbar-menu-btn" data-wk-sidebar-toggle aria-controls="wk-sidebar" aria-expanded="false" aria-label="Open navigation">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-menu"></use></svg>
          </button>
          <button type="button" class="wk-topbar-collapse-btn" data-wk-sidebar-collapse aria-controls="wk-sidebar" aria-expanded="true" aria-label="Toggle sidebar">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-left"></use></svg>
          </button>
        </div>
        <div class="wk-topbar-actions">
          <button type="button" id="stack-theme-default" class="wk-btn wk-btn--secondary wk-btn--sm" data-wk-theme-toggle="default">Default</button>
          <button type="button" id="stack-theme-dark" class="wk-btn wk-btn--primary wk-btn--sm" data-wk-theme-toggle="dark">Dark</button>
        </div>
      </header>

      <main class="wk-content">
        <div class="wk-page-header" id="shell-outside">
          <div class="wk-page-header-main">
            <h1 class="wk-page-title">${escapeHtml(pageHeading)}</h1>
            <p class="wk-page-subtitle">Real stack smoke test fixture.</p>
          </div>
        </div>
        ${mainHtml}
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <p class="wk-mb-0">&copy; <span data-wk-year>2026</span> <strong data-wk-brand>Wakuframe</strong></p>
          <p class="wk-font-mono wk-text-xs wk-mb-0">v<span data-wk-version>0.4.0</span></p>
        </div>
      </footer>
    </div>
  </div>
  ${extraAfterShell}
  ${bodyScripts}
  <script>
    (function () {
      var btns = document.querySelectorAll('[data-wk-theme-toggle]');
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          var next = this.getAttribute('data-wk-theme-toggle') || 'default';
          document.documentElement.setAttribute('data-wk-theme', next);
          try {
            localStorage.setItem('wk_stack_theme', next);
          } catch (e) {}
        });
      }

      var loadBtn = document.getElementById('load-fragment-btn');
      if (loadBtn) {
        loadBtn.addEventListener('click', function () {
          var slot = document.getElementById('dynamic-slot');
          var url = loadBtn.getAttribute('data-fragment-url');
          function mountFragment(html) {
            slot.innerHTML = html;
            if (window.Wakuframe && typeof window.Wakuframe.init === 'function') {
              window.Wakuframe.init(slot);
            }
            slot.setAttribute('data-loaded', 'true');
          }
          if (window.location.protocol === 'file:') {
            var tpl = document.getElementById('dynamic-fragment-tpl');
            if (tpl) {
              mountFragment(tpl.innerHTML);
              return;
            }
          }
          fetch(url)
            .then(function (res) {
              if (!res.ok) throw new Error('Fragment HTTP ' + res.status);
              return res.text();
            })
            .then(mountFragment);
        });
      }
    })();
  </script>
</body>
</html>`;
}

export function renderShellMain(fragmentUrl) {
  return `
    <div class="wk-grid wk-grid-2 wk-gap-4 wk-mb-6">
      <section class="wk-card">
        <header class="wk-card-header">
          <h2 class="wk-card-title">Interactive Controls</h2>
          <div class="wk-dropdown" id="stack-dd" data-wk-dropdown>
            <button type="button" class="wk-btn wk-btn--secondary wk-btn--sm" data-wk-dropdown-toggle aria-expanded="false">
              Actions
            </button>
            <div class="wk-dropdown-menu" data-wk-dropdown-menu>
              <button type="button" class="wk-dropdown-item">Export CSV</button>
              <button type="button" class="wk-dropdown-item">Refresh</button>
            </div>
          </div>
        </header>
        <div class="wk-card-body">
          <div class="wk-flex wk-flex-wrap wk-gap-3 wk-mb-4">
            <button type="button" id="open-stack-modal-btn" class="wk-btn wk-btn--primary" data-wk-modal-open="stack-modal">
              Open Modal
            </button>
            <button type="button" id="load-fragment-btn" class="wk-btn wk-btn--secondary" data-fragment-url="${escapeHtml(fragmentUrl)}">
              Load Dynamic Fragment
            </button>
          </div>

          <div id="stack-tabs" data-wk-tabs>
            <div class="wk-tabs" role="tablist" aria-label="Summary tabs">
              <button type="button" class="wk-tab wk-tab--active" role="tab" aria-selected="true" aria-controls="stack-panel-1" data-wk-tab="stack-panel-1">Overview</button>
              <button type="button" class="wk-tab" role="tab" aria-selected="false" aria-controls="stack-panel-2" data-wk-tab="stack-panel-2">Details</button>
            </div>
            <div id="stack-panel-1" class="wk-tab-panel" role="tabpanel">
              <p class="wk-mb-0">Primary overview panel content.</p>
            </div>
            <div id="stack-panel-2" class="wk-tab-panel" role="tabpanel" hidden>
              <p class="wk-mb-0">Secondary details panel content.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="wk-card">
        <header class="wk-card-header">
          <h2 class="wk-card-title">Dynamic Fragment Slot</h2>
          <span class="wk-badge wk-badge--info">Re-Init</span>
        </header>
        <div class="wk-card-body">
          <div id="dynamic-slot">
            <p class="wk-mb-0">Waiting for dynamic swap...</p>
          </div>
        </div>
      </section>
    </div>

    <div class="wk-modal" id="stack-modal" role="dialog" aria-modal="true" aria-labelledby="stack-modal-title">
      <div class="wk-modal-backdrop" data-wk-modal-close></div>
      <div class="wk-modal-dialog">
        <header class="wk-modal-header">
          <h2 class="wk-modal-title" id="stack-modal-title">Stack Modal Check</h2>
          <button type="button" class="wk-modal-close" data-wk-modal-close aria-label="Close modal">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
          </button>
        </header>
        <div class="wk-modal-body">
          <label class="wk-label" for="stack-modal-input">Quick note</label>
          <input id="stack-modal-input" type="text" class="wk-input" value="Check focus trap">
        </div>
        <footer class="wk-modal-footer">
          <button type="button" class="wk-btn wk-btn--secondary" data-wk-modal-close>Cancel</button>
          <button type="button" class="wk-btn wk-btn--primary" data-wk-modal-close>Confirm</button>
        </footer>
      </div>
    </div>
  `;
}

export function renderDynamicFragment() {
  return `
    <div class="wk-card" id="dyn-card">
      <div class="wk-card-body">
        <div class="wk-flex wk-flex-wrap wk-gap-3 wk-mb-3">
          <div class="wk-dropdown" id="dyn-dd" data-wk-dropdown>
            <button type="button" class="wk-btn wk-btn--secondary wk-btn--sm" data-wk-dropdown-toggle aria-expanded="false">
              Dynamic Menu
            </button>
            <div class="wk-dropdown-menu" data-wk-dropdown-menu>
              <button type="button" class="wk-dropdown-item">Dynamic Item</button>
            </div>
          </div>
          <button type="button" id="open-dyn-modal-btn" class="wk-btn wk-btn--primary wk-btn--sm" data-wk-modal-open="dyn-modal">
            Open Dynamic Modal
          </button>
        </div>

        <div id="dyn-tabs" data-wk-tabs>
          <div class="wk-tabs" role="tablist" aria-label="Dynamic tabs">
            <button type="button" class="wk-tab wk-tab--active" role="tab" aria-selected="true" aria-controls="dyn-panel-1" data-wk-tab="dyn-panel-1">Tab A</button>
            <button type="button" class="wk-tab" role="tab" aria-selected="false" aria-controls="dyn-panel-2" data-wk-tab="dyn-panel-2">Tab B</button>
          </div>
          <div id="dyn-panel-1" class="wk-tab-panel" role="tabpanel">
            <p class="wk-mb-0">Dynamic tab A body.</p>
          </div>
          <div id="dyn-panel-2" class="wk-tab-panel" role="tabpanel" hidden>
            <p class="wk-mb-0">Dynamic tab B active.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="wk-modal" id="dyn-modal" role="dialog" aria-modal="true" aria-labelledby="dyn-modal-title">
      <div class="wk-modal-backdrop" data-wk-modal-close></div>
      <div class="wk-modal-dialog">
        <header class="wk-modal-header">
          <h2 class="wk-modal-title" id="dyn-modal-title">Dynamic Fragment Modal</h2>
          <button type="button" class="wk-modal-close" data-wk-modal-close aria-label="Close dynamic modal">
            <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
          </button>
        </header>
        <div class="wk-modal-body">
          <p class="wk-mb-0">Dynamically loaded modal initialized via Wakuframe.init(slot).</p>
        </div>
        <footer class="wk-modal-footer">
          <button type="button" class="wk-btn wk-btn--primary" data-wk-modal-close>Done</button>
        </footer>
      </div>
    </div>
  `;
}

export function renderFormMain() {
  return `
    <article class="wk-card">
      <header class="wk-card-header">
        <h2 class="wk-card-title">Create Record</h2>
        <span class="wk-badge wk-badge--primary">Form</span>
      </header>
      <div class="wk-card-body">
        <form id="stack-form" novalidate>
          <div class="wk-field">
            <label class="wk-label" for="project-name">Project Name</label>
            <input id="project-name" class="wk-input" type="text" placeholder="Wakuframe portal" required>
          </div>
          <div class="wk-field">
            <label class="wk-label" for="project-env">Environment</label>
            <select id="project-env" class="wk-select">
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>
          <div class="wk-field">
            <label class="wk-switch" for="project-active">
              <input id="project-active" type="checkbox" class="wk-switch-input" checked>
              <span class="wk-switch-track" aria-hidden="true"></span>
              <span class="wk-switch-label">Enable live alerts</span>
            </label>
          </div>
          <button type="submit" class="wk-btn wk-btn--primary">Save Record</button>
        </form>
      </div>
    </article>
  `;
}

export function renderTableMain() {
  return `
    <article class="wk-card">
      <header class="wk-card-header">
        <h2 class="wk-card-title">Recent Deployments</h2>
        <span class="wk-badge wk-badge--success">Healthy</span>
      </header>
      <div class="wk-card-body">
        <div class="wk-table-wrap">
          <table class="wk-table wk-table--stack" id="stack-table">
            <thead>
              <tr>
                <th scope="col">Service</th>
                <th scope="col">Version</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-label="Service">API Gateway</td>
                <td data-label="Version">v0.4.0</td>
                <td data-label="Status"><span class="wk-badge wk-badge--success">Online</span></td>
              </tr>
              <tr>
                <td data-label="Service">Worker Queue</td>
                <td data-label="Version">v0.4.0</td>
                <td data-label="Status"><span class="wk-badge wk-badge--warning">Degraded</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </article>
  `;
}
