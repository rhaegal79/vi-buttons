import type {
  AvatarSize,
  AvatarStatus,
  AvatarVariant
} from '../../packages/avatars';
import type { FrameworkTab } from './snippets';

export type AvatarMode = 'photo' | 'initials' | 'icon' | 'group';

export interface AvatarSnippetOpts {
  mode: AvatarMode;
  variant: AvatarVariant;
  size: AvatarSize;
  radius: number;
  status: AvatarStatus;
  ring: boolean;
  showOverflow: boolean;
}

const SIZE_PX: Record<AvatarSize, number> = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64
};

export function buildAvatarSnippet(tab: FrameworkTab, o: AvatarSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.radius === 9999
      ? 'rounded-full'
      : o.radius === 0
        ? 'rounded-none'
        : o.radius === 8
          ? 'rounded-lg'
          : 'rounded-xl';
  const px = SIZE_PX[o.size];
  const imgPath = './src/assets/avatars/arsham-profile.jpg';
  const statusAttr = o.status !== 'none' ? ` status="${o.status}"` : '';
  const ringAttr = o.ring ? ' ring' : '';
  const varAttr = o.variant !== 'filled' ? ` variant="${o.variant}"` : '';
  const szAttr = o.size !== 'md' ? ` size="${o.size}"` : '';
  const ringCls = o.ring ? ' vi-avatar--ring' : '';
  const haloHtml = '\n    <span class="vi-avatar-ring-halo" aria-hidden="true"></span>';

  if (tab === 'react') {
    if (o.mode === 'group') {
      return `import { ViAvatarGroup } from './packages/avatars';
import arshamProfile from '${imgPath}';

const MEMBERS = [
  { id: '1', src: arshamProfile, name: 'Arsham Jaf'${o.status !== 'none' ? `, status: '${o.status}'` : ''} },
  { id: '2', initials: 'AJ', name: 'Arsham J.' },
  { id: '3', initials: 'VI', name: 'Vi System' },
  { id: '4', initials: 'DS', name: 'Design Systems' }${o.showOverflow ? ",\n  { id: '5', initials: 'UI' },\n  { id: '6', initials: 'TC' },\n  { id: '7', initials: 'QA' },\n  { id: '8', initials: 'OK' }" : ''}
];

export function Example() {
  return (
    <ViAvatarGroup
      items={MEMBERS}${o.showOverflow ? '\n      max={4}' : ''}
      size="${o.size}"${o.variant !== 'filled' ? `\n      variant="${o.variant}"` : ''}${o.ring ? '\n      ring' : ''}
    />
  );
}`;
    }

    const bodyProps =
      o.mode === 'photo'
        ? `\n  src={avatarImg}\n  name="Arsham Jaf"`
        : o.mode === 'initials'
          ? `\n  name="Arsham Jaf"\n  initials="AJ"`
          : `\n  alt="Arsham Jaf"`;

    return `import { ViAvatar } from './packages/avatars';${o.mode === 'photo' ? `\nimport avatarImg from '${imgPath}';` : ''}

export function Example() {
  return (
    <ViAvatar${bodyProps}${varAttr}${szAttr}${statusAttr}${ringAttr}
    />
  );
}`;
  }

  if (tab === 'vue') {
    if (o.mode === 'group') {
      return `<template>
  <div class="vi-avatar-group vi-avatar-group--${o.size}" style="--vi-av-r: ${radiusCss}">
    <span class="vi-avatar-group-item">
      <span class="vi-avatar vi-avatar--${o.variant} vi-avatar--${o.size} vi-avatar--image${ringCls}">
        <span class="vi-avatar-ring-halo" aria-hidden="true"></span>
        <span class="vi-avatar-media"><img class="vi-avatar-img" src="${imgPath}" alt="Arsham Jaf" /></span>
      </span>
    </span>
    <span class="vi-avatar-group-item">
      <span class="vi-avatar vi-avatar--${o.variant} vi-avatar--${o.size}${ringCls}">
        <span class="vi-avatar-ring-halo" aria-hidden="true"></span>
        <span class="vi-avatar-initials">AJ</span>
      </span>
    </span>${o.showOverflow ? `\n    <span class="vi-avatar-group-item vi-avatar-overflow vi-avatar--${o.variant} vi-avatar--${o.size}"><span class="vi-avatar-initials">+4</span></span>` : ''}
  </div>
</template>`;
    }

    const inner =
      o.mode === 'photo'
        ? `<img class="vi-avatar-img" src="${imgPath}" alt="Arsham Jaf" />`
        : o.mode === 'initials'
          ? '<span class="vi-avatar-initials">AJ</span>'
          : '<svg class="vi-avatar-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8.5" r="3.75" /><path d="M5 19.5c.8-3.4 3.6-5.25 7-5.25s6.2 1.85 7 5.25" /></svg>';

    return `<template>
  <span class="vi-avatar vi-avatar--${o.variant} vi-avatar--${o.size}${o.mode === 'photo' ? ' vi-avatar--image' : ''}${ringCls}" style="--vi-av-r: ${radiusCss}">${haloHtml}
    <span class="vi-avatar-media">${inner}</span>${o.status !== 'none' ? `\n    <span class="vi-avatar-status vi-avatar-status--${o.status}" aria-label="${o.status}"></span>` : ''}
  </span>
</template>`;
  }

  if (tab === 'angular') {
    const inner =
      o.mode === 'photo'
        ? `<img class="vi-avatar-img" src="${imgPath}" alt="Arsham Jaf" />`
        : o.mode === 'initials'
          ? '<span class="vi-avatar-initials">AJ</span>'
          : '<svg class="vi-avatar-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8.5" r="3.75" /><path d="M5 19.5c.8-3.4 3.6-5.25 7-5.25s6.2 1.85 7 5.25" /></svg>';

    return `import { Component } from '@angular/core';

@Component({
  selector: 'app-avatar-example',
  standalone: true,
  template: \`
    <span class="vi-avatar vi-avatar--${o.variant} vi-avatar--${o.size}${o.mode === 'photo' ? ' vi-avatar--image' : ''}${ringCls}" style="--vi-av-r: ${radiusCss}">
      <span class="vi-avatar-ring-halo" aria-hidden="true"></span>
      <span class="vi-avatar-media">${inner}</span>${o.status !== 'none' ? `\n      <span class="vi-avatar-status vi-avatar-status--${o.status}" aria-label="${o.status}"></span>` : ''}
    </span>
  \`
})
export class AvatarExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    const inner =
      o.mode === 'photo'
        ? `<img class="vi-avatar-img" src="${imgPath}" alt="Arsham Jaf" />`
        : o.mode === 'initials'
          ? '<span class="vi-avatar-initials">AJ</span>'
          : '<svg class="vi-avatar-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8.5" r="3.75" /><path d="M5 19.5c.8-3.4 3.6-5.25 7-5.25s6.2 1.85 7 5.25" /></svg>';

    return `<!-- Link packages/avatars/vi-avatar.css -->
<span class="vi-avatar vi-avatar--${o.variant} vi-avatar--${o.size}${o.mode === 'photo' ? ' vi-avatar--image' : ''}${ringCls}" style="--vi-av-r: ${radiusCss}">
  <span class="vi-avatar-ring-halo" aria-hidden="true"></span>
  <span class="vi-avatar-media">${inner}</span>${o.status !== 'none' ? `\n  <span class="vi-avatar-status vi-avatar-status--${o.status}" aria-label="${o.status}"></span>` : ''}
</span>`;
  }

  if (tab === 'tailwind') {
    const surface =
      o.variant === 'outline'
        ? 'bg-white border border-zinc-300 text-zinc-900 dark:bg-zinc-950 dark:border-zinc-700 dark:text-zinc-100'
        : 'bg-zinc-200 border border-zinc-900/10 text-zinc-900 dark:bg-zinc-800 dark:border-white/10 dark:text-zinc-100';
    const dotBg =
      o.status === 'online'
        ? 'bg-emerald-500'
        : o.status === 'away'
          ? 'bg-amber-500'
          : o.status === 'busy'
            ? 'bg-red-500'
            : 'bg-zinc-500';
    return `<span class="relative inline-flex items-center justify-center ${rTw} ${surface}" style="width:${px}px;height:${px}px">
  <span class="pointer-events-none absolute -inset-1 ${rTw} border border-zinc-400 dark:border-zinc-600 transition ${o.ring ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}" />
  <span class="inline-flex h-full w-full items-center justify-center overflow-hidden ${rTw}">
    ${o.mode === 'photo' ? `<img src="${imgPath}" alt="Arsham Jaf" class="h-full w-full object-cover object-top" />` : o.mode === 'initials' ? '<span class="font-medium">AJ</span>' : '<span>User</span>'}
  </span>${o.status !== 'none' ? `\n  <span class="absolute -bottom-0.5 -right-0.5 z-10 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-zinc-950 ${dotBg}" />` : ''}
</span>`;
  }

  return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_EASE } from './packages/motion';

export function AvatarMotion() {
  return (
    <motion.span
      className="vi-avatar vi-avatar--${o.variant} vi-avatar--${o.size}${o.mode === 'photo' ? ' vi-avatar--image' : ''}${ringCls}"
      style={{ '--vi-av-r': '${radiusCss}' } as React.CSSProperties}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
      whileHover={{ scale: 1.04 }}
    >
      <span className="vi-avatar-ring-halo" aria-hidden="true" />
      <span className="vi-avatar-media">${o.mode === 'photo' ? `\n        <img className="vi-avatar-img" src="${imgPath}" alt="Arsham Jaf" />\n      ` : o.mode === 'initials' ? '<span className="vi-avatar-initials">AJ</span>' : '<svg className="vi-avatar-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8.5" r="3.75" /><path d="M5 19.5c.8-3.4 3.6-5.25 7-5.25s6.2 1.85 7 5.25" /></svg>'}</span>
    </motion.span>
  );
}
`;
}
