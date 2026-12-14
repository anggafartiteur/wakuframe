@props([
  'id',
  'title',
  'size' => 'md', // sm | md | lg
  'subtleHeader' => false,
])

@php
  $dialogClasses = 'wk-modal-dialog';
  if ($size === 'sm') {
    $dialogClasses .= ' wk-modal-dialog--sm';
  } elseif ($size === 'lg') {
    $dialogClasses .= ' wk-modal-dialog--lg';
  }
  $titleId = $id . '-title';
@endphp

<div
  {{ $attributes->class(['wk-modal'])->merge([
    'id' => $id,
    'role' => 'dialog',
    'aria-modal' => 'true',
    'aria-labelledby' => $titleId,
    'aria-hidden' => 'true',
  ]) }}
>
  <div class="{{ $dialogClasses }}">
    <div class="wk-modal-header {{ $subtleHeader ? 'wk-modal-header--subtle' : '' }}">
      <h3 id="{{ $titleId }}" class="wk-modal-title">{{ $title }}</h3>
      <button type="button" class="wk-modal-close" data-wk-modal-close aria-label="Close modal">
        <svg class="wk-icon" aria-hidden="true"><use href="#wk-icon-x"></use></svg>
      </button>
    </div>

    <div class="wk-modal-body">
      {{ $slot }}
    </div>

    <div class="wk-modal-footer">
      @if (isset($footer))
        {{ $footer }}
      @else
        <button type="button" class="wk-btn wk-btn--secondary" data-wk-modal-close>Close</button>
      @endif
    </div>
  </div>
</div>
