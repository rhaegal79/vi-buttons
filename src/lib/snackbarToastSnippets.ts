import type {
  FeedbackSize,
  FeedbackStyle,
  FeedbackTone
} from '../../packages/snackbars-toasts';
import type { FrameworkTab } from './snippets';

export type FeedbackKind = 'snackbar' | 'toast';

export interface SnackbarToastSnippetOpts {
  kind: FeedbackKind;
  variant: FeedbackStyle;
  tone: FeedbackTone;
  size: FeedbackSize;
  radius: number;
  showIcon: boolean;
  showAction: boolean;
  closable: boolean;
  showDescription: boolean;
  showProgress: boolean;
}

const SAMPLE_BY_TONE: Record<FeedbackTone, { msg: string; title: string; desc: string; action: string }> = {
  neutral: {
    msg: 'Invite sent to arshamjaf79@gmail.com',
    title: 'Changes saved',
    desc: 'Updated tokens sent to arshamjaf79@gmail.com.',
    action: 'Undo'
  },
  success: {
    msg: 'Published to Figma library',
    title: 'Synced to Figma',
    desc: 'All semantic variables are live across files.',
    action: 'View'
  },
  warning: {
    msg: 'Connection unstable — retrying',
    title: 'Pending review',
    desc: 'Two components need contrast verification.',
    action: 'Retry'
  },
  danger: {
    msg: 'Failed to sync component tokens',
    title: 'Sync failed',
    desc: 'Check network access and try publishing again.',
    action: 'Retry'
  },
  info: {
    msg: 'New release ready to inspect',
    title: 'Library update',
    desc: 'Version 1.4 adds unified outline styles.',
    action: 'Details'
  }
};

export function buildSnackbarToastSnippet(tab: FrameworkTab, o: SnackbarToastSnippetOpts): string {
  const radiusCss = o.radius === 9999 ? '9999px' : `${o.radius}px`;
  const rTw =
    o.radius === 9999
      ? o.kind === 'toast' ? 'rounded-2xl' : 'rounded-full'
      : o.radius === 0
        ? 'rounded-none'
        : o.radius === 12
          ? 'rounded-xl'
          : 'rounded-lg';
  const sample = SAMPLE_BY_TONE[o.tone];

  if (o.kind === 'snackbar') {
    if (tab === 'react') {
      const props = [
        `message="${sample.msg}"`,
        o.variant !== 'filled' ? `variant="${o.variant}"` : '',
        o.tone !== 'neutral' ? `tone="${o.tone}"` : '',
        o.size !== 'md' ? `size="${o.size}"` : '',
        !o.showIcon ? 'showIcon={false}' : '',
        o.showAction ? `actionLabel="${sample.action}"\n  onAction={() => console.log('action')}` : '',
        !o.closable ? 'closable={false}' : 'onClose={() => setOpen(false)}'
      ]
        .filter(Boolean)
        .map((p) => `  ${p}`)
        .join('\n');

      return `import { ViSnackbar } from './packages/snackbars-toasts';

export function Example() {
  return (
    <ViSnackbar
${props}
    />
  );
}`;
    }

    if (tab === 'vue') {
      return `<template>
  <div
    role="status"
    class="vi-snackbar vi-fb--${o.variant} vi-fb--${o.tone} vi-snackbar--${o.size}"
    style="--vi-sb-bar-r: ${radiusCss}"
  >
    <div class="vi-snackbar-lead">${o.showIcon ? '\n      <span class="vi-fb-icon" aria-hidden="true" />' : ''}
      <span class="vi-snackbar-msg">${sample.msg}</span>
    </div>${o.showAction || o.closable ? `\n    <div class="vi-snackbar-actions">${o.showAction ? `\n      <button type="button" class="vi-fb-action">${sample.action}</button>` : ''}${o.closable ? '\n      <button type="button" class="vi-fb-close" aria-label="Dismiss">×</button>' : ''}\n    </div>` : ''}
  </div>
</template>`;
    }

    if (tab === 'angular') {
      return `import { Component } from '@angular/core';

@Component({
  selector: 'app-snackbar-example',
  standalone: true,
  template: \`
    <div
      role="status"
      class="vi-snackbar vi-fb--${o.variant} vi-fb--${o.tone} vi-snackbar--${o.size}"
      style="--vi-sb-bar-r: ${radiusCss}"
    >
      <span class="vi-snackbar-msg">${sample.msg}</span>${o.showAction ? `\n      <button type="button" class="vi-fb-action">${sample.action}</button>` : ''}
    </div>
  \`
})
export class SnackbarExampleComponent {}`;
    }

    if (tab === 'vanilla') {
      return `<!-- Link packages/snackbars-toasts/vi-snackbar-toast.css -->
<div
  role="status"
  class="vi-snackbar vi-fb--${o.variant} vi-fb--${o.tone} vi-snackbar--${o.size}"
  style="--vi-sb-bar-r: ${radiusCss}"
>
  <div class="vi-snackbar-lead">${o.showIcon ? '\n    <span class="vi-fb-icon" aria-hidden="true"></span>' : ''}
    <span class="vi-snackbar-msg">${sample.msg}</span>
  </div>${o.showAction || o.closable ? `\n  <div class="vi-snackbar-actions">${o.showAction ? `\n    <button type="button" class="vi-fb-action">${sample.action}</button>` : ''}${o.closable ? '\n    <button type="button" class="vi-fb-close" aria-label="Dismiss notification">×</button>' : ''}\n  </div>` : ''}
</div>`;
    }

    if (tab === 'tailwind') {
      const surface =
        o.variant === 'outline'
          ? 'border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50'
          : 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50';
      return `<div role="status" class="inline-flex items-center gap-2.5 px-3 py-2 ${rTw} ${surface}">
  <span class="text-[13px] font-medium">${sample.msg}</span>${o.showAction ? `\n  <button type="button" class="rounded-full bg-current/10 px-3 py-1 text-xs font-semibold">${sample.action}</button>` : ''}
</div>`;
    }

    return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from './packages/motion';

export function SnackbarMotion() {
  return (
    <motion.div
      role="status"
      className="vi-snackbar vi-fb--${o.variant} vi-fb--${o.tone} vi-snackbar--${o.size}"
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
      exit={{ opacity: 0, y: 4, scale: 0.96, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
    >
      <span className="vi-snackbar-msg">${sample.msg}</span>
    </motion.div>
  );
}`;
  }

  // Toast snippets
  if (tab === 'react') {
    const props = [
      `title="${sample.title}"`,
      o.showDescription ? `description="${sample.desc}"` : '',
      o.variant !== 'filled' ? `variant="${o.variant}"` : '',
      o.tone !== 'neutral' ? `tone="${o.tone}"` : '',
      o.size !== 'md' ? `size="${o.size}"` : '',
      !o.showIcon ? 'showIcon={false}' : '',
      o.showAction ? `actionLabel="${sample.action}"\n  onAction={() => console.log('action')}` : '',
      !o.closable ? 'closable={false}' : 'onClose={() => dismiss()}',
      o.showProgress ? 'showProgress' : ''
    ]
      .filter(Boolean)
      .map((p) => `  ${p}`)
      .join('\n');

    return `import { ViToast } from './packages/snackbars-toasts';

export function Example() {
  return (
    <ViToast
${props}
    />
  );
}`;
  }

  if (tab === 'vue') {
    return `<template>
  <div
    role="${o.tone === 'danger' ? 'alert' : 'status'}"
    class="vi-toast vi-fb--${o.variant} vi-fb--${o.tone} vi-toast--${o.size}"
    style="--vi-ts-outer-r: ${radiusCss}"
  >${o.showIcon ? '\n    <span class="vi-fb-icon" aria-hidden="true" />' : ''}
    <div class="vi-toast-body">
      <div class="vi-toast-head">
        <span class="vi-toast-title">${sample.title}</span>${o.closable ? '\n        <button type="button" class="vi-fb-close" aria-label="Dismiss toast">×</button>' : ''}
      </div>${o.showDescription ? `\n      <p class="vi-toast-desc">${sample.desc}</p>` : ''}${o.showAction ? `\n      <div class="vi-toast-action-row">\n        <button type="button" class="vi-fb-action">${sample.action}</button>\n      </div>` : ''}
    </div>${o.showProgress ? '\n    <div class="vi-toast-progress"><div class="vi-toast-progress-bar" /></div>' : ''}
  </div>
</template>`;
  }

  if (tab === 'angular') {
    return `import { Component } from '@angular/core';

@Component({
  selector: 'app-toast-example',
  standalone: true,
  template: \`
    <div
      role="${o.tone === 'danger' ? 'alert' : 'status'}"
      class="vi-toast vi-fb--${o.variant} vi-fb--${o.tone} vi-toast--${o.size}"
      style="--vi-ts-outer-r: ${radiusCss}"
    >
      <div class="vi-toast-body">
        <span class="vi-toast-title">${sample.title}</span>${o.showDescription ? `\n        <p class="vi-toast-desc">${sample.desc}</p>` : ''}
      </div>
    </div>
  \`
})
export class ToastExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    return `<!-- Link packages/snackbars-toasts/vi-snackbar-toast.css -->
<div
  role="${o.tone === 'danger' ? 'alert' : 'status'}"
  class="vi-toast vi-fb--${o.variant} vi-fb--${o.tone} vi-toast--${o.size}"
  style="--vi-ts-outer-r: ${radiusCss}"
>${o.showIcon ? '\n  <span class="vi-fb-icon" aria-hidden="true"></span>' : ''}
  <div class="vi-toast-body">
    <div class="vi-toast-head">
      <span class="vi-toast-title">${sample.title}</span>${o.closable ? '\n      <button type="button" class="vi-fb-close" aria-label="Dismiss toast">×</button>' : ''}
    </div>${o.showDescription ? `\n    <p class="vi-toast-desc">${sample.desc}</p>` : ''}${o.showAction ? `\n    <div class="vi-toast-action-row">\n      <button type="button" class="vi-fb-action">${sample.action}</button>\n    </div>` : ''}
  </div>${o.showProgress ? '\n  <div class="vi-toast-progress"><div class="vi-toast-progress-bar"></div></div>' : ''}
</div>`;
  }

  if (tab === 'tailwind') {
    const surface =
      o.variant === 'outline'
        ? 'border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50'
        : 'bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50';
    return `<div role="${o.tone === 'danger' ? 'alert' : 'status'}" class="relative flex w-full max-w-[360px] items-start gap-3 overflow-hidden px-3.5 py-3 ${rTw} ${surface}">
  <div class="min-w-0 flex-1 space-y-1">
    <p class="text-[13.5px] font-semibold">${sample.title}</p>${o.showDescription ? `\n    <p class="text-[12.5px] opacity-75">${sample.desc}</p>` : ''}${o.showAction ? `\n    <button type="button" class="mt-1.5 rounded-lg bg-current/10 px-3 py-1 text-xs font-semibold">${sample.action}</button>` : ''}
  </div>
</div>`;
  }

  return `import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from './packages/motion';

export function ToastMotion() {
  return (
    <motion.div
      role="${o.tone === 'danger' ? 'alert' : 'status'}"
      className="vi-toast vi-fb--${o.variant} vi-fb--${o.tone} vi-toast--${o.size}"
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
      exit={{ opacity: 0, y: -6, scale: 0.96, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
    >
      <div className="vi-toast-body">
        <span className="vi-toast-title">${sample.title}</span>
      </div>
    </motion.div>
  );
}`;
}
