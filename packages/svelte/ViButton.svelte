<script lang="ts">
  import type { Snippet } from 'svelte';
  import '../vanilla/vi-button.css';

  interface Props {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'glass';
    size?: 'sm' | 'md' | 'lg' | 'xl';
    loading?: boolean;
    disabled?: boolean;
    iconOnly?: boolean;
    leading?: Snippet;
    trailing?: Snippet;
    children?: Snippet;
    onclick?: () => void;
  }

  let {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    iconOnly = false,
    leading,
    trailing,
    children,
    onclick
  }: Props = $props();
</script>

<button
  type="button"
  disabled={disabled || loading}
  aria-busy={loading || undefined}
  class="vi-btn vi-btn--{variant} vi-btn--{size} {iconOnly ? 'vi-btn--icon' : ''}"
  {onclick}
>
  {#if loading}
    <svg class="vi-btn-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  {:else if leading}
    {@render leading()}
  {/if}
  {@render children?.()}
  {#if !loading && trailing}
    {@render trailing()}
  {/if}
</button>
