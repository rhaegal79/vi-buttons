import type { ButtonGroupOrientation, ButtonGroupSize, ButtonGroupVariant } from '../../packages/button-groups';
import type { FrameworkTab } from './snippets';

export type GroupType = 'standard' | 'toggle' | 'multi' | 'pagination';

export interface GroupSnippetState {
  groupType: GroupType;
  size: ButtonGroupSize;
  variant: ButtonGroupVariant;
  orientation: ButtonGroupOrientation;
  showIcons: boolean;
  disabled: boolean;
  radius: number;
  page: number;
  totalPages: number;
  toggleValue: string;
  multiValues: string[];
}

export function buildGroupSnippet(tab: FrameworkTab, s: GroupSnippetState): string {
  const rClass =
    s.radius === 0 ? 'rounded-none' : s.radius === 8 ? 'rounded-lg' : s.radius === 12 ? 'rounded-xl' : 'rounded-full';
  const hClass =
    s.size === 'sm' ? 'h-8 px-3 text-xs' : s.size === 'md' ? 'h-10 px-3.5 text-sm' : s.size === 'lg' ? 'h-11 px-4 text-sm' : 'h-12 px-4.5 text-[15px]';
  const compName =
    s.groupType === 'standard'
      ? 'ButtonGroup'
      : s.groupType === 'toggle'
        ? 'ToggleButtonGroup'
        : s.groupType === 'multi'
          ? 'MultiSelectButtonGroup'
          : 'PaginationGroup';

  if (tab === 'react') {
    if (s.groupType === 'standard') {
      const iconProp = s.showIcons ? ', leadingIcon: <EditIcon />' : '';
      const iconProp2 = s.showIcons ? ', leadingIcon: <CopyIcon />' : '';
      const iconProp3 = s.showIcons ? ', leadingIcon: <TrashIcon />' : '';
      const dis = s.disabled ? ', disabled: true' : '';
      return `import { ButtonGroup } from './packages/button-groups';

<ButtonGroup
  orientation="${s.orientation}"
  size="${s.size}"
  variant="${s.variant}"
  items={[
    { id: 'edit', label: 'Edit'${iconProp}${dis} },
    { id: 'duplicate', label: 'Duplicate'${iconProp2}${dis} },
    { id: 'delete', label: 'Delete'${iconProp3}${dis} }
  ]}
/>`;
    }
    if (s.groupType === 'toggle') {
      const dis = s.disabled ? ', disabled: true' : '';
      return `import { useState } from 'react';
import { ToggleButtonGroup } from './packages/button-groups';

const [view, setView] = useState('${s.toggleValue}');

<ToggleButtonGroup
  size="${s.size}"
  variant="${s.variant}"
  value={view}
  onChange={setView}
  options={[
    { value: 'list', label: 'List'${dis} },
    { value: 'grid', label: 'Grid'${dis} },
    { value: 'board', label: 'Board'${dis} }
  ]}
/>`;
    }
    if (s.groupType === 'multi') {
      const dis = s.disabled ? ', disabled: true' : '';
      return `import { useState } from 'react';
import { MultiSelectButtonGroup } from './packages/button-groups';

const [formats, setFormats] = useState(${JSON.stringify(s.multiValues)});

<MultiSelectButtonGroup
  size="${s.size}"
  variant="${s.variant}"
  values={formats}
  onChange={setFormats}
  options={[
    { value: 'bold', label: 'Bold'${dis} },
    { value: 'italic', label: 'Italic'${dis} },
    { value: 'underline', label: 'Underline'${dis} }
  ]}
/>`;
    }
    return `import { useState } from 'react';
import { PaginationGroup } from './packages/button-groups';

const [page, setPage] = useState(${s.page});

<PaginationGroup
  page={page}
  totalPages={${s.totalPages}}
  onPageChange={setPage}
  size="${s.size}"
  variant="${s.variant}"${s.disabled ? '\n  disabled' : ''}
/>`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import { ref } from 'vue';
import { ${compName} } from './packages/vue/button-groups';

${s.groupType === 'pagination' ? `const page = ref(${s.page});` : s.groupType === 'toggle' ? `const view = ref('${s.toggleValue}');` : s.groupType === 'multi' ? `const formats = ref(${JSON.stringify(s.multiValues)});` : `// Connected ${s.orientation} action bar`}
</script>

<template>
  <${compName}
    variant="${s.variant}"
    size="${s.size}"${s.groupType === 'standard' ? `\n    orientation="${s.orientation}"` : ''}${s.groupType === 'pagination' ? `\n    v-model:page="page"\n    :total-pages="${s.totalPages}"` : s.groupType === 'toggle' ? `\n    v-model="view"` : s.groupType === 'multi' ? `\n    v-model="formats"` : ''}${s.disabled ? '\n    disabled' : ''}
  />
</template>`;
  }

  if (tab === 'angular') {
    const tag =
      s.groupType === 'standard'
        ? 'vi-button-group'
        : s.groupType === 'toggle'
          ? 'vi-toggle-group'
          : s.groupType === 'multi'
            ? 'vi-multi-select-group'
            : 'vi-pagination-group';
    return `import { Component } from '@angular/core';
import { ${compName}Component } from './packages/angular/button-groups';

@Component({
  standalone: true,
  imports: [${compName}Component],
  template: \`
    <${tag}
      variant="${s.variant}"
      size="${s.size}"${s.groupType === 'standard' ? `\n      orientation="${s.orientation}"` : ''}${s.groupType === 'pagination' ? `\n      [page]="${s.page}"\n      [totalPages]="${s.totalPages}"` : ''}${s.disabled ? '\n      [disabled]="true"' : ''}
    ></${tag}>
  \`
})
export class ExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    if (s.groupType === 'toggle') {
      return `<!-- Include packages/button-groups/vi-button-group.css -->
<!-- Set --vi-radius-default: ${s.radius}px -->
<div role="radiogroup" class="vi-seg-group vi-seg-group--${s.size} vi-seg-group--${s.variant}">
  <button type="button" role="radio" aria-checked="${s.toggleValue === 'list'}" class="vi-seg-item">List</button>
  <button type="button" role="radio" aria-checked="${s.toggleValue === 'grid'}" class="vi-seg-item">Grid</button>
  <button type="button" role="radio" aria-checked="${s.toggleValue === 'board'}" class="vi-seg-item">Board</button>
</div>`;
    }
    const labels =
      s.groupType === 'pagination'
        ? ['←', '1', '2', '…', String(s.totalPages), '→']
        : s.groupType === 'multi'
          ? ['Bold', 'Italic', 'Underline']
          : ['Edit', 'Duplicate', 'Delete'];
    return `<!-- Include packages/button-groups/vi-button-group.css -->
<!-- Set --vi-radius-default: ${s.radius}px -->
<div role="group" class="vi-bg-group vi-bg-group--${s.groupType === 'standard' ? s.orientation : 'horizontal'} vi-bg-group--${s.size} vi-bg-group--${s.variant}">
  ${labels.map((l) => `<button type="button" class="vi-bg-item"${s.disabled ? ' disabled' : ''}>${l}</button>`).join('\n  ')}
</div>`;
  }

  if (tab === 'framer') {
    return `// Paste into Framer Assets -> Code
<${compName}
  variant="${s.variant}"
  size="${s.size}"${s.groupType === 'standard' ? `\n  orientation="${s.orientation}"` : ''}${s.groupType === 'pagination' ? `\n  page={${s.page}}\n  totalPages={${s.totalPages}}` : ''}
  radius={${s.radius}}
  disabled={${s.disabled}}
/>`;
  }

  // Tailwind
  const dirClass = s.orientation === 'vertical' && s.groupType === 'standard' ? 'flex-col divide-y' : 'flex-row divide-x';
  const variantClass =
    s.variant === 'floating'
      ? 'bg-[var(--vi-bg-surface)] border-[var(--vi-border-default)] shadow-lg'
      : s.variant === 'glass'
        ? 'bg-[var(--vi-bg-surface)]/70 backdrop-blur-md border-[var(--vi-border-default)]'
        : 'bg-[var(--toggle-track-bg)] border-transparent';

  const labels =
    s.groupType === 'pagination'
      ? ['←', String(s.page), '…', String(s.totalPages), '→']
      : s.groupType === 'toggle'
        ? ['List', 'Grid', 'Board']
        : s.groupType === 'multi'
          ? ['Bold', 'Italic', 'Underline']
          : ['Edit', 'Duplicate', 'Delete'];

  return `<!-- Vi ${compName} (Tailwind + Semantic Tokens) -->
<div role="group" class="inline-flex overflow-hidden border ${dirClass} divide-[var(--vi-border-default)] ${rClass} ${variantClass}">
  ${labels
    .map((lbl) => `<button type="button"${s.disabled ? ' disabled' : ''} class="${hClass} font-semibold hover:bg-[var(--vi-bg-surface-hover)]">${lbl}</button>`)
    .join('\n  ')}
</div>`;
}
