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
  arrow: boolean;
  showIcon: boolean;
  rich: boolean;
  pinned: boolean;
  radius: number;
}

const BEAK_SNIPPETS: Record<TooltipPlacement, { w: number; h: number; fill: string; stroke: string }> = {
  top: {
    w: 14,
    h: 7,
    fill: 'M 0.5 0 L 13.5 0 L 13.5 0.5 C 10.5 0.5 9.1 5.8 7 5.8 C 4.9 5.8 3.5 0.5 0.5 0.5 Z',
    stroke: 'M 0 0.5 C 3.4 0.5 4.9 5.8 7 5.8 C 9.1 5.8 10.6 0.5 14 0.5'
  },
  bottom: {
    w: 14,
    h: 7,
    fill: 'M 0.5 7 L 13.5 7 L 13.5 6.5 C 10.5 6.5 9.1 1.2 7 1.2 C 4.9 1.2 3.5 6.5 0.5 6.5 Z',
    stroke: 'M 0 6.5 C 3.4 6.5 4.9 1.2 7 1.2 C 9.1 1.2 10.6 6.5 14 6.5'
  },
  left: {
    w: 7,
    h: 14,
    fill: 'M 0 0.5 L 0.5 0.5 C 0.5 3.5 5.8 4.9 5.8 7 C 5.8 9.1 0.5 10.5 0.5 13.5 L 0 13.5 Z',
    stroke: 'M 0.5 0 C 0.5 3.4 5.8 4.9 5.8 7 C 5.8 9.1 0.5 10.6 0.5 14'
  },
  right: {
    w: 7,
    h: 14,
    fill: 'M 7 0.5 L 6.5 0.5 C 6.5 3.5 1.2 4.9 1.2 7 C 1.2 9.1 6.5 10.5 6.5 13.5 L 7 13.5 Z',
    stroke: 'M 6.5 0 C 6.5 3.4 1.2 4.9 1.2 7 C 1.2 9.1 6.5 10.6 6.5 14'
  }
};

function renderBeakHtml(placement: TooltipPlacement, indent: string) {
  const b = BEAK_SNIPPETS[placement];
  return `\n${indent}<svg class="vi-tooltip-beak vi-tooltip-beak--${placement}" width="${b.w}" height="${b.h}" viewBox="0 0 ${b.w} ${b.h}" fill="none" aria-hidden="true">\n${indent}  <path d="${b.fill}" fill="var(--vi-tt-bg)" />\n${indent}  <path d="${b.stroke}" fill="none" stroke="var(--vi-tt-border)" stroke-width="1" />\n${indent}</svg>`;
}

export function buildTooltipSnippet(tab: FrameworkTab, o: TooltipSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.rich
      ? o.radius === 0 ? 'rounded-none' : o.radius === 8 ? 'rounded-lg' : o.radius === 12 ? 'rounded-xl' : 'rounded-2xl'
      : o.radius === 9999 ? 'rounded-full' : o.radius === 0 ? 'rounded-none' : o.radius === 12 ? 'rounded-xl' : 'rounded-lg';

  const triggerLabel = o.rich ? 'More info' : 'Hover me';
  const title = o.rich ? 'Synced to Figma' : 'Copy design token';
  const desc = 'Updates reflect across all linked libraries.';
  const arrowCls = o.arrow ? ' vi-tooltip--arrow' : '';

  if (tab === 'react') {
    const props = [
      `content="${title}"`,
      o.rich ? `description="${desc}"` : '',
      o.showIcon ? 'icon={<SparklesIcon />}' : '',
      o.variant !== 'filled' ? `variant="${o.variant}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      o.placement !== 'top' ? `placement="${o.placement}"` : '',
      !o.arrow ? 'arrow={false}' : '',
      o.pinned ? 'open' : ''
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
      <ViButton variant="secondary" size="md">${triggerLabel}</ViButton>
    </ViTooltip>
  );
}`;
  }

  if (tab === 'vue') {
    const beak = o.arrow ? renderBeakHtml(o.placement, '      ') : '';
    return `<script setup lang="ts">
import { ref } from 'vue';
const open = ref(${o.pinned});
</script>

<template>
  <span class="vi-tooltip-wrap" @mouseenter="open = true" @mouseleave="open = false">
    <button type="button" class="vi-btn vi-btn--secondary vi-btn--md">${triggerLabel}</button>
    <span
      v-if="open"
      role="tooltip"
      class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${arrowCls}${o.rich ? ' vi-tooltip--rich' : ''}"
      style="--vi-tt-radius: ${radiusCss}"
    >
      <span class="vi-tooltip-head">${o.showIcon ? '\n        <span class="vi-tooltip-icon" aria-hidden="true">*</span>' : ''}
        <span class="vi-tooltip-title">${title}</span>
      </span>${o.rich ? `\n      <span class="vi-tooltip-desc">${desc}</span>` : ''}${beak}
    </span>
  </span>
</template>`;
  }

  if (tab === 'angular') {
    const beak = o.arrow ? renderBeakHtml(o.placement, '          ') : '';
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip-example',
  standalone: true,
  template: \`
    <span class="vi-tooltip-wrap" (mouseenter)="open.set(true)" (mouseleave)="open.set(false)">
      <button type="button" class="vi-btn vi-btn--secondary vi-btn--md">${triggerLabel}</button>
      @if (open()) {
        <span
          role="tooltip"
          class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${arrowCls}${o.rich ? ' vi-tooltip--rich' : ''}"
          style="--vi-tt-radius: ${radiusCss}"
        >
          <span class="vi-tooltip-head">${o.showIcon ? '<span class="vi-tooltip-icon" aria-hidden="true">*</span>' : ''}<span class="vi-tooltip-title">${title}</span></span>${o.rich ? `\n          <span class="vi-tooltip-desc">${desc}</span>` : ''}${beak}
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
    const beak = o.arrow ? renderBeakHtml(o.placement, '    ') : '';
    return `<!-- Link packages/tooltips/vi-tooltip.css -->
<span class="vi-tooltip-wrap">
  <button type="button" class="vi-btn vi-btn--secondary vi-btn--md" aria-describedby="vi-tip-1">${triggerLabel}</button>
  <span
    id="vi-tip-1"
    role="tooltip"
    class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${arrowCls}${o.rich ? ' vi-tooltip--rich' : ''}"
    style="--vi-tt-radius: ${radiusCss}"
  >
    <span class="vi-tooltip-head">${o.showIcon ? '\n      <span class="vi-tooltip-icon" aria-hidden="true">*</span>' : ''}
      <span class="vi-tooltip-title">${title}</span>
    </span>${o.rich ? `\n    <span class="vi-tooltip-desc">${desc}</span>` : ''}${beak}
  </span>
</span>`;
  }

  if (tab === 'tailwind') {
    const styleCls =
      o.variant === 'outline'
        ? 'bg-white text-zinc-900 border border-zinc-300 dark:bg-zinc-950 dark:text-zinc-50 dark:border-zinc-700'
        : 'bg-zinc-900 text-zinc-50 border border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700';
    const sz = o.size === 'sm' ? 'px-2.5 py-1.5 text-xs' : o.size === 'lg' ? 'px-3.5 py-2.5 text-sm' : 'px-3 py-2 text-[13px]';
    const gap = o.arrow ? '2.5' : '2';
    const pos =
      o.placement === 'bottom'
        ? `top-full mt-${gap} left-1/2 -translate-x-1/2`
        : o.placement === 'left'
          ? `right-full mr-${gap} top-1/2 -translate-y-1/2`
          : o.placement === 'right'
            ? `left-full ml-${gap} top-1/2 -translate-y-1/2`
            : `bottom-full mb-${gap} left-1/2 -translate-x-1/2`;
    const beakNote = o.arrow ? renderBeakHtml(o.placement, '    ') : '';

    return `<span class="relative inline-flex items-center">
  <button type="button">${triggerLabel}</button>
  <span role="tooltip" class="absolute z-50 ${pos} ${sz} ${rTw} ${styleCls} font-medium ${o.rich ? 'max-w-[256px]' : 'whitespace-nowrap'}">
    ${title}${o.rich ? `\n    <span class="mt-1 block text-xs font-normal text-zinc-400">${desc}</span>` : ''}${beakNote}
  </span>
</span>`;
  }

  const beakJsx = o.arrow
    ? `\n          <svg className="vi-tooltip-beak vi-tooltip-beak--${o.placement}" width={${BEAK_SNIPPETS[o.placement].w}} height={${BEAK_SNIPPETS[o.placement].h}} viewBox="0 0 ${BEAK_SNIPPETS[o.placement].w} ${BEAK_SNIPPETS[o.placement].h}" fill="none" aria-hidden="true">\n            <path d="${BEAK_SNIPPETS[o.placement].fill}" fill="var(--vi-tt-bg)" />\n            <path d="${BEAK_SNIPPETS[o.placement].stroke}" fill="none" stroke="var(--vi-tt-border)" strokeWidth="1" />\n          </svg>`
    : '';
  return `import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from './packages/motion';

export function TooltipMotion({ open }: { open: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.span
          role="tooltip"
          className="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size} vi-tooltip--${o.placement}${arrowCls}${o.rich ? ' vi-tooltip--rich' : ''}"
          initial={{ opacity: 0, scale: 0.96, filter: 'blur(3px)', y: ${o.placement === 'bottom' ? -4 : 4} }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
          exit={{ opacity: 0, scale: 0.96, filter: 'blur(3px)', y: ${o.placement === 'bottom' ? -4 : 4}, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
        >
          <span className="vi-tooltip-head">
            <span className="vi-tooltip-title">${title}</span>
          </span>${o.rich ? `\n          <span className="vi-tooltip-desc">${desc}</span>` : ''}${beakJsx}
        </motion.span>
      )}
    </AnimatePresence>
  );
}`;
}
