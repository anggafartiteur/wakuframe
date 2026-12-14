@php
  $wkTheme = $theme ?? 'default';
  $wkTitle = $title ?? 'Dashboard';
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-wk-theme="{{ $wkTheme }}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="wk-page-title" content="{{ $wkTitle }}">
  <title>{{ $wkTitle }} — {{ config('app.name', 'Wakuframe') }}</title>
  <link rel="stylesheet" href="{{ asset('vendor/wakuframe/wakuframe.min.css') }}">
  @if ($wkTheme !== 'default')
    <link rel="stylesheet" href="{{ asset('vendor/wakuframe/themes/' . $wkTheme . '.min.css') }}">
  @endif
  @stack('styles')
</head>
<body>
  <div class="wk-shell">
    <aside class="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
      <div class="wk-sidebar-brand">
        <a href="{{ url('/') }}" class="wk-brand-link">
          <span class="wk-brand-mark" data-wk-brand-short>WK</span>
          <span class="wk-brand-text">
            <strong class="wk-brand-name" data-wk-brand>{{ config('app.name', 'Wakuframe') }}</strong>
            <span class="wk-brand-version">v<span data-wk-version>0.2.0</span></span>
          </span>
        </a>
        <button type="button" class="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
          <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
        </button>
      </div>

      <nav class="wk-sidebar-nav" aria-label="Sidebar navigation">
        @yield('sidebar')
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
          @yield('topbar-left')
        </div>

        <div class="wk-topbar-actions">
          @yield('topbar-actions')
        </div>
      </header>

      <main class="wk-content">
        @hasSection('page-header')
          @yield('page-header')
        @else
          <div class="wk-page-header">
            <div class="wk-page-header-main">
              <h1 class="wk-page-title">{{ $wkTitle }}</h1>
              @if (!empty($subtitle))
                <p class="wk-page-subtitle">{{ $subtitle }}</p>
              @endif
            </div>
            @hasSection('page-actions')
              <div class="wk-page-actions">
                @yield('page-actions')
              </div>
            @endif
          </div>
        @endif

        @yield('content')
      </main>

      <footer class="wk-footer">
        <div class="wk-footer-inner">
          <p class="wk-mb-0">&copy; <span data-wk-year>{{ date('Y') }}</span> <strong data-wk-brand>{{ config('app.name', 'Wakuframe') }}</strong></p>
          <p class="wk-font-mono wk-text-xs wk-mb-0">v<span data-wk-version>0.2.0</span></p>
        </div>
      </footer>
    </div>
  </div>

  <script src="{{ asset('vendor/wakuframe/wakuframe.min.js') }}" defer></script>
  @stack('scripts')
</body>
</html>
