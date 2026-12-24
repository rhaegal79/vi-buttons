import type { HTMLAttributes, ReactNode } from 'react';
import './vi-badge.css';

export type BadgeStyle = 'subtle' | 'soft' | 'outline' | 'solid' | 'ghost';
export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface ViBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  children?: ReactNode;
  variant?: BadgeStyle;
  tone?: BadgeTone;
  size?: BadgeSize;
  dot?: boolean;
  leadingIcon?: ReactNode;
  arrow?: boolean;
  onClose?: () => void;
  closeLabel?: string;
  disabled?: boolean;
}

export const ViArrowGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

const CloseGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17 7 7 17M7 7l10 10" />
  </svg>
);

export function ViBadge({
  children,
  variant = 'subtle',
  tone = 'neutral',
  size = 'sm',
  dot = false,
  leadingIcon,
  arrow = false,
  onClose,
  closeLabel = 'Remove',
  disabled = false,
  className = '',
  ...rest
}: ViBadgeProps) {
  const toneClass = disabled ? 'disabled' : tone;
  return (
    <span
      className={`vi-badge vi-badge--${variant} vi-badge--${size} vi-tone--${toneClass} ${className}`.trim()}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      {dot && <span className="vi-badge__dot" aria-hidden="true" />}
      {leadingIcon && (
        <span className="vi-badge__icon" aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      <span className="vi-badge__label">{children}</span>
      {arrow && (
        <span className="vi-badge__arrow" aria-hidden="true">
          <ViArrowGlyph />
        </span>
      )}
      {onClose && (
        <button
          type="button"
          className="vi-badge__close"
          aria-label={closeLabel}
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <CloseGlyph />
        </button>
      )}
    </span>
  );
}
