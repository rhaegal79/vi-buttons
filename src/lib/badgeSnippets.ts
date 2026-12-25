import type { BadgeGroupStyle, BadgePosition, BadgeSize, BadgeStyle, BadgeTone } from '../../packages/badges';
import type { FrameworkTab } from './snippets';

export interface BadgeSnippetState {
  variant: BadgeStyle;
  tone: BadgeTone;
  size: BadgeSize;
  label: string;
  dot: boolean;
  icon: boolean;
  close: boolean;
  arrow: boolean;
  disabled: boolean;
  radius: number;
}

export interface BadgeGroupSnippetState {
  variant: BadgeGroupStyle;
  tone: BadgeTone;
  size: BadgeSize;
  badge: string;
  message: string;
  position: BadgePosition;
  arrow: boolean;
  disabled: boolean;
  radius: number;
}

const TW_TONE: Record<BadgeTone, { subtle: string; border: string; text: string; solid: string }> = {
  neutral: { subtle: 'bg-zinc-100 dark:bg-zinc-900', border: 'border-zinc-200 dark:border-zinc-800', text: 'text-zinc-700 dark:text-zinc-300', solid: 'bg-zinc-600 text-white' },
  brand: { subtle: 'bg-zinc-100 dark:bg-zinc-900', border: 'border-zinc-950 dark:border-zinc-50', text: 'text-zinc-950 dark:text-zinc-50', solid: 'bg-zinc-950 text-white dark:bg-zinc-50 dark:text-zinc-950' },
  success: { subtle: 'bg-emerald-50 dark:bg-emerald-950', border: 'border-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', solid: 'bg-emerald-600 text-white' },
  warning: { subtle: 'bg-amber-50 dark:bg-amber-950', border: 'border-amber-500', text: 'text-amber-700 dark:text-amber-400', solid: 'bg-amber-600 text-white' },
  error: { subtle: 'bg-red-50 dark:bg-red-950', border: 'border-red-500', text: 'text-red-600 dark:text-red-400', solid: 'bg-red-600 text-white' },
  info: { subtle: 'bg-blue-50 dark:bg-blue-950', border: 'border-blue-500', text: 'text-blue-700 dark:text-blue-400', solid: 'bg-blue-600 text-white' }
};

const TW_SIZE: Record<BadgeSize, string> = {
  sm: 'h-6 px-2 text-xs gap-1',
  md: 'h-[26px] px-2.5 text-[12.5px] gap-1.5',
  lg: 'h-[30px] px-3 text-sm gap-1.5'
};

function twRadius(r: number) {
  return r === 0 ? 'rounded-none' : r === 8 ? 'rounded-lg' : r === 12 ? 'rounded-xl' : 'rounded-full';
}

function twBadgeClasses(s: { variant: BadgeStyle; tone: BadgeTone; size: BadgeSize; radius: number; disabled: boolean }) {
  const t = TW_TONE[s.tone];
  const byStyle: Record<BadgeStyle, string> = {
    subtle: `${t.subtle} border ${t.border} ${t.text}`,
    soft: `${t.subtle} border border-transparent ${t.text}`,
    outline: `bg-transparent border ${t.border} ${t.text}`,
    solid: `${t.solid} border border-transparent`,
    ghost: `bg-transparent border border-transparent ${t.text}`
  };
  return [
    'inline-flex items-center font-semibold whitespace-nowrap',
    'transition-colors duration-[140ms] hover:duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]',
    TW_SIZE[s.size],
    twRadius(s.radius),
    byStyle[s.variant],
    s.disabled ? 'opacity-50 cursor-not-allowed' : ''
  ]
    .filter(Boolean)
    .join(' ');
}

export function buildBadgeSnippet(tab: FrameworkTab, s: BadgeSnippetState): string {
  if (tab === 'react') {
    return `import { ViBadge } from './packages/badges';

<ViBadge
  variant="${s.variant}"
  tone="${s.tone}"
  size="${s.size}"${s.dot ? '\n  dot' : ''}${s.icon ? '\n  leadingIcon={<CircleIcon />}' : ''}${s.arrow ? '\n  arrow' : ''}${s.close ? '\n  onClose={() => remove()}' : ''}${s.disabled ? '\n  disabled' : ''}
>
  ${s.label}
</ViBadge>`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import ViBadge from './packages/vue/ViBadge.vue';
</script>

<template>
  <ViBadge
    variant="${s.variant}"
    tone="${s.tone}"
    size="${s.size}"${s.dot ? '\n    dot' : ''}${s.arrow ? '\n    arrow' : ''}${s.close ? '\n    closable\n    @close="remove"' : ''}${s.disabled ? '\n    disabled' : ''}
  >${s.icon ? '\n    <template #leading><CircleIcon /></template>' : ''}
    ${s.label}
  </ViBadge>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component } from '@angular/core';
import { ViBadgeComponent } from './packages/angular/vi-badge.component';

@Component({
  standalone: true,
  imports: [ViBadgeComponent],
  template: \`
    <vi-badge
      variant="${s.variant}"
      tone="${s.tone}"
      size="${s.size}"${s.dot ? '\n      [dot]="true"' : ''}${s.arrow ? '\n      [arrow]="true"' : ''}${s.close ? '\n      (close)="remove()"' : ''}${s.disabled ? '\n      [disabled]="true"' : ''}
    >
      ${s.label}
    </vi-badge>
  \`
})
export class ExampleComponent {
  remove() {}
}`;
  }

  if (tab === 'vanilla') {
    const parts = [
      s.dot ? '  <span class="vi-badge__dot"></span>' : '',
      s.icon ? '  <span class="vi-badge__icon"><svg>...</svg></span>' : '',
      `  <span class="vi-badge__label">${s.label}</span>`,
      s.arrow ? '  <span class="vi-badge__arrow"><svg>...</svg></span>' : '',
      s.close ? `  <button type="button" class="vi-badge__close" aria-label="Remove"${s.disabled ? ' disabled' : ''}><svg>...</svg></button>` : ''
    ].filter(Boolean);
    return `<!-- Include packages/badges/vi-badge.css -->
<!-- Set --vi-radius-default: ${s.radius === 9999 ? '9999' : s.radius}px -->
<span class="vi-badge vi-badge--${s.variant} vi-badge--${s.size} vi-tone--${s.disabled ? 'disabled' : s.tone}"${s.disabled ? ' aria-disabled="true"' : ''}>
${parts.join('\n')}
</span>`;
  }

  if (tab === 'tailwind') {
    return `<!-- Vi Badge (Tailwind) -->
<span class="${twBadgeClasses(s)}">${s.dot ? '\n  <span class="size-1.5 rounded-full bg-current"></span>' : ''}
  ${s.label}${s.close ? '\n  <button type="button" aria-label="Remove" class="opacity-60 hover:opacity-100">×</button>' : ''}
</span>`;
  }

  return `// Paste into Framer Assets -> Code
<ViBadge
  label="${s.label}"
  variant="${s.variant}"
  tone="${s.tone}"
  size="${s.size}"
  dot={${s.dot}}
  closable={${s.close}}
  radius={${s.radius}}
  disabled={${s.disabled}}
/>`;
}

export function buildBadgeGroupSnippet(tab: FrameworkTab, s: BadgeGroupSnippetState): string {
  if (tab === 'react') {
    return `import { BadgeGroup } from './packages/badges';

<BadgeGroup
  variant="${s.variant}"
  tone="${s.tone}"
  size="${s.size}"
  position="${s.position}"
  badge="${s.badge}"
  message="${s.message}"${s.arrow ? '' : '\n  arrow={false}'}${s.disabled ? '\n  disabled' : '\n  href="/changelog"'}
/>`;
  }

  if (tab === 'vue') {
    return `<script setup lang="ts">
import BadgeGroup from './packages/vue/BadgeGroup.vue';
</script>

<template>
  <BadgeGroup
    variant="${s.variant}"
    tone="${s.tone}"
    size="${s.size}"
    position="${s.position}"
    badge="${s.badge}"
    message="${s.message}"${s.arrow ? '' : '\n    :arrow="false"'}${s.disabled ? '\n    disabled' : '\n    href="/changelog"'}
  />
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component } from '@angular/core';
import { BadgeGroupComponent } from './packages/angular/badge-group.component';

@Component({
  standalone: true,
  imports: [BadgeGroupComponent],
  template: \`
    <vi-badge-group
      variant="${s.variant}"
      tone="${s.tone}"
      size="${s.size}"
      position="${s.position}"
      badge="${s.badge}"
      message="${s.message}"${s.arrow ? '' : '\n      [arrow]="false"'}${s.disabled ? '\n      [disabled]="true"' : ''}
    ></vi-badge-group>
  \`
})
export class ExampleComponent {}`;
  }

  const innerStyle: BadgeStyle = s.variant === 'soft' ? 'solid' : 'subtle';
  if (tab === 'vanilla') {
    const badge = `  <span class="vi-badge vi-badge--${innerStyle} vi-badge--${s.size} vi-tone--${s.tone} vi-badge-group__badge">${s.badge}</span>`;
    const msg = `  <span class="vi-badge-group__message">${s.message}</span>`;
    const arrow = s.arrow && s.position === 'leading' ? '\n  <span class="vi-badge-group__arrow"><svg>...</svg></span>' : '';
    return `<!-- Include packages/badges/vi-badge.css -->
<a href="/changelog" class="vi-badge-group vi-badge-group--${s.variant} vi-badge-group--${s.size} vi-badge-group--${s.position} vi-tone--${s.disabled ? 'disabled' : s.tone}">
${s.position === 'leading' ? `${badge}\n${msg}${arrow}` : `${msg}\n${badge}`}
</a>`;
  }

  if (tab === 'tailwind') {
    const t = TW_TONE[s.tone];
    const outer = [
      'inline-flex items-center gap-2 p-1 font-medium',
      s.position === 'leading' ? 'pr-3' : 'pl-3',
      twRadius(s.radius),
      s.variant === 'subtle' ? `${t.subtle} ${t.text} ${t.border}` : `${t.subtle} ${t.text} border-transparent`,
      'border',
      'transition-colors duration-[140ms] hover:duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]'
    ].join(' ');
    const inner = twBadgeClasses({ variant: innerStyle, tone: s.tone, size: s.size, radius: s.radius, disabled: s.disabled });
    const badge = `  <span class="${inner}">${s.badge}</span>`;
    const msg = `  <span class="truncate">${s.message}</span>`;
    return `<!-- Vi Badge Group (Tailwind) -->
<a href="/changelog" class="${outer}">
${s.position === 'leading' ? `${badge}\n${msg}` : `${msg}\n${badge}`}
</a>`;
  }

  return `// Paste into Framer Assets -> Code
<BadgeGroup
  badge="${s.badge}"
  message="${s.message}"
  variant="${s.variant}"
  tone="${s.tone}"
  size="${s.size}"
  position="${s.position}"
  arrow={${s.arrow}}
  radius={${s.radius}}
  disabled={${s.disabled}}
/>`;
}
