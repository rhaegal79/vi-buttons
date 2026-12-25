import type { InputSize, InputStatus, InputStyle } from '../../packages/inputs';
import type { FrameworkTab } from './snippets';

export type InputKind = 'text' | 'search' | 'password' | 'otp' | 'textarea';

export interface InputSnippetState {
  kind: InputKind;
  variant: InputStyle;
  size: InputSize;
  status: InputStatus;
  showLabel: boolean;
  showIcon: boolean;
  masked?: boolean;
  disabled: boolean;
  radius: number;
}

const META: Record<InputKind, { label: string; placeholder: string; icon: string; helper: string; error: string; success: string }> = {
  text: {
    label: 'Email address',
    placeholder: 'arshamjaf79@gmail.com',
    icon: '<MailIcon />',
    helper: 'We will never share your email.',
    error: 'Please enter a valid email address.',
    success: 'Email looks good.'
  },
  search: {
    label: 'Search',
    placeholder: 'Search components...',
    icon: '<SearchIcon />',
    helper: 'Press Enter to jump to a match.',
    error: 'No matching component found.',
    success: 'Results are up to date.'
  },
  password: {
    label: 'Password',
    placeholder: 'Enter password',
    icon: '<LockIcon />',
    helper: 'Use at least 8 characters.',
    error: 'Password must be at least 8 characters.',
    success: 'Strong password.'
  },
  otp: {
    label: 'Verification code',
    placeholder: '000000',
    icon: '',
    helper: 'Enter the 6-digit code sent to your email.',
    error: 'Invalid verification code.',
    success: 'Code verified.'
  },
  textarea: {
    label: 'Release notes',
    placeholder: 'Write a short note about this release...',
    icon: '',
    helper: 'Supports plain text.',
    error: 'Message must be at least 12 characters long.',
    success: 'Ready to publish.'
  }
};

function twRadius(r: number, isTextarea: boolean) {
  if (isTextarea) {
    return r === 0 ? 'rounded-none' : r === 8 ? 'rounded-lg' : r === 12 ? 'rounded-xl' : 'rounded-[20px]';
  }
  return r === 0 ? 'rounded-none' : r === 8 ? 'rounded-lg' : r === 12 ? 'rounded-xl' : 'rounded-full';
}

export function buildInputSnippet(tab: FrameworkTab, s: InputSnippetState): string {
  const m = META[s.kind];
  const isTextarea = s.kind === 'textarea';
  const isOtp = s.kind === 'otp';
  const statusMsg =
    s.status === 'error'
      ? `errorText="${m.error}"`
      : s.status === 'success'
        ? `successText="${m.success}"`
        : '';

  if (tab === 'react') {
    if (isOtp) {
      return `import { ViOtpInput } from './packages/inputs';

<ViOtpInput
  length={6}
  variant="${s.variant}"
  size="${s.size}"${s.status !== 'default' ? `\n  status="${s.status}"` : ''}${s.showLabel ? `\n  label="${m.label}"` : ''}${s.masked ? '\n  masked\n  maskToggle' : ''}
  ${statusMsg ? `${statusMsg}\n  ` : ''}onComplete={(code) => verify(code)}${s.disabled ? '\n  disabled' : ''}
/>`;
    }
    if (isTextarea) {
      return `import { ViTextarea } from './packages/inputs';

<ViTextarea
  variant="${s.variant}"
  size="${s.size}"${s.status !== 'default' ? `\n  status="${s.status}"` : ''}${s.showLabel ? `\n  label="${m.label}"` : ''}
  placeholder="${m.placeholder}"${statusMsg ? `\n  ${statusMsg}` : ''}
  showCount
  maxLength={180}${s.disabled ? '\n  disabled' : ''}
/>`;
    }
    return `import { ViInput } from './packages/inputs';

<ViInput
  type="${s.kind}"
  variant="${s.variant}"
  size="${s.size}"${s.status !== 'default' ? `\n  status="${s.status}"` : ''}${s.showLabel ? `\n  label="${m.label}"` : ''}
  placeholder="${m.placeholder}"${s.showIcon ? `\n  leadingIcon={${m.icon}}` : ''}${s.kind === 'search' ? '\n  clearable' : ''}${s.kind === 'password' ? '\n  passwordToggle' : ''}${statusMsg ? `\n  ${statusMsg}` : ''}${s.disabled ? '\n  disabled' : ''}
/>`;
  }

  if (tab === 'vue') {
    if (isOtp) {
      return `<script setup lang="ts">
import { ref } from 'vue';
import ViOtpInput from './packages/vue/ViOtpInput.vue';

const code = ref('');
</script>

<template>
  <ViOtpInput
    v-model="code"
    :length="6"
    variant="${s.variant}"
    size="${s.size}"${s.status !== 'default' ? `\n    status="${s.status}"` : ''}${s.showLabel ? `\n    label="${m.label}"` : ''}${s.masked ? '\n    masked\n    mask-toggle' : ''}${s.disabled ? '\n    disabled' : ''}
  />
</template>`;
    }
    if (isTextarea) {
      return `<script setup lang="ts">
import { ref } from 'vue';
import ViTextarea from './packages/vue/ViTextarea.vue';

const notes = ref('');
</script>

<template>
  <ViTextarea
    v-model="notes"
    variant="${s.variant}"
    size="${s.size}"${s.status !== 'default' ? `\n    status="${s.status}"` : ''}${s.showLabel ? `\n    label="${m.label}"` : ''}
    placeholder="${m.placeholder}"${s.disabled ? '\n    disabled' : ''}
  />
</template>`;
    }
    return `<script setup lang="ts">
import { ref } from 'vue';
import ViInput from './packages/vue/ViInput.vue';

const value = ref('');
</script>

<template>
  <ViInput
    v-model="value"
    type="${s.kind}"
    variant="${s.variant}"
    size="${s.size}"${s.status !== 'default' ? `\n    status="${s.status}"` : ''}${s.showLabel ? `\n    label="${m.label}"` : ''}
    placeholder="${m.placeholder}"${s.kind === 'search' ? '\n    clearable' : ''}${s.kind === 'password' ? '\n    password-toggle' : ''}${s.disabled ? '\n    disabled' : ''}
  />
</template>`;
  }

  if (tab === 'angular') {
    const comp = isOtp ? 'ViOtpInputComponent' : isTextarea ? 'ViTextareaComponent' : 'ViInputComponent';
    const tag = isOtp ? 'vi-otp-input' : isTextarea ? 'vi-textarea' : 'vi-input';
    const file = isOtp ? 'vi-otp-input' : isTextarea ? 'vi-textarea' : 'vi-input';
    return `import { Component } from '@angular/core';
import { ${comp} } from './packages/angular/${file}.component';

@Component({
  standalone: true,
  imports: [${comp}],
  template: \`
    <${tag}${isOtp ? '\n      [length]="6"' : isTextarea ? '' : `\n      type="${s.kind}"`}
      variant="${s.variant}"
      size="${s.size}"${s.status !== 'default' ? `\n      status="${s.status}"` : ''}${s.showLabel ? `\n      label="${m.label}"` : ''}${isOtp && s.masked ? '\n      [masked]="true"\n      [maskToggle]="true"' : ''}${!isOtp ? `\n      placeholder="${m.placeholder}"` : ''}${s.disabled ? '\n      [disabled]="true"' : ''}
    ></${tag}>
  \`
})
export class ExampleComponent {}`;
  }

  if (tab === 'vanilla') {
    const rVal = isTextarea ? Math.min(s.radius, 20) : s.radius;
    if (isOtp) {
      return `<!-- Include packages/inputs/vi-input.css -->
<!-- Set --vi-radius-default: ${rVal}px -->
<div class="vi-field vi-field--${s.size} vi-otp-field"${s.disabled ? ' data-disabled="true"' : ''}>${s.showLabel ? `\n  <span class="vi-field__label">${m.label}</span>` : ''}
  <div class="vi-otp-row vi-otp-row--${s.size}" role="group">
    <input class="vi-otp-slot vi-otp-slot--${s.variant} vi-otp-slot--${s.size}" type="${s.masked ? 'password' : 'text'}" inputmode="numeric" maxlength="1" placeholder="0"${s.disabled ? ' disabled' : ''} />
    <input class="vi-otp-slot vi-otp-slot--${s.variant} vi-otp-slot--${s.size}" type="${s.masked ? 'password' : 'text'}" inputmode="numeric" maxlength="1" placeholder="0"${s.disabled ? ' disabled' : ''} />
    <input class="vi-otp-slot vi-otp-slot--${s.variant} vi-otp-slot--${s.size}" type="${s.masked ? 'password' : 'text'}" inputmode="numeric" maxlength="1" placeholder="0"${s.disabled ? ' disabled' : ''} />
    <span class="vi-otp-sep" aria-hidden="true"></span>
    <input class="vi-otp-slot vi-otp-slot--${s.variant} vi-otp-slot--${s.size}" type="${s.masked ? 'password' : 'text'}" inputmode="numeric" maxlength="1" placeholder="0"${s.disabled ? ' disabled' : ''} />
    <input class="vi-otp-slot vi-otp-slot--${s.variant} vi-otp-slot--${s.size}" type="${s.masked ? 'password' : 'text'}" inputmode="numeric" maxlength="1" placeholder="0"${s.disabled ? ' disabled' : ''} />
    <input class="vi-otp-slot vi-otp-slot--${s.variant} vi-otp-slot--${s.size}" type="${s.masked ? 'password' : 'text'}" inputmode="numeric" maxlength="1" placeholder="0"${s.disabled ? ' disabled' : ''} />
  </div>
</div>`;
    }
    if (isTextarea) {
      return `<!-- Include packages/inputs/vi-input.css -->
<!-- Set --vi-radius-default: ${rVal}px -->
<div class="vi-field vi-field--${s.size}"${s.disabled ? ' data-disabled="true"' : ''}>${s.showLabel ? `\n  <label class="vi-field__label">${m.label}</label>` : ''}
  <textarea
    class="vi-textarea-el vi-textarea-el--${s.variant} vi-textarea-el--${s.size}"
    placeholder="${m.placeholder}"${s.status === 'error' ? '\n    data-invalid="true" aria-invalid="true"' : s.status === 'success' ? '\n    data-valid="true"' : ''}${s.disabled ? '\n    disabled' : ''}
  ></textarea>
</div>`;
    }
    return `<!-- Include packages/inputs/vi-input.css -->
<!-- Set --vi-radius-default: ${rVal}px -->
<div class="vi-field vi-field--${s.size}"${s.disabled ? ' data-disabled="true"' : ''}>${s.showLabel ? `\n  <label class="vi-field__label">${m.label}</label>` : ''}
  <div class="vi-input-control vi-input-control--${s.variant} vi-input-control--${s.size}"${s.status === 'error' ? ' data-invalid="true"' : s.status === 'success' ? ' data-valid="true"' : ''}${s.disabled ? ' data-disabled="true"' : ''}>${s.showIcon ? '\n    <span class="vi-input-icon vi-input-icon--lead"><svg>...</svg></span>' : ''}
    <input class="vi-input-el" type="${s.kind}" placeholder="${m.placeholder}"${s.disabled ? ' disabled' : ''} />
  </div>
</div>`;
  }

  if (tab === 'tailwind') {
    const h = s.size === 'sm' ? 'h-8 px-3 text-xs' : s.size === 'md' ? 'h-10 px-3.5 text-sm' : 'h-11 px-4 text-[15px]';
    const surf =
      s.variant === 'filled'
        ? 'bg-zinc-200/80 dark:bg-zinc-800 border-transparent focus:bg-white dark:focus:bg-zinc-950'
        : 'bg-zinc-100 dark:bg-zinc-900 border-transparent focus:bg-white dark:focus:bg-zinc-950';
    const borderStatus =
      s.status === 'error'
        ? 'border-red-500'
        : s.status === 'success'
          ? 'border-emerald-500'
          : 'focus:border-zinc-500';
    const r = twRadius(s.radius, isTextarea);
    if (isOtp) {
      const slot = s.size === 'sm' ? 'h-8 w-8 text-sm' : s.size === 'md' ? 'h-10 w-10 text-base' : 'h-11 w-11 text-lg';
      return `<!-- Vi OTP Input (Tailwind) -->
<div class="inline-flex flex-col items-center gap-1.5">${s.showLabel ? `\n  <span class="text-[13px] font-semibold">${m.label}</span>` : ''}
  <div class="inline-flex items-center gap-2" role="group">
    ${s.masked ? `<div class="relative inline-flex items-center justify-center">\n      <input type="password" inputmode="numeric" maxlength="1" class="${slot} ${r} border ${surf} ${borderStatus} text-center font-semibold text-transparent tabular-nums outline-none selection:bg-transparent selection:text-transparent" />\n      <!-- Render centered geometric dot when filled -->\n      <span class="pointer-events-none absolute h-2 w-2 rounded-full bg-zinc-950 dark:bg-zinc-50" aria-hidden="true"></span>\n    </div>` : `<input type="text" inputmode="numeric" maxlength="1" class="${slot} ${r} border ${surf} ${borderStatus} text-center font-semibold tabular-nums outline-none" />`}
    <!-- Repeat 6 slots with optional w-2 h-[1.5px] rounded-full bg-zinc-500 separator -->
  </div>
</div>`;
    }
    if (isTextarea) {
      const taSize = s.size === 'sm' ? 'min-h-[72px] px-3 py-2.5 text-xs' : s.size === 'md' ? 'min-h-[92px] px-3.5 py-3 text-sm' : 'min-h-[116px] px-4 py-3.5 text-[15px]';
      return `<!-- Vi Textarea (Tailwind) -->
<div class="flex flex-col gap-1.5 w-full">${s.showLabel ? `\n  <label class="text-[13px] font-semibold">${m.label}</label>` : ''}
  <textarea
    placeholder="${m.placeholder}"${s.disabled ? '\n    disabled' : ''}
    class="w-full border outline-none ${taSize} ${r} ${surf} ${borderStatus} transition-colors duration-[140ms] focus:duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] disabled:opacity-50"
  ></textarea>
</div>`;
    }
    return `<!-- Vi Input (Tailwind) -->
<div class="flex flex-col gap-1.5 w-full">${s.showLabel ? `\n  <label class="text-[13px] font-semibold">${m.label}</label>` : ''}
  <input
    type="${s.kind}"
    placeholder="${m.placeholder}"${s.disabled ? '\n    disabled' : ''}
    class="w-full border outline-none ${h} ${r} ${surf} ${borderStatus} transition-colors duration-[140ms] focus:duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] disabled:opacity-50"
  />
</div>`;
  }

  const framerComp = isOtp ? 'ViOtpInput' : isTextarea ? 'ViTextarea' : 'ViInput';
  return `// Paste into Framer Assets -> Code
<${framerComp}${isOtp ? '\n  length={6}' : isTextarea ? '' : `\n  type="${s.kind}"`}
  variant="${s.variant}"
  size="${s.size}"
  status="${s.status}"
  label={${s.showLabel ? `"${m.label}"` : '""'}}${isOtp ? `\n  masked={${Boolean(s.masked)}}${s.masked ? '\n  maskToggle' : ''}` : `\n  placeholder="${m.placeholder}"`}
  radius={${isTextarea ? Math.min(s.radius, 20) : s.radius}}
  disabled={${s.disabled}}
/>`;
}
