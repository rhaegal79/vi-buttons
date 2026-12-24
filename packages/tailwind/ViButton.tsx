import type { ButtonHTMLAttributes, ReactNode } from 'react';

const STYLE_MAP = {
  primary: 'bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200',
  secondary: 'bg-white text-neutral-950 border border-neutral-200 hover:bg-neutral-100 hover:border-neutral-400 dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-800',
  outline: 'bg-transparent text-neutral-950 border border-neutral-400 hover:bg-neutral-100 dark:text-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800',
  ghost: 'bg-transparent text-neutral-950 hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800',
  destructive: 'bg-red-600 text-white hover:bg-red-700'
} as const;

const SIZE_MAP = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-[15px] gap-2',
  xl: 'h-12 px-6 text-base gap-2.5'
} as const;

export function ViTailwindButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  leadingIcon,
  trailingIcon,
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof STYLE_MAP;
  size?: keyof typeof SIZE_MAP;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={props.disabled || loading}
      className={[
        'inline-flex items-center justify-center font-semibold rounded-[var(--vi-radius-default,8px)]',
        'transition-[background-color,border-color,color,opacity,transform] duration-[140ms] hover:duration-[220ms] focus-visible:duration-[220ms] active:duration-[220ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]',
        'active:scale-[0.975] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white',
        'disabled:opacity-50 disabled:pointer-events-none motion-reduce:transition-none',
        STYLE_MAP[variant],
        SIZE_MAP[size],
        className
      ].join(' ')}
      {...props}
    >
      {!loading && leadingIcon}
      <span>{children}</span>
      {!loading && trailingIcon}
    </button>
  );
}
