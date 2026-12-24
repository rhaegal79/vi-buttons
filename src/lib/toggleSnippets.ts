import type { ToggleSize, ToggleVariant } from '../../packages/toggles';
import type { FrameworkTab } from './snippets';

export interface ToggleSnippetOpts {
  variant: ToggleVariant;
  size: ToggleSize;
  radius: number;
  checked: boolean;
  disabled: boolean;
}

export function buildToggleSnippet(tab: FrameworkTab, o: ToggleSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const isOutline = o.variant === 'outline';
  const shift = o.size === 'sm' ? 14 : o.size === 'lg' ? 22 : 18;

  if (tab === 'react') {
    const props = [
      o.variant !== 'filled' ? `variant="${o.variant}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      `checked={enabled}`,
      `onChange={setEnabled}`,
      o.disabled ? 'disabled' : '',
      `aria-label="Enable notifications"`
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { useState } from 'react';
import { ViToggle } from './packages/toggles';

export function Example() {
  const [enabled, setEnabled] = useState(${o.checked});

  return (
    <ViToggle
${props}
    />
  );
}`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import { ref } from 'vue';
const enabled = ref(${o.checked});
</script>

<template>
  <button
    type="button"
    role="switch"
    class="vi-toggle vi-toggle--${o.variant} vi-toggle--${o.size}"
    style="--vi-tg-radius: ${radiusCss}"
    :aria-checked="enabled"
    :data-checked="enabled || undefined"
    :disabled="${o.disabled}"
    aria-label="Enable notifications"
    @click="enabled = !enabled"
  >
    <span class="vi-toggle-thumb" aria-hidden="true" />
  </button>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-toggle-example',
  standalone: true,
  template: \`
    <button
      type="button"
      role="switch"
      class="vi-toggle vi-toggle--${o.variant} vi-toggle--${o.size}"
      style="--vi-tg-radius: ${radiusCss}"
      [attr.aria-checked]="enabled()"
      [attr.data-checked]="enabled() || null"
      [disabled]="${o.disabled}"
      aria-label="Enable notifications"
      (click)="enabled.set(!enabled())"
    >
      <span class="vi-toggle-thumb" aria-hidden="true"></span>
    </button>
  \`
})
export class ToggleExampleComponent {
  enabled = signal(${o.checked});
}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/toggles/vi-toggle.css -->
<button
  type="button"
  role="switch"
  aria-checked="${o.checked}"
  aria-label="Enable notifications"
  class="vi-toggle vi-toggle--${o.variant} vi-toggle--${o.size}"
  style="--vi-tg-radius: ${radiusCss}"${o.checked ? '\n  data-checked="true"' : ''}${o.disabled ? '\n  disabled' : ''}
>
  <span class="vi-toggle-thumb" aria-hidden="true"></span>
</button>`;
  }

  if (tab === 'tailwind') {
    const trackSize = o.size === 'sm' ? 'w-8 h-[18px]' : o.size === 'lg' ? 'w-12 h-[26px]' : 'w-10 h-[22px]';
    const padCls = isOutline ? 'p-1' : 'p-0.5';
    const thumbSize = isOutline
      ? o.size === 'sm' ? 'w-2.5 h-2.5' : o.size === 'lg' ? 'w-[18px] h-[18px]' : 'w-3.5 h-3.5'
      : o.size === 'sm' ? 'w-3.5 h-3.5' : o.size === 'lg' ? 'w-[22px] h-[22px]' : 'w-[18px] h-[18px]';
    const radiusCls = o.radius === 9999 ? 'rounded-full' : o.radius === 0 ? 'rounded-none' : o.radius === 12 ? 'rounded-[12px]' : 'rounded-[8px]';
    const trackCls = isOutline
      ? o.checked
        ? 'bg-transparent ring-[1.5px] ring-inset ring-zinc-950 dark:ring-zinc-50'
        : 'bg-transparent ring-[1.5px] ring-inset ring-zinc-400 dark:ring-zinc-600'
      : o.checked
        ? 'bg-zinc-950 dark:bg-zinc-50'
        : 'bg-zinc-200 dark:bg-zinc-800';
    const thumbCls = isOutline
      ? o.checked
        ? `translate-x-[${shift}px] bg-zinc-950 dark:bg-zinc-50`
        : 'translate-x-0 bg-zinc-500 dark:bg-zinc-400'
      : o.checked
        ? `translate-x-[${shift}px] bg-white dark:bg-zinc-950`
        : 'translate-x-0 bg-white';

    return `<button
  type="button"
  role="switch"
  aria-checked="${o.checked}"
  aria-label="Enable notifications"
  ${o.disabled ? 'disabled' : ''}
  class="inline-flex ${trackSize} ${padCls} ${radiusCls} items-center transition-[background-color,box-shadow] duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${trackCls} ${o.disabled ? 'cursor-not-allowed opacity-65' : 'cursor-pointer'}"
>
  <span
    aria-hidden="true"
    class="${thumbSize} ${radiusCls} transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${thumbCls}"
  />
</button>`;
  }

  // framer
  return `import { motion } from 'framer-motion';
import { VI_EASE, VI_DURATION_ENTER, VI_DURATION_EXIT } from './packages/motion';

export function ToggleMotion({ checked, onToggle }: { checked: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Enable notifications"
      onClick={onToggle}
      className="vi-toggle vi-toggle--${o.variant} vi-toggle--${o.size}"
      style={{ '--vi-tg-radius': '${radiusCss}' } as React.CSSProperties}
      data-checked={checked || undefined}
      ${o.disabled ? 'disabled' : ''}
    >
      <motion.span
        className="vi-toggle-thumb"
        initial={false}
        animate={{ x: checked ? ${shift} : 0 }}
        transition={{ duration: checked ? VI_DURATION_ENTER : VI_DURATION_EXIT, ease: VI_EASE }}
      />
    </button>
  );
}`;
}
