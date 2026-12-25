import type { DropdownMode, DropdownSize, DropdownTriggerStyle } from '../../packages/dropdowns';
import type { FrameworkTab } from './snippets';

export interface DropdownSnippetOpts {
  mode: DropdownMode;
  triggerStyle: DropdownTriggerStyle;
  size: DropdownSize;
  radius: number;
  showLeading: boolean;
  showSubmenu: boolean;
  searchable: boolean;
  disabled: boolean;
}

export function buildDropdownSnippet(tab: FrameworkTab, o: DropdownSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const panelRad = o.radius === 9999 ? '20px' : `${Math.min(o.radius, 20)}px`;

  if (tab === 'react') {
    const itemsSample =
      o.mode === 'menu'
        ? `[
  { id: 'profile', label: 'Profile'${o.showLeading ? ', icon: <UserIcon />' : ''} },
  {
    id: 'move',
    label: 'Move to'${o.showLeading ? ', icon: <FolderIcon />' : ''}${
      o.showSubmenu
        ? `,
    children: [
      { id: 'tokens', label: 'Design Tokens' },
      { id: 'components', label: 'Components' },
      { id: 'icons', label: 'Icons' }
    ]`
        : ''
    }
  },
  { id: 'delete', label: 'Delete workspace', destructive: true, dividerBefore: true }
]`
        : o.mode === 'radio'
          ? `[
  { id: 'updated', label: 'Recently updated' },
  { id: 'alpha', label: 'Alphabetical' },
  { id: 'created', label: 'Date created' }
]`
          : o.mode === 'checkbox'
            ? `[
  { id: 'published', label: 'Published' },
  { id: 'review', label: 'In review' },
  { id: 'draft', label: 'Draft' }
]`
            : `[
  { id: 'starter', label: 'Starter' },
  { id: 'pro', label: 'Pro workspace' },
  { id: 'team', label: 'Team' }
]`;

    const props = [
      `mode="${o.mode}"`,
      o.triggerStyle !== 'outline' ? `triggerStyle="${o.triggerStyle}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      o.mode === 'menu' ? `label="Actions"` : `placeholder="${o.mode === 'radio' ? 'Sort by' : o.mode === 'checkbox' ? 'Filter status' : 'Select plan'}"`,
      o.mode === 'select' || o.mode === 'radio' ? `value={selected}\n  onChange={setSelected}` : '',
      o.mode === 'checkbox' ? `values={checked}\n  onMultiChange={setChecked}` : '',
      o.searchable ? 'searchable' : '',
      o.disabled ? 'disabled' : '',
      'items={items}'
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { useState } from 'react';
import { ViDropdown } from './packages/dropdowns';

const items = ${itemsSample};

export function Example() {
  ${
    o.mode === 'checkbox'
      ? `const [checked, setChecked] = useState(['published']);`
      : o.mode === 'radio'
        ? `const [selected, setSelected] = useState('updated');`
        : o.mode === 'select'
          ? `const [selected, setSelected] = useState('pro');`
          : `// Action menu handles item clicks via onSelect`
  }

  return (
    <ViDropdown
${props}
    />
  );
}`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import { ref } from 'vue';
const open = ref(false);
const selected = ref(${o.mode === 'checkbox' ? "['published']" : "'pro'"});
</script>

<template>
  <div class="vi-dd-root" style="--vi-dd-trigger-radius: ${radiusCss}; --vi-dd-panel-radius: ${panelRad}">
    <button
      type="button"
      class="vi-dd-trigger vi-dd-trigger--${o.triggerStyle} vi-dd-trigger--${o.size}"
      :data-open="open || undefined"
      :disabled="${o.disabled}"
      @click="open = !open"
    >
      <span class="vi-dd-trigger-label">${o.mode === 'menu' ? 'Actions' : o.mode === 'radio' ? 'Sort by' : o.mode === 'checkbox' ? 'Filter status' : 'Pro workspace'}</span>
      <svg class="vi-dd-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <div v-if="open" role="menu" class="vi-dd-panel">
      <button type="button" role="${o.mode === 'radio' ? 'menuitemradio' : o.mode === 'checkbox' ? 'menuitemcheckbox' : 'menuitem'}" class="vi-dd-item vi-dd-item--${o.size}">
        ${o.mode === 'radio' ? '<span class="vi-dd-radio" data-checked="true"><span class="vi-dd-radio-dot" /></span>' : o.mode === 'checkbox' ? '<span class="vi-dd-cb" data-checked="true"></span>' : ''}
        <span class="vi-dd-item-label">${o.mode === 'radio' ? 'Recently updated' : o.mode === 'checkbox' ? 'Published' : o.mode === 'select' ? 'Pro workspace' : 'Profile'}</span>
      </button>
    </div>
  </div>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-dropdown-example',
  standalone: true,
  template: \`
    <div class="vi-dd-root" style="--vi-dd-trigger-radius: ${radiusCss}; --vi-dd-panel-radius: ${panelRad}">
      <button
        type="button"
        class="vi-dd-trigger vi-dd-trigger--${o.triggerStyle} vi-dd-trigger--${o.size}"
        [attr.aria-expanded]="open()"
        [attr.data-open]="open() || null"
        [disabled]="${o.disabled}"
        (click)="open.set(!open())"
      >
        <span class="vi-dd-trigger-label">${o.mode === 'menu' ? 'Actions' : o.mode === 'radio' ? 'Sort by' : o.mode === 'checkbox' ? 'Filter status' : 'Select option'}</span>
        <svg class="vi-dd-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      @if (open()) {
        <div role="menu" class="vi-dd-panel">
          <button type="button" role="${o.mode === 'radio' ? 'menuitemradio' : o.mode === 'checkbox' ? 'menuitemcheckbox' : 'menuitem'}" class="vi-dd-item vi-dd-item--${o.size}">
            <span class="vi-dd-item-label">${o.mode === 'radio' ? 'Recently updated' : o.mode === 'checkbox' ? 'Published' : 'Workspace settings'}</span>
          </button>
        </div>
      }
    </div>
  \`
})
export class DropdownExampleComponent {
  open = signal(false);
}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/dropdowns/vi-dropdown.css -->
<div class="vi-dd-root" style="--vi-dd-trigger-radius: ${radiusCss}; --vi-dd-panel-radius: ${panelRad}">
  <button
    type="button"
    aria-haspopup="menu"
    aria-expanded="true"
    data-open="true"
    class="vi-dd-trigger vi-dd-trigger--${o.triggerStyle} vi-dd-trigger--${o.size}"${o.disabled ? '\n    disabled' : ''}
  >
    <span class="vi-dd-trigger-label">${o.mode === 'menu' ? 'Actions' : o.mode === 'radio' ? 'Sort by' : o.mode === 'checkbox' ? 'Filter status' : 'Select option'}</span>
    <svg class="vi-dd-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6" /></svg>
  </button>

  <div role="menu" class="vi-dd-panel">${o.searchable ? '\n    <div class="vi-dd-search"><input class="vi-dd-search-input" placeholder="Search options..." /></div>\n    <div class="vi-dd-divider"></div>' : ''}
    <button type="button" role="${o.mode === 'radio' ? 'menuitemradio' : o.mode === 'checkbox' ? 'menuitemcheckbox' : 'menuitem'}" class="vi-dd-item vi-dd-item--${o.size}" data-selected="true">
      ${o.mode === 'radio' ? '<span class="vi-dd-radio" data-checked="true"><span class="vi-dd-radio-dot"></span></span>\n      ' : o.mode === 'checkbox' ? '<span class="vi-dd-cb" data-checked="true"></span>\n      ' : ''}<span class="vi-dd-item-label">${o.mode === 'radio' ? 'Recently updated' : o.mode === 'checkbox' ? 'Published' : o.mode === 'select' ? 'Pro workspace' : 'Profile'}</span>
    </button>
  </div>
</div>`;
  }

  if (tab === 'tailwind') {
    const trigCls =
      o.triggerStyle === 'filled'
        ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950 border-transparent'
        : 'bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50 border-transparent';
    const hCls = o.size === 'sm' ? 'h-8 px-3 text-xs' : o.size === 'lg' ? 'h-11 px-4 text-[15px]' : 'h-10 px-4 text-sm';
    const rCls = o.radius === 9999 ? 'rounded-full' : o.radius === 0 ? 'rounded-none' : o.radius === 12 ? 'rounded-xl' : 'rounded-lg';

    return `<div class="relative inline-flex">
  <button
    type="button"
    aria-haspopup="menu"
    ${o.disabled ? 'disabled' : ''}
    class="inline-flex min-w-[176px] items-center justify-between gap-2 border ${trigCls} ${hCls} ${rCls} font-medium transition-colors duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
  >
    <span>${o.mode === 'menu' ? 'Actions' : o.mode === 'radio' ? 'Sort by' : o.mode === 'checkbox' ? 'Filter status' : 'Select option'}</span>
    <svg class="h-4 w-4 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="m6 9 6 6 6-6" /></svg>
  </button>
  <div role="menu" class="absolute left-0 top-[calc(100%+6px)] z-50 flex min-w-[224px] flex-col gap-0.5 rounded-2xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-950">
    <button type="button" role="${o.mode === 'radio' ? 'menuitemradio' : o.mode === 'checkbox' ? 'menuitemcheckbox' : 'menuitem'}" class="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-900">
      <span>${o.mode === 'radio' ? 'Recently updated' : o.mode === 'checkbox' ? 'Published' : 'Workspace settings'}</span>
    </button>
  </div>
</div>`;
  }

  // framer
  return `import { AnimatePresence, motion } from 'framer-motion';
import { VI_EASE, VI_DURATION_ENTER, VI_DURATION_EXIT } from './packages/motion';

export function DropdownPanel({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="menu"
          className="vi-dd-panel"
          initial={{ opacity: 0, y: -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
          exit={{ opacity: 0, y: -3, scale: 0.985, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}`;
}
