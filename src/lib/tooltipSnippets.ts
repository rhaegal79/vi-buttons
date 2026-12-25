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
  indicator: boolean;
  showIcon: boolean;
  rich: boolean;
  pinned: boolean;
  radius: number;
}

export function buildTooltipSnippet(tab: FrameworkTab, o: TooltipSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rOuterTw = o.rich
    ? o.radius === 0 ? 'rounded-none' : o.radius === 8 ? 'rounded-lg' : o.radius === 12 ? 'rounded-xl' : 'rounded-2xl'
    : o.radius === 9999 ? 'rounded-full' : o.radius === 0 ? 'rounded-none' : o.radius === 8 ? 'rounded-lg' : 'rounded-xl';
  const rInnerTw = o.rich
    ? o.radius === 0 ? 'rounded-none' : o.radius === 8 ? 'rounded' : o.radius === 12 ? 'rounded-lg' : 'rounded-xl'
    : o.radius === 9999 ? 'rounded-full' : o.radius === 0 ? 'rounded-none' : o.radius === 8 ? 'rounded' : 'rounded-lg';

  const triggerLabel = o.rich ? 'More info' : 'Hover me';
  const title = o.rich ? 'Synced to Figma' : 'Copy design token';
  const desc = 'Updates reflect across all linked libraries.';
  const dotHtml = o.showIcon
    ? '<span class="vi-tooltip-icon" aria-hidden="true">*</span>'
    : o.indicator
      ? '<span class="vi-tooltip-dot" aria-hidden="true"></span>'
      : '';
  const dotJsx = o.showIcon
    ? '<span className="vi-tooltip-icon" aria-hidden="true">*</span>'
    : o.indicator
      ? '<span className="vi-tooltip-dot" aria-hidden="true" />'
      : '';

  if (tab === 'react') {
    const props = [
      `content="${title}"`,
      o.rich ? `description="${desc}"` : '',
      o.showIcon ? 'icon={<SparklesIcon />}' : '',
      !o.indicator ? 'indicator={false}' : '',
      o.variant !== 'filled' ? `variant="${o.variant}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      o.placement !== 'top' ? `placement="${o.placement}"` : '',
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
    const inner = o.rich
      ? `\n        <span class="vi-tooltip-rich-head">${dotHtml ? `\n          ${dotHtml}` : ''}\n          <span class="vi-tooltip-title">${title}</span>\n        </span>\n        <span class="vi-tooltip-inner vi-tooltip-inner--rich">\n          <span class="vi-tooltip-desc">${desc}</span>\n        </span>`
      : `\n        <span class="vi-tooltip-inner">${dotHtml ? `\n          ${dotHtml}` : ''}\n          <span class="vi-tooltip-title">${title}</span>\n        </span>`;
    return `<script setup lang="ts">
import { ref } from 'vue';
const open = ref(${o.pinned});
</script>

<template>
  <span class="vi-tooltip-wrap" @mouseenter="open = true" @mouseleave="open = false">
    <button type="button" class="vi-btn vi-btn--secondary vi-btn--md">${triggerLabel}</button>
    <span v-if="open" class="vi-tooltip-pos vi-tooltip-pos--${o.placement}">
      <span
        role="tooltip"
        class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size}${o.rich ? ' vi-tooltip--rich' : ''}"
        style="--vi-tt-outer-r: ${radiusCss}"
      >${inner}
      </span>
    </span>
  </span>
</template>`;
  }

  if (tab === 'angular') {
    const inner = o.rich
      ? `\n            <span class="vi-tooltip-rich-head">${dotHtml}<span class="vi-tooltip-title">${title}</span></span>\n            <span class="vi-tooltip-inner vi-tooltip-inner--rich"><span class="vi-tooltip-desc">${desc}</span></span>`
      : `\n            <span class="vi-tooltip-inner">${dotHtml}<span class="vi-tooltip-title">${title}</span></span>`;
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip-example',
  standalone: true,
  template: \`
    <span class="vi-tooltip-wrap" (mouseenter)="open.set(true)" (mouseleave)="open.set(false)">
      <button type="button" class="vi-btn vi-btn--secondary vi-btn--md">${triggerLabel}</button>
      @if (open()) {
        <span class="vi-tooltip-pos vi-tooltip-pos--${o.placement}">
          <span
            role="tooltip"
            class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size}${o.rich ? ' vi-tooltip--rich' : ''}"
            style="--vi-tt-outer-r: ${radiusCss}"
          >${inner}
          </span>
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
    const inner = o.rich
      ? `\n      <span class="vi-tooltip-rich-head">${dotHtml ? `\n        ${dotHtml}` : ''}\n        <span class="vi-tooltip-title">${title}</span>\n      </span>\n      <span class="vi-tooltip-inner vi-tooltip-inner--rich">\n        <span class="vi-tooltip-desc">${desc}</span>\n      </span>`
      : `\n      <span class="vi-tooltip-inner">${dotHtml ? `\n        ${dotHtml}` : ''}\n        <span class="vi-tooltip-title">${title}</span>\n      </span>`;
    return `<!-- Link packages/tooltips/vi-tooltip.css -->
<span class="vi-tooltip-wrap">
  <button type="button" class="vi-btn vi-btn--secondary vi-btn--md" aria-describedby="vi-tip-1">${triggerLabel}</button>
  <span class="vi-tooltip-pos vi-tooltip-pos--${o.placement}">
    <span
      id="vi-tip-1"
      role="tooltip"
      class="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size}${o.rich ? ' vi-tooltip--rich' : ''}"
      style="--vi-tt-outer-r: ${radiusCss}"
    >${inner}
    </span>
  </span>
</span>`;
  }

  if (tab === 'tailwind') {
    const outerCls =
      o.variant === 'outline'
        ? 'bg-zinc-100 border-zinc-900/[0.075] dark:bg-zinc-900 dark:border-white/[0.085]'
        : 'bg-zinc-950 border-white/[0.075]';
    const innerCls =
      o.variant === 'outline'
        ? 'bg-white border-zinc-900/[0.06] text-zinc-900 dark:bg-zinc-950 dark:border-white/[0.055] dark:text-zinc-100'
        : 'bg-zinc-800/80 border-white/[0.06] text-zinc-100';
    const sz = o.size === 'sm' ? 'px-3 py-1.5 text-[11.5px]' : o.size === 'lg' ? 'px-4 py-2.5 text-[13.5px]' : 'px-3.5 py-2 text-[12.5px]';
    const pos =
      o.placement === 'bottom'
        ? 'top-full mt-2.5 left-1/2 -translate-x-1/2'
        : o.placement === 'left'
          ? 'right-full mr-2.5 top-1/2 -translate-y-1/2'
          : o.placement === 'right'
            ? 'left-full ml-2.5 top-1/2 -translate-y-1/2'
            : 'bottom-full mb-2.5 left-1/2 -translate-x-1/2';
    const dotTw = o.indicator
      ? `<span class="inline-flex h-3 w-3 items-center justify-center rounded-full ${o.variant === 'outline' ? 'bg-zinc-900/10 dark:bg-white/10' : 'bg-white/12'}"><span class="h-1.5 w-1.5 rounded-full ${o.variant === 'outline' ? 'bg-zinc-600 dark:bg-zinc-400' : 'bg-zinc-200'}" /></span>`
      : '';

    return `<span class="relative inline-flex items-center">
  <button type="button">${triggerLabel}</button>
  <span role="tooltip" class="absolute z-50 ${pos} ${o.rich ? 'p-1.5 space-y-2 min-w-[232px]' : 'p-1'} ${rOuterTw} border ${outerCls}">
    ${
      o.rich
        ? `<span class="flex items-center gap-2 px-2.5 pt-1.5 pb-0.5 text-[13px] font-medium ${o.variant === 'outline' ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-100'}">${dotTw}${title}</span>
    <span class="block border ${rInnerTw} ${innerCls} px-3.5 py-2.5 text-xs leading-relaxed text-zinc-400">${desc}</span>`
        : `<span class="inline-flex items-center gap-2 border ${rInnerTw} ${innerCls} ${sz} font-medium whitespace-nowrap">${dotTw}${title}</span>`
    }
  </span>
</span>`;
  }

  const innerJsx = o.rich
    ? `\n            <span className="vi-tooltip-rich-head">${dotJsx ? `\n              ${dotJsx}` : ''}\n              <span className="vi-tooltip-title">${title}</span>\n            </span>\n            <span className="vi-tooltip-inner vi-tooltip-inner--rich">\n              <span className="vi-tooltip-desc">${desc}</span>\n            </span>`
    : `\n            <span className="vi-tooltip-inner">${dotJsx ? `\n              ${dotJsx}` : ''}\n              <span className="vi-tooltip-title">${title}</span>\n            </span>`;

  return `import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from './packages/motion';

export function TooltipMotion({ open }: { open: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <span className="vi-tooltip-pos vi-tooltip-pos--${o.placement}">
          <motion.span
            role="tooltip"
            className="vi-tooltip vi-tooltip--${o.variant} vi-tooltip--${o.size}${o.rich ? ' vi-tooltip--rich' : ''}"
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(4px)', y: ${o.placement === 'bottom' ? -6 : 6} }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(4px)', y: ${o.placement === 'bottom' ? -6 : 6}, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
          >${innerJsx}
          </motion.span>
        </span>
      )}
    </AnimatePresence>
  );
}`;
}
