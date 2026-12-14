@props([
  'variant' => 'info', // info | success | warning | danger
  'title' => null,
  'dismissible' => false,
])

@php
  $variantMap = [
    'info' => ['class' => 'wk-alert--info', 'icon' => 'wk-icon-info', 'role' => 'status'],
    'success' => ['class' => 'wk-alert--success', 'icon' => 'wk-icon-check-circle', 'role' => 'status'],
    'warning' => ['class' => 'wk-alert--warning', 'icon' => 'wk-icon-alert-triangle', 'role' => 'alert'],
    'danger' => ['class' => 'wk-alert--danger', 'icon' => 'wk-icon-x-circle', 'role' => 'alert'],
  ];
  $meta = $variantMap[$variant] ?? $variantMap['info'];
@endphp

<div {{ $attributes->class(['wk-alert', $meta['class']])->merge(['role' => $meta['role']]) }}>
  <span class="wk-alert-icon" aria-hidden="true">
    <svg class="wk-icon"><use href="#{{ $meta['icon'] }}"></use></svg>
  </span>
  <div class="wk-alert-body">
    @if ($title)
      <p class="wk-alert-title">{{ $title }}</p>
    @endif
    <p class="wk-alert-desc">{{ $slot }}</p>
  </div>
  @if ($dismissible)
    <button type="button" class="wk-alert-close" data-wk-alert-close aria-label="Dismiss alert">
      <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
    </button>
  @endif
</div>
