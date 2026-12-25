import type {
  ScrollFieldSize,
  ScrollFieldVariant,
  ScrollOrientation
} from '../../packages/scroll-fields';
import type { FrameworkTab } from './snippets';

export interface ScrollFieldSnippetOpts {
  orientation: ScrollOrientation;
  variant: ScrollFieldVariant;
  size: ScrollFieldSize;
  radius: number;
  fade: boolean;
  showTrack: boolean;
  autoHide: boolean;
}

export function buildScrollFieldSnippet(tab: FrameworkTab, o: ScrollFieldSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.radius === 0
      ? 'rounded-none'
      : o.radius === 8
        ? 'rounded-lg'
        : o.radius === 12
          ? 'rounded-xl'
          : 'rounded-2xl';
  const trackCls = o.showTrack ? ' vi-sa--track' : '';
  const hideCls = o.autoHide ? ' vi-sa--autohide' : '';

  if (tab === 'react') {
    const props = [
      o.orientation !== 'vertical' ? `orientation="${o.orientation}"` : '',
      o.variant !== 'filled' ? `variant="${o.variant}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      !o.fade ? 'fade={false}' : '',
      o.showTrack ? 'showTrack' : '',
      o.autoHide ? 'autoHide' : '',
      'maxHeight={184}'
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { ViScrollArea } from './packages/scroll-fields';

export function Example() {
  return (
    <ViScrollArea
${props}
    >
      {/* Scrollable content */}
    </ViScrollArea>
  );
}`;
  }

  if (tab === 'vue') {
    return `<template>
  <div
    class="vi-sa vi-sa--${o.variant} vi-sa--${o.size} vi-sa--${o.orientation}${trackCls}${hideCls}"
    style="--vi-sa-radius: ${radiusCss}"
  >
    <div class="vi-sa-viewport" style="max-height: 184px" tabindex="0">
      <div class="vi-sa-content">
        <!-- Scrollable content -->
      </div>
    </div>${o.fade ? '\n    <span class="vi-sa-fade vi-sa-fade--top" aria-hidden="true" />\n    <span class="vi-sa-fade vi-sa-fade--bottom" aria-hidden="true" />' : ''}
  </div>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component } from '@angular/core';

@Component({
  selector: 'app-scroll-field-example',
  standalone: true,
  template: \`
    <div
      class="vi-sa vi-sa--${o.variant} vi-sa--${o.size} vi-sa--${o.orientation}${trackCls}${hideCls}"
      style="--vi-sa-radius: ${radiusCss}"
    >
      <div class="vi-sa-viewport" style="max-height: 184px" tabindex="0">
        <div class="vi-sa-content">
          <!-- Scrollable content -->
        </div>
      </div>
    </div>
  \`
})
export class ScrollFieldExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/scroll-fields/vi-scroll-area.css -->
<div
  class="vi-sa vi-sa--${o.variant} vi-sa--${o.size} vi-sa--${o.orientation}${trackCls}${hideCls}"
  style="--vi-sa-radius: ${radiusCss}"
  role="region"
  aria-label="Scrollable region"
>
  <div class="vi-sa-viewport" style="max-height: 184px" tabindex="0">
    <div class="vi-sa-content">
      <!-- Scrollable content -->
    </div>
  </div>${o.fade ? '\n  <span class="vi-sa-fade vi-sa-fade--top" aria-hidden="true"></span>\n  <span class="vi-sa-fade vi-sa-fade--bottom" aria-hidden="true"></span>' : ''}
</div>`;
  }

  if (tab === 'tailwind') {
    const surface =
      o.variant === 'outline'
        ? 'bg-white border-[1.5px] border-zinc-300 dark:bg-zinc-950 dark:border-zinc-700'
        : 'bg-zinc-100 border border-zinc-900/[0.07] dark:bg-zinc-900 dark:border-white/[0.07]';
    const ov =
      o.orientation === 'horizontal'
        ? 'overflow-x-auto overflow-y-hidden'
        : o.orientation === 'both'
          ? 'overflow-auto'
          : 'overflow-y-auto overflow-x-hidden';
    return `<div class="relative ${rTw} ${surface} overflow-hidden">
  <div class="max-h-[184px] ${ov} p-3">
    <!-- Scrollable content -->
  </div>${o.fade ? '\n  <span class="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-zinc-900 to-transparent" />' : ''}
</div>`;
  }

  return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_EASE } from './packages/motion';
import { ViScrollArea } from './packages/scroll-fields';

export function ScrollFieldMotion() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
    >
      <ViScrollArea
        orientation="${o.orientation}"
        variant="${o.variant}"
        size="${o.size}"${!o.fade ? '\n        fade={false}' : ''}${o.showTrack ? '\n        showTrack' : ''}${o.autoHide ? '\n        autoHide' : ''}
        maxHeight={184}
      >
        {/* Scrollable content */}
      </ViScrollArea>
    </motion.div>
  );
}`;
}
