import type { ToggleAlign, ToggleCardStyle, ToggleSize, ToggleVariant } from '../../packages/toggles';
import type { FrameworkTab } from './snippets';

export interface ToggleSnippetOpts {
  variant: ToggleVariant;
  cardStyle: ToggleCardStyle;
  align: ToggleAlign;
  size: ToggleSize;
  radius: number;
  showDescription: boolean;
  checked: boolean;
  disabled: boolean;
}

export function buildToggleSnippet(tab: FrameworkTab, o: ToggleSnippetOpts): string {
  const isCard = o.variant === 'card';
  const isRow = o.variant === 'row';
  const radiusVal = o.radius === 9999 ? '9999px' : `${Math.min(o.radius, 20)}px`;

  if (tab === 'react') {
    const props = [
      o.variant !== 'switch' ? `variant="${o.variant}"` : '',
      isCard ? `cardStyle="${o.cardStyle}"` : '',
      o.variant !== 'switch' && o.align !== 'trailing' ? `align="${o.align}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      o.variant !== 'switch' ? `label="${isCard ? 'Two-factor auth' : 'Email notifications'}"` : `aria-label="Email notifications"`,
      o.variant !== 'switch' && o.showDescription
        ? `description="${isCard ? 'Require a verification code on new sign-ins.' : 'Send product updates to arshamjaf79@gmail.com.'}"`
        : '',
      o.checked ? 'checked={enabled}' : 'checked={false}',
      'onChange={setEnabled}',
      o.disabled ? 'disabled' : ''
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
  <${isCard || isRow ? 'div' : 'button'}
    class="${isCard ? `vi-toggle-card vi-toggle-card--${o.cardStyle} vi-toggle-card--${o.size}` : isRow ? `vi-toggle-row vi-toggle-row--${o.size}` : `vi-toggle vi-toggle--${o.size}`}"
    ${isCard || isRow ? `:data-checked="enabled || undefined" @click="enabled = !enabled"` : `role="switch" :aria-checked="enabled" :data-checked="enabled || undefined" :disabled="${o.disabled}" @click="enabled = !enabled"`}
  >
    ${isCard || isRow ? `<span class="vi-toggle-copy">
      <span class="vi-toggle-label">${isCard ? 'Two-factor auth' : 'Email notifications'}</span>${o.showDescription ? `\n      <span class="vi-toggle-desc">${isCard ? 'Require a verification code on new sign-ins.' : 'Send product updates to arshamjaf79@gmail.com.'}</span>` : ''}
    </span>
    <button
      type="button"
      role="switch"
      class="vi-toggle vi-toggle--${o.size}"
      :aria-checked="enabled"
      :data-checked="enabled || undefined"
      :disabled="${o.disabled}"
      @click.stop="enabled = !enabled"
    >
      <span class="vi-toggle-thumb" />
    </button>` : `<span class="vi-toggle-thumb" />`}
  </${isCard || isRow ? 'div' : 'button'}>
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
      class="vi-toggle vi-toggle--${o.size}"
      [attr.aria-checked]="enabled()"
      [attr.data-checked]="enabled() || null"
      [disabled]="${o.disabled}"
      (click)="enabled.set(!enabled())"
    >
      <span class="vi-toggle-thumb"></span>
    </button>
  \`
})
export class ToggleExampleComponent {
  enabled = signal(${o.checked});
}`;
  }

  if (tab === 'vanilla') {
    if (o.variant === 'switch') {
      return `<!-- Link packages/toggles/vi-toggle.css -->
<button
  type="button"
  role="switch"
  aria-checked="${o.checked}"
  aria-label="Email notifications"
  class="vi-toggle vi-toggle--${o.size}"${o.checked ? '\n  data-checked="true"' : ''}${o.disabled ? '\n  disabled' : ''}
>
  <span class="vi-toggle-thumb" aria-hidden="true"></span>
</button>`;
    }

    const cls = isCard
      ? `vi-toggle-card vi-toggle-card--${o.cardStyle} vi-toggle-card--${o.size}${o.align === 'leading' ? ' vi-toggle-card--leading' : ''}`
      : `vi-toggle-row vi-toggle-row--${o.size}${o.align === 'leading' ? ' vi-toggle-row--leading' : ''}`;
    const copy = `<span class="vi-toggle-copy">
    <span class="vi-toggle-label">${isCard ? 'Two-factor auth' : 'Email notifications'}</span>${o.showDescription ? `\n    <span class="vi-toggle-desc">${isCard ? 'Require a verification code on new sign-ins.' : 'Send product updates to arshamjaf79@gmail.com.'}</span>` : ''}
  </span>`;
    const btn = `<button
    type="button"
    role="switch"
    aria-checked="${o.checked}"
    class="vi-toggle vi-toggle--${o.size}"${o.checked ? ' data-checked="true"' : ''}${o.disabled ? ' disabled' : ''}
  >
    <span class="vi-toggle-thumb" aria-hidden="true"></span>
  </button>`;

    return `<!-- Link packages/toggles/vi-toggle.css -->
<div class="${cls}" style="--vi-tg-card-radius: ${radiusVal}"${o.checked ? ' data-checked="true"' : ''}${o.disabled ? ' data-disabled="true"' : ''}>
  ${o.align === 'leading' ? `${btn}\n  ${copy}` : `${copy}\n  ${btn}`}
</div>`;
  }

  if (tab === 'tailwind') {
    const trackSize = o.size === 'sm' ? 'w-8 h-[18px]' : o.size === 'lg' ? 'w-12 h-[26px]' : 'w-10 h-[22px]';
    const thumbSize = o.size === 'sm' ? 'w-3 h-3' : o.size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
    const shift = o.size === 'sm' ? 'translate-x-[14px]' : o.size === 'lg' ? 'translate-x-[22px]' : 'translate-x-[18px]';
    return `<button
  type="button"
  role="switch"
  aria-checked="${o.checked}"
  ${o.disabled ? 'disabled' : ''}
  class="inline-flex ${trackSize} items-center rounded-full border p-0.5 transition-[background-color,border-color] duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
    o.checked ? 'border-zinc-950 bg-zinc-950 dark:border-zinc-50 dark:bg-zinc-50' : 'border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800'
  } ${o.disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}"
>
  <span
    aria-hidden="true"
    class="${thumbSize} rounded-full transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
      o.checked ? `${shift} bg-white dark:bg-zinc-950` : 'translate-x-0 bg-white'
    }"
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
      onClick={onToggle}
      className="vi-toggle vi-toggle--${o.size}"
      data-checked={checked || undefined}
      ${o.disabled ? 'disabled' : ''}
    >
      <motion.span
        className="vi-toggle-thumb"
        initial={false}
        animate={{ x: checked ? ${o.size === 'sm' ? 14 : o.size === 'lg' ? 22 : 18} : 0 }}
        transition={{ duration: checked ? VI_DURATION_ENTER : VI_DURATION_EXIT, ease: VI_EASE }}
      />
    </button>
  );
}`;
}
