import type {
  ChipGroupMode,
  ChipSize,
  ChipVariant,
  TagSize,
  TagTone,
  TagVariant
} from '../../packages/tags-chips';
import type { FrameworkTab } from './snippets';

export type TcComponentKind = 'tag' | 'chip';

export interface TagChipSnippetOpts {
  component: TcComponentKind;
  // Tag
  tagVariant: TagVariant;
  tagTone: TagTone;
  tagSize: TagSize;
  showDot: boolean;
  // Chip
  chipVariant: ChipVariant;
  chipMode: ChipGroupMode;
  chipSize: ChipSize;
  selected: boolean;
  showCount: boolean;
  // Shared
  showIcon: boolean;
  removable: boolean;
  disabled: boolean;
  radius: number;
}

export function buildTagChipSnippet(tab: FrameworkTab, o: TagChipSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.radius === 9999
      ? 'rounded-full'
      : o.radius === 0
        ? 'rounded-none'
        : o.radius === 12
          ? 'rounded-xl'
          : 'rounded-lg';

  if (o.component === 'tag') {
    if (tab === 'react') {
      const props = [
        o.tagVariant !== 'soft' ? `variant="${o.tagVariant}"` : '',
        o.tagSize !== 'md' ? `size="${o.tagSize}"` : '',
        o.tagTone !== 'neutral' ? `tone="${o.tagTone}"` : '',
        o.showDot ? 'dot' : '',
        o.showIcon ? 'leadingIcon={<TagIcon />}' : '',
        o.removable ? 'removable\n  onRemove={() => console.log("removed")}' : '',
        o.disabled ? 'disabled' : ''
      ]
        .filter(Boolean)
        .map((p) => `  ${p}`)
        .join('\n');

      return `import { ViTag } from './packages/tags-chips';

export function Example() {
  return (
    <ViTag${props ? `\n${props}\n    ` : ''}>Design System</ViTag>
  );
}`;
    }

    if (tab === 'vue') {
      return `<template>
  <span
    class="vi-tag vi-tag--${o.tagVariant} vi-tag--${o.tagSize} vi-tag--${o.tagTone}${o.removable ? ' vi-tag--removable' : ''}"
    style="--vi-tc-radius: ${radiusCss}"${o.disabled ? '\n    data-disabled="true"' : ''}
  >${o.showDot ? '\n    <span class="vi-tc-dot" aria-hidden="true" />' : ''}
    <span class="vi-tc-label">Design System</span>${o.removable ? '\n    <button type="button" class="vi-tc-remove" aria-label="Remove tag" @click="remove">x</button>' : ''}
  </span>
</template>`;
    }

    if (tab === 'angular') {
      return `import { Component } from '@angular/core';

@Component({
  selector: 'app-tag-example',
  standalone: true,
  template: \`
    <span
      class="vi-tag vi-tag--${o.tagVariant} vi-tag--${o.tagSize} vi-tag--${o.tagTone}${o.removable ? ' vi-tag--removable' : ''}"
      style="--vi-tc-radius: ${radiusCss}"${o.disabled ? '\n      data-disabled="true"' : ''}
    >
      <span class="vi-tc-label">Design System</span>
    </span>
  \`
})
export class TagExampleComponent {}`;
    }

    if (tab === 'vanilla') {
      return `<!-- Link packages/tags-chips/vi-tag-chip.css -->
<span
  class="vi-tag vi-tag--${o.tagVariant} vi-tag--${o.tagSize} vi-tag--${o.tagTone}${o.removable ? ' vi-tag--removable' : ''}"
  style="--vi-tc-radius: ${radiusCss}"${o.disabled ? '\n  data-disabled="true"' : ''}
>${o.showDot ? '\n  <span class="vi-tc-dot" aria-hidden="true"></span>' : ''}
  <span class="vi-tc-label">Design System</span>${o.removable ? '\n  <button type="button" class="vi-tc-remove" aria-label="Remove Design System">x</button>' : ''}
</span>`;
    }

    if (tab === 'tailwind') {
      const sz = o.tagSize === 'sm' ? 'px-2 py-1 text-[11.5px]' : o.tagSize === 'lg' ? 'px-3 py-2 text-[13.5px]' : 'px-2.5 py-1.5 text-[12.5px]';
      const toneCls =
        o.tagVariant === 'outline'
          ? o.tagTone === 'success' ? 'border border-emerald-500 text-emerald-600 dark:text-emerald-400'
            : o.tagTone === 'warning' ? 'border border-amber-500 text-amber-600 dark:text-amber-400'
              : o.tagTone === 'danger' ? 'border border-red-500 text-red-600 dark:text-red-400'
                : 'border border-zinc-400 dark:border-zinc-600 text-zinc-900 dark:text-zinc-100'
          : o.tagVariant === 'filled'
            ? o.tagTone === 'success' ? 'bg-emerald-600 text-white'
              : o.tagTone === 'warning' ? 'bg-amber-600 text-white'
                : o.tagTone === 'danger' ? 'bg-red-600 text-white'
                  : 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
            : 'bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100';
      return `<span class="inline-flex items-center gap-1.5 ${sz} ${rTw} font-medium ${toneCls}">${o.showDot ? '\n  <span class="h-1.5 w-1.5 rounded-full bg-current" />' : ''}
  Design System
</span>`;
    }

    return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from './packages/motion';

export function TagMotion({ children }: { children: React.ReactNode }) {
  return (
    <motion.span
      layout="position"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
      exit={{ opacity: 0, scale: 0.88, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
      className="vi-tag vi-tag--${o.tagVariant} vi-tag--${o.tagSize} vi-tag--${o.tagTone}"
    >
      {children}
    </motion.span>
  );
}`;
  }

  // Chip snippets
  if (tab === 'react') {
    const props = [
      o.chipVariant !== 'filled' ? `variant="${o.chipVariant}"` : '',
      o.chipSize !== 'md' ? `size="${o.chipSize}"` : '',
      `selected={selected}`,
      `onSelectedChange={setSelected}`,
      o.showIcon ? 'leadingIcon={<FilterIcon />}' : '',
      o.showCount ? 'count={12}' : '',
      o.removable ? 'removable\n  onRemove={() => console.log("removed")}' : '',
      o.disabled ? 'disabled' : ''
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { useState } from 'react';
import { ViChip } from './packages/tags-chips';

export function Example() {
  const [selected, setSelected] = useState(${o.selected});

  return (
    <ViChip
${props}
    >
      Components
    </ViChip>
  );
}`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import { ref } from 'vue';
const selected = ref(${o.selected});
</script>

<template>
  <button
    type="button"
    class="vi-chip vi-chip--${o.chipVariant} vi-chip--${o.chipSize}"
    style="--vi-tc-radius: ${radiusCss}"
    :aria-pressed="selected"
    :data-selected="selected || undefined"
    :disabled="${o.disabled}"
    @click="selected = !selected"
  >
    <span class="vi-tc-label">Components</span>${o.showCount ? '\n    <span class="vi-chip-count">12</span>' : ''}
  </button>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-chip-example',
  standalone: true,
  template: \`
    <button
      type="button"
      class="vi-chip vi-chip--${o.chipVariant} vi-chip--${o.chipSize}"
      style="--vi-tc-radius: ${radiusCss}"
      [attr.aria-pressed]="selected()"
      [attr.data-selected]="selected() || null"
      [disabled]="${o.disabled}"
      (click)="selected.set(!selected())"
    >
      <span class="vi-tc-label">Components</span>
    </button>
  \`
})
export class ChipExampleComponent {
  selected = signal(${o.selected});
}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/tags-chips/vi-tag-chip.css -->
<button
  type="button"
  aria-pressed="${o.selected}"
  class="vi-chip vi-chip--${o.chipVariant} vi-chip--${o.chipSize}"
  style="--vi-tc-radius: ${radiusCss}"${o.selected ? '\n  data-selected="true"' : ''}${o.disabled ? '\n  disabled' : ''}
>
  <span class="vi-tc-label">Components</span>${o.showCount ? '\n  <span class="vi-chip-count">12</span>' : ''}
</button>`;
  }

  if (tab === 'tailwind') {
    const sz = o.chipSize === 'sm' ? 'px-2.5 py-1.5 text-xs' : o.chipSize === 'lg' ? 'px-4 py-2.5 text-sm' : 'px-3 py-2 text-[13px]';
    const cls =
      o.chipVariant === 'outline'
        ? o.selected
          ? 'border border-zinc-950 bg-zinc-950/10 text-zinc-950 dark:border-zinc-50 dark:bg-zinc-50/10 dark:text-zinc-50'
          : 'border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300'
        : o.selected
          ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950'
          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300';
    return `<button
  type="button"
  aria-pressed="${o.selected}"
  class="inline-flex items-center gap-1.5 ${sz} ${rTw} font-medium transition-colors duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${cls}"
>
  Components${o.showCount ? '\n  <span class="rounded-full bg-current/15 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums">12</span>' : ''}
</button>`;
  }

  return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_EASE } from './packages/motion';

export function FilterChipMotion({ selected, onToggle }: { selected: boolean; onToggle: () => void }) {
  return (
    <motion.button
      layout="position"
      type="button"
      aria-pressed={selected}
      data-selected={selected || undefined}
      onClick={onToggle}
      whileTap={{ scale: 0.96, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
      className="vi-chip vi-chip--${o.chipVariant} vi-chip--${o.chipSize}"
    >
      <span className="vi-tc-label">Components</span>
    </motion.button>
  );
}`;
}
