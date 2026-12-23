import type { ButtonHTMLAttributes, ReactNode } from 'react';
import '../vanilla/vi-button.css';

export type ButtonStyle = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'glass';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface ViButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonStyle;
  size?: ButtonSize;
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  forcedState?: 'default' | 'hover' | 'pressed' | 'focus' | 'disabled';
}

function ViLoaderIcon() {
  return (
    <svg
      className="vi-loader-icon"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="vi-loader-icon-track"
        cx="10"
        cy="10"
        r="7"
        strokeWidth="1.75"
      />
      <circle
        className="vi-loader-icon-arc"
        cx="10"
        cy="10"
        r="7"
        strokeWidth="1.75"
      />
    </svg>
  );
}

export function ViButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  leadingIcon,
  trailingIcon,
  forcedState,
  disabled,
  className = '',
  children,
  ...rest
}: ViButtonProps) {
  const isDisabled = disabled || loading || forcedState === 'disabled';

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-state={forcedState && forcedState !== 'default' ? forcedState : undefined}
      className={`vi-btn vi-btn--${variant} vi-btn--${size} ${className}`.trim()}
      {...rest}
    >
      {loading ? <ViLoaderIcon /> : leadingIcon}
      <span className={loading ? 'vi-btn-loading-text' : undefined}>{children}</span>
      {!loading && trailingIcon}
    </button>
  );
}

export interface ViIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonStyle;
  size?: IconButtonSize;
  loading?: boolean;
  icon: ReactNode;
  'aria-label': string;
  forcedState?: 'default' | 'hover' | 'pressed' | 'focus' | 'disabled';
}

export function ViIconButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  forcedState,
  disabled,
  className = '',
  ...rest
}: ViIconButtonProps) {
  const isDisabled = disabled || loading || forcedState === 'disabled';

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-state={forcedState && forcedState !== 'default' ? forcedState : undefined}
      className={`vi-btn vi-btn--icon vi-btn--${variant} vi-btn--${size} ${className}`.trim()}
      {...rest}
    >
      {loading ? <ViLoaderIcon /> : icon}
    </button>
  );
}
