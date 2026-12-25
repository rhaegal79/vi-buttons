import type { BreadcrumbSeparator, BreadcrumbSize, BreadcrumbVariant } from '../../packages/breadcrumbs';
import type { FrameworkTab } from './snippets';

export interface BreadcrumbsSnippetOpts {
  variant: BreadcrumbVariant;
  separator: BreadcrumbSeparator;
  size: BreadcrumbSize;
  radius: number;
  showHomeIcon: boolean;
  collapsed: boolean;
}

export function buildBreadcrumbsSnippet(tab: FrameworkTab, o: BreadcrumbsSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const sepChar = o.separator === 'slash' ? '/' : '›';

  if (tab === 'react') {
    const props = [
      o.variant !== 'text' ? `variant="${o.variant}"` : '',
      o.separator !== 'chevron' ? `separator="${o.separator}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      !o.showHomeIcon ? 'showHomeIcon={false}' : '',
      o.collapsed ? 'maxItems={3}' : '',
      'items={items}',
      'onNavigate={(item) => console.log(item.id)}'
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { ViBreadcrumbs } from './packages/breadcrumbs';

const items = [
  { id: 'home', label: 'Home' },
  { id: 'system', label: 'Design System' },
  { id: 'components', label: 'Components' },
  { id: 'breadcrumbs', label: 'Breadcrumbs' }
];

export function Example() {
  return (
    <ViBreadcrumbs
${props}
    />
  );
}`;
  }

  if (tab === 'vue') {
    return `<template>
  <nav aria-label="Breadcrumb" class="vi-bc vi-bc--${o.variant} vi-bc--${o.size}" style="--vi-bc-radius: ${radiusCss}">
    <ol class="vi-bc-list${o.variant === 'contained' ? ' vi-bc-list--contained' : ''}">
      <li class="vi-bc-entry">
        <a href="#home" class="vi-bc-item"><span class="vi-bc-label">Home</span></a>
        <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>
      </li>${o.collapsed ? `\n      <li class="vi-bc-entry">\n        <button type="button" class="vi-bc-item vi-bc-item--icon-only" aria-label="Show hidden breadcrumbs">...</button>\n        <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>\n      </li>` : `\n      <li class="vi-bc-entry">\n        <a href="#components" class="vi-bc-item"><span class="vi-bc-label">Components</span></a>\n        <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>\n      </li>`}
      <li class="vi-bc-entry">
        <span class="vi-bc-item" aria-current="page"><span class="vi-bc-label">Breadcrumbs</span></span>
      </li>
    </ol>
  </nav>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component } from '@angular/core';

@Component({
  selector: 'app-breadcrumbs-example',
  standalone: true,
  template: \`
    <nav aria-label="Breadcrumb" class="vi-bc vi-bc--${o.variant} vi-bc--${o.size}" style="--vi-bc-radius: ${radiusCss}">
      <ol class="vi-bc-list${o.variant === 'contained' ? ' vi-bc-list--contained' : ''}">
        <li class="vi-bc-entry">
          <a href="#home" class="vi-bc-item"><span class="vi-bc-label">Home</span></a>
          <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>
        </li>
        <li class="vi-bc-entry">
          <span class="vi-bc-item" aria-current="page"><span class="vi-bc-label">Breadcrumbs</span></span>
        </li>
      </ol>
    </nav>
  \`
})
export class BreadcrumbsExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/breadcrumbs/vi-breadcrumbs.css -->
<nav aria-label="Breadcrumb" class="vi-bc vi-bc--${o.variant} vi-bc--${o.size}" style="--vi-bc-radius: ${radiusCss}">
  <ol class="vi-bc-list${o.variant === 'contained' ? ' vi-bc-list--contained' : ''}">
    <li class="vi-bc-entry">
      <a href="#home" class="vi-bc-item"><span class="vi-bc-label">Home</span></a>
      <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>
    </li>${o.collapsed ? `\n    <li class="vi-bc-entry">\n      <button type="button" class="vi-bc-item vi-bc-item--icon-only" aria-label="Show hidden breadcrumbs">...</button>\n      <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>\n    </li>` : `\n    <li class="vi-bc-entry">\n      <a href="#components" class="vi-bc-item"><span class="vi-bc-label">Components</span></a>\n      <span class="vi-bc-sep${o.separator === 'slash' ? ' vi-bc-sep--slash' : ''}" aria-hidden="true">${sepChar}</span>\n    </li>`}
    <li class="vi-bc-entry">
      <span class="vi-bc-item" aria-current="page"><span class="vi-bc-label">Breadcrumbs</span></span>
    </li>
  </ol>
</nav>`;
  }

  if (tab === 'tailwind') {
    const rCls = o.radius === 9999 ? 'rounded-full' : o.radius === 0 ? 'rounded-none' : o.radius === 12 ? 'rounded-xl' : 'rounded-lg';
    const wrapCls = o.variant === 'contained' ? `bg-zinc-100 p-1 dark:bg-zinc-900 ${rCls}` : '';
    const szCls = o.size === 'sm' ? 'px-1.5 py-1 text-xs' : o.size === 'lg' ? 'px-2.5 py-2 text-[15px]' : 'px-2 py-1.5 text-sm';

    return `<nav aria-label="Breadcrumb">
  <ol class="inline-flex items-center gap-0.5 ${wrapCls}">
    <li class="inline-flex items-center gap-0.5">
      <a href="#home" class="${szCls} ${rCls} font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:hover:text-zinc-50">Home</a>
      <span class="text-zinc-400" aria-hidden="true">${sepChar}</span>
    </li>
    <li class="inline-flex items-center gap-0.5">
      <span aria-current="page" class="${szCls} ${rCls} font-semibold ${o.variant === 'contained' ? 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950' : o.variant === 'subtle' ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-900 dark:text-zinc-50' : 'text-zinc-950 dark:text-zinc-50'}">Breadcrumbs</span>
    </li>
  </ol>
</nav>`;
  }

  // framer
  return `import { AnimatePresence, motion } from 'framer-motion';
import { VI_EASE, VI_DURATION_ENTER, VI_DURATION_EXIT } from './packages/motion';

export function OverflowTrailMenu({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="menu"
          className="vi-bc-menu"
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
