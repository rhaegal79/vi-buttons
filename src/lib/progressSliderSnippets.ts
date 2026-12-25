import type {
  ProgressSize,
  ProgressTone,
  ProgressVariant,
  SliderMode,
  SliderSize,
  SliderStyle
} from '../../packages/progress-sliders';
import type { FrameworkTab } from './snippets';

export type PsComponentKind = 'progress' | 'slider';

export interface ProgressSliderSnippetOpts {
  component: PsComponentKind;
  // Progress
  progressVariant: ProgressVariant;
  progressSize: ProgressSize;
  progressTone: ProgressTone;
  progressValue: number;
  indeterminate: boolean;
  // Slider
  sliderMode: SliderMode;
  sliderStyle: SliderStyle;
  sliderSize: SliderSize;
  sliderValue: number;
  sliderRange: [number, number];
  showTicks: boolean;
  disabled: boolean;
  // Shared
  showLabel: boolean;
  showValue: boolean;
  radius: number;
}

export function buildProgressSliderSnippet(tab: FrameworkTab, o: ProgressSliderSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.radius === 9999
      ? 'rounded-full'
      : o.radius === 0
        ? 'rounded-none'
        : o.radius === 12
          ? 'rounded-xl'
          : 'rounded-lg';

  if (o.component === 'progress') {
    const labelText = 'Syncing design tokens';
    if (tab === 'react') {
      const props = [
        o.progressVariant !== 'linear' ? `variant="${o.progressVariant}"` : '',
        o.progressSize !== 'md' ? `size="${o.progressSize}"` : '',
        o.progressTone !== 'default' ? `tone="${o.progressTone}"` : '',
        o.indeterminate ? 'indeterminate' : `value={${o.progressValue}}`,
        o.showLabel ? `label="${labelText}"` : '',
        !o.showValue ? 'showValue={false}' : ''
      ]
        .filter(Boolean)
        .map((p) => `  ${p}`)
        .join('\n');

      return `import { ViProgress } from './packages/progress-sliders';

export function Example() {
  return (
    <ViProgress
${props}
    />
  );
}`;
    }

    if (tab === 'vue') {
      return `<template>
  <div
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"${o.indeterminate ? '' : `\n    aria-valuenow="${o.progressValue}"`}
    class="vi-progress vi-progress--${o.progressVariant} vi-progress--${o.progressSize}${o.progressTone !== 'default' ? ` vi-progress--${o.progressTone}` : ''}"
    style="--vi-ps-radius: ${radiusCss}"
  >${o.showLabel || (o.showValue && !o.indeterminate) ? `\n    <div class="vi-ps-meta">${o.showLabel ? `\n      <span class="vi-ps-label">${labelText}</span>` : ''}${o.showValue && !o.indeterminate ? `\n      <span class="vi-ps-value">${o.progressValue}%</span>` : ''}\n    </div>` : ''}
    <div class="vi-progress-track">
      <div class="vi-progress-fill${o.indeterminate ? ' vi-progress-fill--indeterminate' : ''}"${o.indeterminate ? '' : ` style="width: ${o.progressValue}%"`} />
    </div>
  </div>
</template>`;
    }

    if (tab === 'angular') {
      return `import { Component } from '@angular/core';

@Component({
  selector: 'app-progress-example',
  standalone: true,
  template: \`
    <div
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"${o.indeterminate ? '' : `\n      aria-valuenow="${o.progressValue}"`}
      class="vi-progress vi-progress--${o.progressVariant} vi-progress--${o.progressSize}${o.progressTone !== 'default' ? ` vi-progress--${o.progressTone}` : ''}"
      style="--vi-ps-radius: ${radiusCss}"
    >
      <div class="vi-progress-track">
        <div class="vi-progress-fill${o.indeterminate ? ' vi-progress-fill--indeterminate' : ''}"${o.indeterminate ? '' : ` style="width: ${o.progressValue}%"`}></div>
      </div>
    </div>
  \`
})
export class ProgressExampleComponent {}`;
    }

    if (tab === 'vanilla') {
      return `<!-- Link packages/progress-sliders/vi-progress-slider.css -->
<div
  role="progressbar"
  aria-label="${labelText}"
  aria-valuemin="0"
  aria-valuemax="100"${o.indeterminate ? '' : `\n  aria-valuenow="${o.progressValue}"`}
  class="vi-progress vi-progress--${o.progressVariant} vi-progress--${o.progressSize}${o.progressTone !== 'default' ? ` vi-progress--${o.progressTone}` : ''}"
  style="--vi-ps-radius: ${radiusCss}"
>${o.showLabel || (o.showValue && !o.indeterminate) ? `\n  <div class="vi-ps-meta">${o.showLabel ? `\n    <span class="vi-ps-label">${labelText}</span>` : ''}${o.showValue && !o.indeterminate ? `\n    <span class="vi-ps-value">${o.progressValue}%</span>` : ''}\n  </div>` : ''}
  <div class="vi-progress-track">
    <div class="vi-progress-fill${o.indeterminate ? ' vi-progress-fill--indeterminate' : ''}"${o.indeterminate ? '' : ` style="width: ${o.progressValue}%"`}></div>
  </div>
</div>`;
    }

    if (tab === 'tailwind') {
      const hCls = o.progressSize === 'sm' ? 'h-1' : o.progressSize === 'lg' ? 'h-2' : 'h-1.5';
      const toneCls =
        o.progressTone === 'success'
          ? 'bg-emerald-500'
          : o.progressTone === 'warning'
            ? 'bg-amber-500'
            : o.progressTone === 'danger'
              ? 'bg-red-500'
              : 'bg-zinc-950 dark:bg-zinc-50';
      return `<div class="flex flex-col gap-2 w-full">${o.showLabel || (o.showValue && !o.indeterminate) ? `\n  <div class="flex items-center justify-between text-xs font-semibold">${o.showLabel ? `\n    <span>${labelText}</span>` : ''}${o.showValue && !o.indeterminate ? `\n    <span class="tabular-nums text-zinc-500">${o.progressValue}%</span>` : ''}\n  </div>` : ''}
  <div class="w-full ${hCls} ${rTw} overflow-hidden bg-zinc-200 dark:bg-zinc-800">
    <div class="h-full ${toneCls} ${rTw} transition-[width] duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]" style="width: ${o.indeterminate ? 40 : o.progressValue}%" />
  </div>
</div>`;
    }

    return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_EASE } from './packages/motion';

export function ProgressMotion({ value }: { value: number }) {
  return (
    <div className="vi-progress vi-progress--${o.progressVariant} vi-progress--${o.progressSize}" style={{ '--vi-ps-radius': '${radiusCss}' } as React.CSSProperties}>
      <div className="vi-progress-track">
        <motion.div
          className="vi-progress-fill"
          initial={{ width: 0 }}
          animate={{ width: \`\${value}%\` }}
          transition={{ duration: VI_DURATION_ENTER, ease: VI_EASE }}
        />
      </div>
    </div>
  );
}`;
  }

  // Slider snippets
  const isRange = o.sliderMode === 'range';
  const sliderLabel = isRange ? 'Price range' : 'Opacity';
  const readout = isRange ? `${o.sliderRange[0]} - ${o.sliderRange[1]}` : `${o.sliderValue}`;

  if (tab === 'react') {
    const props = [
      isRange ? 'mode="range"' : '',
      o.sliderStyle !== 'filled' ? `variant="${o.sliderStyle}"` : '',
      o.sliderSize !== 'md' ? `size="${o.sliderSize}"` : '',
      isRange ? 'rangeValue={range}\n  onRangeChange={setRange}' : 'value={value}\n  onChange={setValue}',
      o.showLabel ? `label="${sliderLabel}"` : '',
      !o.showValue ? 'showValue={false}' : '',
      o.showTicks ? 'showTicks' : '',
      o.disabled ? 'disabled' : ''
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { useState } from 'react';
import { ViSlider } from './packages/progress-sliders';

export function Example() {
  ${isRange ? `const [range, setRange] = useState<[number, number]>([${o.sliderRange[0]}, ${o.sliderRange[1]}]);` : `const [value, setValue] = useState(${o.sliderValue});`}

  return (
    <ViSlider
${props}
    />
  );
}`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import { ref } from 'vue';
const ${isRange ? `range = ref([${o.sliderRange[0]}, ${o.sliderRange[1]}])` : `value = ref(${o.sliderValue})`};
</script>

<template>
  <ViSlider
    ${isRange ? 'mode="range" v-model:range-value="range"' : 'v-model="value"'}
    variant="${o.sliderStyle}"
    size="${o.sliderSize}"${o.showLabel ? `\n    label="${sliderLabel}"` : ''}${o.showTicks ? '\n    show-ticks' : ''}${o.disabled ? '\n    disabled' : ''}
  />
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-slider-example',
  standalone: true,
  template: \`
    <div class="vi-slider-field vi-slider-field--${o.sliderStyle} vi-slider-field--${o.sliderSize}" style="--vi-ps-radius: ${radiusCss}">
      <div class="vi-slider-root">
        <div class="vi-slider-track">
          <div class="vi-slider-range" style="left: ${isRange ? o.sliderRange[0] : 0}%; width: ${isRange ? o.sliderRange[1] - o.sliderRange[0] : o.sliderValue}%"></div>
        </div>
        <button type="button" role="slider" class="vi-slider-thumb" [style.left.%]="value()"></button>
      </div>
    </div>
  \`
})
export class SliderExampleComponent {
  value = signal(${o.sliderValue});
}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/progress-sliders/vi-progress-slider.css -->
<div
  class="vi-slider-field vi-slider-field--${o.sliderStyle} vi-slider-field--${o.sliderSize}"
  style="--vi-ps-radius: ${radiusCss}"${o.disabled ? '\n  data-disabled="true"' : ''}
>${o.showLabel || o.showValue ? `\n  <div class="vi-ps-meta">${o.showLabel ? `\n    <span class="vi-ps-label">${sliderLabel}</span>` : ''}${o.showValue ? `\n    <span class="vi-ps-value">${readout}</span>` : ''}\n  </div>` : ''}
  <div class="vi-slider-root"${o.disabled ? ' data-disabled="true"' : ''}>
    <div class="vi-slider-track">
      <div class="vi-slider-range" style="left: ${isRange ? o.sliderRange[0] : 0}%; width: ${isRange ? o.sliderRange[1] - o.sliderRange[0] : o.sliderValue}%"></div>
    </div>
    <button type="button" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${isRange ? o.sliderRange[0] : o.sliderValue}" class="vi-slider-thumb" style="left: ${isRange ? o.sliderRange[0] : o.sliderValue}%"></button>${isRange ? `\n    <button type="button" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${o.sliderRange[1]}" class="vi-slider-thumb" style="left: ${o.sliderRange[1]}%"></button>` : ''}
  </div>
</div>`;
  }

  if (tab === 'tailwind') {
    const hCls =
      o.sliderStyle === 'outline'
        ? o.sliderSize === 'sm' ? 'h-1.5' : o.sliderSize === 'lg' ? 'h-2.5' : 'h-2'
        : o.sliderSize === 'sm' ? 'h-5' : o.sliderSize === 'lg' ? 'h-9' : 'h-7';
    const trackBg =
      o.sliderStyle === 'outline'
        ? 'ring-1 ring-inset ring-zinc-500 bg-transparent'
        : 'bg-zinc-200 dark:bg-zinc-800 overflow-hidden';
    const thumbCls =
      o.sliderStyle === 'outline'
        ? o.sliderSize === 'sm' ? 'h-[18px] w-2.5' : o.sliderSize === 'lg' ? 'h-[26px] w-3.5' : 'h-[22px] w-3'
        : 'h-3 w-[3px]';
    return `<div class="flex flex-col gap-2 w-full">
  <div class="relative flex items-center h-9">
    <div class="relative w-full ${hCls} ${rTw} ${trackBg}">
      <div class="absolute inset-y-0 ${rTw} bg-zinc-950 dark:bg-zinc-50" style="left: ${isRange ? o.sliderRange[0] : 0}%; width: ${isRange ? o.sliderRange[1] - o.sliderRange[0] : o.sliderValue}%" />
    </div>
    <button type="button" role="slider" class="absolute ${o.sliderStyle === 'outline' ? `-translate-x-1/2 ${thumbCls} ${rTw} bg-white dark:bg-zinc-950 ring-2 ring-inset ring-zinc-950 dark:ring-zinc-50` : `-translate-x-2.5 ${thumbCls} rounded-full bg-white/80 dark:bg-zinc-950/80`}" style="left: ${isRange ? o.sliderRange[1] : o.sliderValue}%" />
  </div>
</div>`;
  }

  return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_EASE } from './packages/motion';

export function SliderThumbMotion({ pct }: { pct: number }) {
  return (
    <motion.button
      type="button"
      role="slider"
      className="vi-slider-thumb"
      animate={{ left: \`\${pct}%\` }}
      whileHover={{ scale: 1.1 }}
      transition={{ duration: VI_DURATION_ENTER, ease: VI_EASE }}
    />
  );
}`;
}
