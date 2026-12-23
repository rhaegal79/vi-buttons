import type { ButtonGroupOrientation, ButtonGroupSize, ButtonGroupVariant } from '../../packages/button-groups';

export type GroupType = 'standard' | 'toggle' | 'multi' | 'pagination';
export type GroupCodeTab = 'react' | 'tailwind';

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

export function buildGroupSnippet(tab: GroupCodeTab, s: GroupSnippetState): string {
  const rClass =
    s.radius === 0 ? 'rounded-none' : s.radius === 8 ? 'rounded-lg' : s.radius === 12 ? 'rounded-xl' : 'rounded-full';
  const hClass = s.size === 'sm' ? 'h-8 px-3 text-xs' : s.size === 'md' ? 'h-10 px-3.5 text-sm' : 'h-11 px-4 text-sm';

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
      const ic1 = s.showIcons ? ', icon: <ListIcon />' : '';
      const ic2 = s.showIcons ? ', icon: <GridIcon />' : '';
      const ic3 = s.showIcons ? ', icon: <ColumnsIcon />' : '';
      const dis = s.disabled ? ', disabled: true' : '';
      return `import { useState } from 'react';
import { ToggleButtonGroup } from './packages/button-groups';

const [view, setView] = useState('${s.toggleValue}');

<ToggleButtonGroup
  size="${s.size}"
  value={view}
  onChange={setView}
  options={[
    { value: 'list', label: 'List'${ic1}${dis} },
    { value: 'grid', label: 'Grid'${ic2}${dis} },
    { value: 'board', label: 'Board'${ic3}${dis} }
  ]}
/>`;
    }

    if (s.groupType === 'multi') {
      const vals = JSON.stringify(s.multiValues);
      const ic1 = s.showIcons ? ', icon: <BoldIcon />' : '';
      const ic2 = s.showIcons ? ', icon: <ItalicIcon />' : '';
      const ic3 = s.showIcons ? ', icon: <UnderlineIcon />' : '';
      const dis = s.disabled ? ', disabled: true' : '';
      return `import { useState } from 'react';
import { MultiSelectButtonGroup } from './packages/button-groups';

const [formats, setFormats] = useState(${vals});

<MultiSelectButtonGroup
  size="${s.size}"
  variant="${s.variant === 'ghost' ? 'secondary' : s.variant}"
  values={formats}
  onChange={setFormats}
  options={[
    { value: 'bold', label: 'Bold'${ic1}${dis} },
    { value: 'italic', label: 'Italic'${ic2}${dis} },
    { value: 'underline', label: 'Underline'${ic3}${dis} }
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
  variant="${s.variant === 'ghost' ? 'secondary' : s.variant}"
/>`;
  }

  // Tailwind / CSS output
  const dirClass = s.orientation === 'vertical' && s.groupType === 'standard' ? 'flex-col divide-y' : 'flex-row divide-x';
  const variantClass =
    s.variant === 'outline'
      ? 'bg-transparent border-[var(--vi-border-strong)]'
      : s.variant === 'ghost'
        ? 'bg-transparent border-transparent'
        : 'bg-[var(--vi-bg-surface)] border-[var(--vi-border-default)]';

  if (s.groupType === 'toggle') {
    return `<!-- Vi ToggleButtonGroup (Tailwind + Semantic Tokens) -->
<div role="radiogroup" class="inline-flex items-center gap-0.5 p-[3px] ${rClass} bg-[var(--vi-bg-tertiary)] border border-[var(--vi-border-default)]">
  <button role="radio" aria-checked="${s.toggleValue === 'list'}" class="${hClass} ${rClass} font-semibold bg-[var(--vi-bg-surface)] text-[var(--vi-text-primary)]">
    List
  </button>
  <button role="radio" aria-checked="${s.toggleValue === 'grid'}" class="${hClass} ${rClass} font-medium text-[var(--vi-text-disabled)]">
    Grid
  </button>
  <button role="radio" aria-checked="${s.toggleValue === 'board'}" class="${hClass} ${rClass} font-medium text-[var(--vi-text-disabled)]">
    Board
  </button>
</div>`;
  }

  if (s.groupType === 'pagination') {
    return `<!-- Vi PaginationGroup (Tailwind + Semantic Tokens) -->
<nav aria-label="Pagination">
  <div class="inline-flex overflow-hidden border divide-x divide-[var(--vi-border-default)] ${rClass} ${variantClass}">
    <button aria-label="Previous page"${s.page <= 1 ? ' disabled' : ''} class="${hClass} text-[var(--vi-text-primary)]">←</button>
    <button aria-current="page" class="${hClass} bg-[var(--vi-bg-brand)] text-[var(--vi-text-on-brand)] font-semibold">${s.page}</button>
    <span class="${hClass} inline-flex items-center text-[var(--vi-text-disabled)]">…</span>
    <button class="${hClass} text-[var(--vi-text-primary)]">${s.totalPages}</button>
    <button aria-label="Next page"${s.page >= s.totalPages ? ' disabled' : ''} class="${hClass} text-[var(--vi-text-primary)]">→</button>
  </div>
</nav>`;
  }

  const labels = s.groupType === 'multi' ? ['Bold', 'Italic', 'Underline'] : ['Edit', 'Duplicate', 'Delete'];
  return `<!-- Vi ${s.groupType === 'multi' ? 'MultiSelectButtonGroup' : 'ButtonGroup'} (Tailwind + Semantic Tokens) -->
<div role="group" class="inline-flex overflow-hidden border ${dirClass} divide-[var(--vi-border-default)] ${rClass} ${variantClass}">
  ${labels
    .map((lbl) => `<button type="button"${s.disabled ? ' disabled' : ''} class="${hClass} font-semibold text-[var(--vi-text-primary)] hover:bg-[var(--vi-bg-surface-hover)]">${lbl}</button>`)
    .join('\n  ')}
</div>`;
}
