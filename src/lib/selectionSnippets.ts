import type { SelectionCardStyle, SelectionSize } from '../../packages/selection';
import type { FrameworkTab } from './snippets';

export type SelectionKind = 'checkbox' | 'radio' | 'checkbox-card' | 'radio-card';

export interface SelectionSnippetState {
  kind: SelectionKind;
  cardStyle: SelectionCardStyle;
  size: SelectionSize;
  radius: number;
  showDescription: boolean;
  indeterminate: boolean;
  horizontal: boolean;
  error: boolean;
  disabled: boolean;
}

export function buildSelectionSnippet(tab: FrameworkTab, s: SelectionSnippetState): string {
  const isCard = s.kind === 'checkbox-card' || s.kind === 'radio-card';
  const isRadio = s.kind === 'radio' || s.kind === 'radio-card';
  const label = isCard ? 'Pro workspace' : 'Enable design tokens';
  const desc = isCard
    ? 'Unlimited tokens, live sync, and shared libraries.'
    : 'Sync color and spacing tokens across platforms.';
  const errMsg = isCard ? 'Selection required to continue.' : 'Please select an option to continue.';
  const clampedR = isCard ? Math.min(s.radius, 20) : s.radius;
  const radiusCss = clampedR === 9999 ? '9999px' : `${clampedR}px`;

  const emitStyle = isCard || s.cardStyle === 'outline';

  if (tab === 'react') {
    if (!isRadio) {
      return `import { ViCheckbox } from './packages/selection';

<ViCheckbox
  size="${s.size}"${isCard ? '\n  variant="card"' : ''}${emitStyle ? `\n  cardStyle="${s.cardStyle}"` : ''}
  label="${label}"${s.showDescription ? `\n  description="${desc}"` : ''}${s.indeterminate && !isCard ? '\n  indeterminate' : ''}${s.error ? `\n  error\n  errorText="${errMsg}"` : ''}${s.disabled ? '\n  disabled' : ''}
/>`;
    }
    return `import { ViRadio, ViRadioGroup } from './packages/selection';

<ViRadioGroup
  defaultValue="pro"
  size="${s.size}"${isCard ? '\n  variant="card"' : ''}${emitStyle ? `\n  cardStyle="${s.cardStyle}"` : ''}${s.horizontal && !isCard ? '\n  orientation="horizontal"' : ''}${s.error ? `\n  error\n  errorText="${errMsg}"` : ''}${s.disabled ? '\n  disabled' : ''}
>
  <ViRadio value="starter" label="Starter"${s.showDescription ? '\n    description="Core components and tokens."' : ''} />
  <ViRadio value="pro" label="Pro workspace"${s.showDescription ? `\n    description="${desc}"` : ''} />
</ViRadioGroup>`;
  }

  if (tab === 'vue') {
    if (!isRadio) {
      return `<script setup lang="ts">
import { ref } from 'vue';
import ViCheckbox from './packages/vue/ViCheckbox.vue';

const enabled = ref(true);
</script>

<template>
  <ViCheckbox
    v-model="enabled"
    size="${s.size}"${isCard ? '\n    variant="card"' : ''}${emitStyle ? `\n    card-style="${s.cardStyle}"` : ''}
    label="${label}"${s.showDescription ? `\n    description="${desc}"` : ''}${s.indeterminate && !isCard ? '\n    indeterminate' : ''}${s.disabled ? '\n    disabled' : ''}
  />
</template>`;
    }
    return `<script setup lang="ts">
import { ref } from 'vue';
import { ViRadio, ViRadioGroup } from './packages/vue/ViRadio.vue';

const plan = ref('pro');
</script>

<template>
  <ViRadioGroup v-model="plan" size="${s.size}"${isCard ? '\n    variant="card"' : ''}${emitStyle ? `\n    card-style="${s.cardStyle}"` : ''}${s.disabled ? '\n    disabled' : ''}>
    <ViRadio value="starter" label="Starter" />
    <ViRadio value="pro" label="Pro workspace" />
  </ViRadioGroup>
</template>`;
  }

  if (tab === 'angular') {
    const comp = isRadio ? 'ViRadioGroupComponent, ViRadioComponent' : 'ViCheckboxComponent';
    return `import { Component } from '@angular/core';
import { ${comp} } from './packages/angular/${isRadio ? 'vi-radio' : 'vi-checkbox'}.component';

@Component({
  standalone: true,
  imports: [${comp}],
  template: \`${
    isRadio
      ? `
    <vi-radio-group size="${s.size}"${isCard ? ' variant="card"' : ''}${emitStyle ? ` cardStyle="${s.cardStyle}"` : ''}${s.disabled ? ' [disabled]="true"' : ''}>
      <vi-radio value="starter" label="Starter"></vi-radio>
      <vi-radio value="pro" label="Pro workspace"></vi-radio>
    </vi-radio-group>`
      : `
    <vi-checkbox
      size="${s.size}"${isCard ? '\n      variant="card"' : ''}${emitStyle ? `\n      cardStyle="${s.cardStyle}"` : ''}
      label="${label}"${s.showDescription ? `\n      description="${desc}"` : ''}${s.disabled ? '\n      [disabled]="true"' : ''}
    ></vi-checkbox>`
  }
  \`
})
export class ExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    const rootCls = isCard
      ? `vi-sel-card vi-sel-card--${s.cardStyle} vi-sel-card--${s.size}`
      : `vi-sel-item vi-sel-item--${s.cardStyle} vi-sel-item--${s.size}`;
    const ctrl = isRadio
      ? `<span class="vi-radio-ring vi-radio-ring--${s.size}"><span class="vi-radio-dot"></span></span>`
      : `<span class="vi-cb-box vi-cb-box--${s.size}"><svg viewBox="0 0 16 16"></svg></span>`;
    return `<!-- Include packages/selection/vi-selection.css -->
<!-- Set --vi-radius-default: ${radiusCss} -->
<label class="${rootCls}"${s.disabled ? ' data-disabled="true"' : ''}${s.error ? ' data-invalid="true"' : ''}>
  <input class="vi-sel-native" type="${isRadio ? 'radio' : 'checkbox'}"${s.disabled ? ' disabled' : ''} />
  <span class="vi-sel-ctrl-wrap">${ctrl}</span>
  <span class="vi-sel-copy">
    <span class="vi-sel-label">${label}</span>${s.showDescription ? `\n    <span class="vi-sel-desc">${s.error ? errMsg : desc}</span>` : ''}
  </span>
</label>`;
  }

  if (tab === 'tailwind') {
    const boxSz = s.size === 'sm' ? 'h-4 w-4' : s.size === 'md' ? 'h-5 w-5' : 'h-6 w-6';
    const rCls = s.radius === 0
      ? 'rounded-none'
      : s.radius === 8
        ? 'rounded'
        : s.radius === 12
          ? 'rounded-md'
          : 'rounded-full';
    const cardCls = isCard
      ? `p-4 rounded-[20px] border ${s.cardStyle === 'filled' ? 'bg-zinc-100 dark:bg-zinc-900 border-transparent' : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800'}`
      : '';
    return `<!-- Vi ${isRadio ? 'Radio' : 'Checkbox'} (Tailwind) -->
<label class="inline-flex items-start gap-2.5 cursor-pointer ${cardCls}">
  <span class="${boxSz} ${rCls} border border-zinc-400 dark:border-zinc-600 flex items-center justify-center"></span>
  <span class="flex flex-col gap-0.5">
    <span class="text-sm font-semibold">${label}</span>${s.showDescription ? `\n    <span class="text-xs text-zinc-500">${desc}</span>` : ''}
  </span>
</label>`;
  }

  return `// Paste into Framer Assets -> Code
<${isRadio ? 'ViRadioGroup' : 'ViCheckbox'}
  size="${s.size}"${isCard ? '\n  variant="card"' : ''}${emitStyle ? `\n  cardStyle="${s.cardStyle}"` : ''}
  label="${label}"${s.showDescription ? `\n  description="${desc}"` : ''}
  radius={${clampedR}}
  error={${s.error}}
  disabled={${s.disabled}}
/>`;
}
