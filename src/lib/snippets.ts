import type { ButtonSize, ButtonStyle } from '../../packages/react/ViButton';

export type FrameworkTab = 'react' | 'vue' | 'svelte' | 'vanilla' | 'tailwind' | 'framer';

export interface SnippetConfig {
  variant: ButtonStyle;
  size: ButtonSize;
  label: string;
  iconOnly: boolean;
  leadingIcon: boolean;
  trailingIcon: boolean;
  loading: boolean;
  disabled: boolean;
  radius: number;
}

export function buildFrameworkSnippet(fw: FrameworkTab, cfg: SnippetConfig): string {
  const { variant, size, label, iconOnly, leadingIcon, trailingIcon, loading, disabled, radius } = cfg;
  const iconSz = size === 'xl' ? 'lg' : size;

  if (fw === 'react') {
    if (iconOnly) {
      return `import { ViIconButton } from './packages/react/ViButton';

<ViIconButton
  variant="${variant}"
  size="${iconSz}"${loading ? '\n  loading' : ''}${disabled ? '\n  disabled' : ''}
  aria-label="${label}"
  icon={<CircleIcon />}
/>`;
    }
    return `import { ViButton } from './packages/react/ViButton';

<ViButton
  variant="${variant}"
  size="${size}"${leadingIcon ? '\n  leadingIcon={<CircleIcon />}' : ''}${trailingIcon ? '\n  trailingIcon={<CircleIcon />}' : ''}${loading ? '\n  loading' : ''}${disabled ? '\n  disabled' : ''}
>
  ${loading ? 'Loading…' : label}
</ViButton>`;
  }

  if (fw === 'vue') {
    return `<script setup lang="ts">
import ViButton from './packages/vue/ViButton.vue';
</script>

<template>
  <ViButton variant="${variant}" size="${iconOnly ? iconSz : size}"${iconOnly ? ' icon-only' : ''}${loading ? ' loading' : ''}${disabled ? ' disabled' : ''}>
    ${iconOnly ? '<PlusIcon />' : loading ? 'Saving…' : label}
  </ViButton>
</template>`;
  }

  if (fw === 'svelte') {
    return `<script lang="ts">
  import ViButton from './packages/svelte/ViButton.svelte';
</script>

<ViButton variant="${variant}" size="${iconOnly ? iconSz : size}"${iconOnly ? ' iconOnly' : ''}${loading ? ' loading' : ''}${disabled ? ' disabled' : ''}>
  ${iconOnly ? '<PlusIcon />' : loading ? 'Saving…' : label}
</ViButton>`;
  }

  if (fw === 'vanilla') {
    return `<!-- Include packages/vanilla/vi-button.css -->
<!-- Set --vi-radius-default: ${radius}px on :root -->
<button
  type="button"
  class="vi-btn vi-btn--${variant} vi-btn--${iconOnly ? iconSz : size}${iconOnly ? ' vi-btn--icon' : ''}"${disabled || loading ? '\n  disabled' : ''}${loading ? '\n  aria-busy="true"' : ''}
>
  ${iconOnly ? '<svg width="18" height="18" viewBox="0 0 24 24">...</svg>' : loading ? 'Saving…' : label}
</button>`;
  }

  if (fw === 'tailwind') {
    return `import { ViTailwindButton } from './packages/tailwind/ViButton';

<ViTailwindButton
  variant="${variant}"
  size="${size}"${loading ? '\n  loading' : ''}${disabled ? '\n  disabled' : ''}
>
  ${loading ? 'Saving…' : label}
</ViTailwindButton>`;
  }

  // Framer
  return `// Paste packages/framer/ViButton.tsx into Framer Assets -> Code
<ViButton
  label="${loading ? 'Saving…' : label}"
  variant="${variant}"
  size="${size}"
  radius={${radius}}
  disabled={${disabled || loading}}
/>`;
}
