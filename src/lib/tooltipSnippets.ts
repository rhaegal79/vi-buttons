import type {
  TooltipPlacement,
  TooltipSize,
  TooltipVariant
} from '../../packages/tooltips';
import type { FrameworkTab } from './snippets';

export interface TooltipSnippetOpts {
  variant: TooltipVariant;
  size: TooltipSize;
  placement: TooltipPlacement;
  showArrow: boolean;
  rich: boolean;
  pinned: boolean;
  disabled: boolean;
  radius: number;
}

export function buildTooltipSnippet(tab: FrameworkTab, o: TooltipSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.radius === 9999
      ? 'rounded-full'
      : o.radius === 0
        ? 'rounded-none'
        : o.radius === 12
          ? 'rounded-xl'
          : 'rounded-lg';

  const title = o.rich ? 'Synced to Figma' : 'Copy design token';
  const desc = 'Updates reflect across all linked libraries.';

  if (tab === 'react') {
    const props = [
      `content="${title}"`,
      o.rich ? `description="${desc}"` : '',
      o.variant !== 'solid' ? `variant="${o.variant}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      o.placement !== 'top' ? `placement="${o.placement}"` : '',
      !o.showArrow ? 'showArrow={false}' : '',
      o.pinned ? 'open' : '',
      o.disabled ? 'disabled' : ''
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { ViTooltip } from './packages/tooltips';
import { ViButton } from './packages/react/ViButton';

export function Example() {
  return (
    <ViTooltip
${props}
    >
      <ViButton variant="secondary" size="md">Hover me</ViButton>
    </ViTooltip>
  );
}`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import { ref } from 'vue';
const open = ref(${o.pinned});
</script>

<template>
  <span class="vi-tooltip-wrap" @mouseenter="open = true" @mouseleave="open = false">
    <button type="button" class="vi-btn vi-btn--secondary vi-btn--md">Hover me</button>
    <span
      v-if="open"
      role="tooltip"
      class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${o.rich ? ' vi-tooltip--rich' : ''}"
      style="--vi-tt-radius: ${radiusCss}"
    >
      <span class="vi-tooltip-title">${title}</span>${o.rich ? `\n      <span class="vi-tooltip-desc">${desc}</span>` : ''}${o.showArrow ? '\n      <span class="vi-tooltip-arrow" aria-hidden="true" />' : ''}
    </span>
  </span>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip-example',
  standalone: true,
  template: \`
    <span class="vi-tooltip-wrap" (mouseenter)="open.set(true)" (mouseleave)="open.set(false)">
      <button type="button" class="vi-btn vi-btn--secondary vi-btn--md">Hover me</button>
      @if (open()) {
        <span
          role="tooltip"
          class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${o.rich ? ' vi-tooltip--rich' : ''}"
          style="--vi-tt-radius: ${radiusCss}"
        >
          <span class="vi-tooltip-title">${title}</span>${o.rich ? `\n          <span class="vi-tooltip-desc">${desc}</span>` : ''}
        </span>
      }
    </span>
  \`
})
export class TooltipExampleComponent {
  open = signal(${o.pinned});
}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/tooltips/vi-tooltip.css -->
<span class="vi-tooltip-wrap">
  <button type="button" class="vi-btn vi-btn--secondary vi-btn--md" aria-describedby="vi-tip-1">Hover me</button>
  <span
    id="vi-tip-1"
    role="tooltip"
    class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${o.rich ? ' vi-tooltip--rich' : ''}"
    style="--vi-tt-radius: ${radiusCss}"
  >
    <span class="vi-tooltip-title">${title}</span>${o.rich ? `\n    <span class="vi-tooltip-desc">${desc}</span>` : ''}${o.showArrow ? '\n    <span class="vi-tooltip-arrow" aria-hidden="true"></span>' : ''}
  </span>
</span>`;
  }

  if (tab === 'tailwind') {
    const surfaceCls =
      o.variant === 'surface'
        ? 'bg-white text-zinc-900 border border-zinc-200 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800'
        : 'bg-zinc-950 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-950';
    const sz = o.size === 'sm' ? 'px-2 py-1 text-[11.5px]' : o.size === 'lg' ? 'px-3 py-2 text-[13.5px]' : 'px-2.5 py-1.5 text-[12.5px]';
    const pos =
      o.placement === 'bottom'
        ? 'top-full mt-2.5 left-1/2 -translate-x-1/2'
        : o.placement === 'left'
          ? 'right-full mr-2.5 top-1/2 -translate-y-1/2'
          : o.placement === 'right'
            ? 'left-full ml-2.5 top-1/2 -translate-y-1/2'
            : 'bottom-full mb-2.5 left-1/2 -translate-x-1/2';

    return `<span class="relative inline-flex items-center">
  <button type="button">Hover me</button>
  <span role="tooltip" class="absolute z-50 ${pos} ${sz} ${rTw} ${surfaceCls} font-semibold whitespace-nowrap">
    ${title}
  </span>
</span>`;
  }

  return `import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from './packages/motion';

export function TooltipMotion({ open }: { open: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.span
          role="tooltip"
          className="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}"
          initial={{ opacity: 0, scale: 0.96, y: ${o.placement === 'bottom' ? -4 : 4} }}
          animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
          exit={{ opacity: 0, scale: 0.96, y: ${o.placement === 'bottom' ? -4 : 4}, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
        >
          <span className="vi-tooltip-title">${title}</span>
        </motion.span>
      )}
    </AnimatePresence>
  );
}`;
}
