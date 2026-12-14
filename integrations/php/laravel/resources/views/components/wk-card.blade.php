@props([
  'title' => null,
  'variant' => 'default', // default | flat | accent
])

@php
  $cardClasses = 'wk-card';
  if ($variant === 'flat') {
    $cardClasses .= ' wk-card--flat';
  } elseif ($variant === 'accent') {
    $cardClasses .= ' wk-card--accent';
  }
@endphp

<article {{ $attributes->class([$cardClasses]) }}>
  @if ($title || isset($header) || isset($actions))
    <header class="wk-card-header">
      @if (isset($header))
        {{ $header }}
      @else
        <h2 class="wk-card-title">{{ $title }}</h2>
      @endif

      @if (isset($actions))
        <div class="wk-card-actions">
          {{ $actions }}
        </div>
      @endif
    </header>
  @endif

  <div class="wk-card-body">
    {{ $slot }}
  </div>

  @if (isset($footer))
    <footer class="wk-card-footer">
      {{ $footer }}
    </footer>
  @endif
</article>
