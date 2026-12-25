import type {
  ScrollFieldSize,
  ScrollFieldVariant
} from '../../packages/scroll-fields';
import type { FrameworkTab } from './snippets';

export type ScrollHandleMode = 'vertical' | 'horizontal' | 'area';

export interface ScrollFieldSnippetOpts {
  mode: ScrollHandleMode;
  variant: ScrollFieldVariant;
  size: ScrollFieldSize;
  radius: number;
  showTrack: boolean;
  autoHide: boolean;
  disabled: boolean;
}

export function buildScrollFieldSnippet(tab: FrameworkTab, o: ScrollFieldSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const trackCls = o.showTrack ? ' vi-sb--track' : '';
  const areaTrackCls = o.showTrack ? ' vi-sa--track' : '';
  const hideCls = o.autoHide ? ' vi-sa--autohide' : '';
  const isArea = o.mode === 'area';

  if (tab === 'react') {
    if (isArea) {
      const props = [
        'orientation="vertical"',
        o.variant !== 'filled' ? `variant="${o.variant}"` : '',
        o.size !== 'md' ? `size="${o.size}"` : '',
        'inset={14}',
        o.showTrack ? 'showTrack' : '',
        o.autoHide ? 'autoHide' : '',
        'maxHeight={168}'
      ]
        .filter(Boolean)
        .map((p) => `  ${p}`)
        .join('\n');

      return `import { ViScrollArea } from './packages/scroll-fields';

export function Example() {
  return (
    <div className="rounded-[20px]">
      <ViScrollArea
${props}
      >
        {/* Scrollable content */}
      </ViScrollArea>
    </div>
  );
}`;
    }

    const props = [
      `orientation="${o.mode}"`,
      o.variant !== 'filled' ? `variant="${o.variant}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      !o.showTrack ? 'showTrack={false}' : '',
      o.disabled ? 'disabled' : '',
      `length={${o.mode === 'vertical' ? 168 : 220}}`,
      'value={pos}',
      'onChange={setPos}'
    ]
      .filter(Boolean)
      .map((p) => `      ${p}`)
      .join('\n');

    return `import { useState } from 'react';
import { ViScrollbar } from './packages/scroll-fields';

export function Example() {
  const [pos, setPos] = useState(0.25);

  return (
    <ViScrollbar
${props}
    />
  );
}`;
  }

  if (tab === 'vue') {
    if (isArea) {
      return `<template>
  <div class="rounded-[20px] overflow-hidden">
    <div class="vi-sa vi-sa--${o.variant} vi-sa--${o.size} vi-sa--vertical${areaTrackCls}${hideCls}" style="--vi-sa-inset: 14px; --vi-sb-r: ${radiusCss}">
      <div class="vi-sa-viewport" style="max-height: 168px" tabindex="0">
        <!-- Scrollable content -->
      </div>
    </div>
  </div>
</template>`;
    }
    return `<template>
  <div
    role="scrollbar"
    class="vi-sb vi-sb--${o.mode} vi-sb--${o.variant} vi-sb--${o.size}${trackCls}"
    style="--vi-sb-r: ${radiusCss}; ${o.mode === 'vertical' ? 'height: 168px' : 'width: 220px'}"
  >
    <div class="vi-sb-thumb" />
  </div>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component } from '@angular/core';

@Component({
  selector: 'app-scrollbar-example',
  standalone: true,
  template: \`
    ${
      isArea
        ? `<div class="vi-sa vi-sa--${o.variant} vi-sa--${o.size} vi-sa--vertical${areaTrackCls}${hideCls}" style="--vi-sa-inset: 14px; --vi-sb-r: ${radiusCss}"><div class="vi-sa-viewport" style="max-height: 168px"></div></div>`
        : `<div role="scrollbar" class="vi-sb vi-sb--${o.mode} vi-sb--${o.variant} vi-sb--${o.size}${trackCls}" style="--vi-sb-r: ${radiusCss}; ${o.mode === 'vertical' ? 'height: 168px' : 'width: 220px'}"><div class="vi-sb-thumb"></div></div>`
    }
  \`
})
export class ScrollbarExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/scroll-fields/vi-scroll-area.css -->
${
  isArea
    ? `<div class="vi-sa vi-sa--${o.variant} vi-sa--${o.size} vi-sa--vertical${areaTrackCls}${hideCls}" style="--vi-sa-inset: 14px; --vi-sb-r: ${radiusCss}">\n  <div class="vi-sa-viewport" style="max-height: 168px" tabindex="0">\n    <!-- Scrollable content -->\n  </div>\n</div>`
    : `<div role="scrollbar" class="vi-sb vi-sb--${o.mode} vi-sb--${o.variant} vi-sb--${o.size}${trackCls}" style="--vi-sb-r: ${radiusCss}; ${o.mode === 'vertical' ? 'height: 168px' : 'width: 220px'}">\n  <div class="vi-sb-thumb"></div>\n</div>`
}`;
  }

  if (tab === 'tailwind') {
    const thick = o.size === 'sm' ? 'w-1' : o.size === 'lg' ? 'w-2' : 'w-1.5';
    const rTw = o.radius === 0 ? 'rounded-none' : o.radius === 9999 ? 'rounded-full' : 'rounded';
    const thumbCls =
      o.variant === 'outline'
        ? 'bg-zinc-950 border border-zinc-500 dark:bg-zinc-950 dark:border-zinc-500'
        : 'bg-zinc-900/25 hover:bg-zinc-900/45 dark:bg-white/20 dark:hover:bg-white/40';
    return `<div class="relative ${o.mode === 'horizontal' ? 'h-3 w-56' : 'h-42 w-3'} ${rTw} ${o.showTrack ? 'bg-zinc-500/10' : ''}">
  <div class="absolute ${o.mode === 'horizontal' ? 'top-1/2 -translate-y-1/2 left-6 h-1.5 w-20' : `left-1/2 -translate-x-1/2 top-6 ${thick} h-16`} ${rTw} ${thumbCls}" />
</div>`;
  }

  return `import { useState } from 'react';
import { ViScrollbar } from './packages/scroll-fields';

export function ScrollbarMotion() {
  const [pos, setPos] = useState(0.25);

  return (
    <ViScrollbar
      orientation="${o.mode === 'area' ? 'vertical' : o.mode}"
      variant="${o.variant}"
      size="${o.size}"
      value={pos}
      onChange={setPos}
    />
  );
}`;
}
