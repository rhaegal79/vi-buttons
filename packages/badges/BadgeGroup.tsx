import type { ReactNode } from 'react';
import { ViArrowGlyph, ViBadge, type BadgeSize, type BadgeTone } from './ViBadge';
import './vi-badge.css';

export type BadgeGroupStyle = 'subtle' | 'soft';
export type BadgePosition = 'leading' | 'trailing';

export interface BadgeGroupProps {
  badge: ReactNode;
  message: ReactNode;
  variant?: BadgeGroupStyle;
  tone?: BadgeTone;
  size?: BadgeSize;
  position?: BadgePosition;
  arrow?: boolean;
  disabled?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function BadgeGroup({
  badge,
  message,
  variant = 'subtle',
  tone = 'brand',
  size = 'md',
  position = 'leading',
  arrow = true,
  disabled = false,
  href,
  onClick,
  className = ''
}: BadgeGroupProps) {
  const toneClass = disabled ? 'disabled' : tone;
  const cls = `vi-badge-group vi-badge-group--${variant} vi-badge-group--${size} vi-badge-group--${position} vi-tone--${toneClass} ${className}`.trim();

  const innerBadge = (
    <ViBadge
      className="vi-badge-group__badge"
      variant={variant === 'soft' ? 'solid' : 'outline'}
      tone={tone}
      size={size}
      disabled={disabled}
    >
      {badge}
    </ViBadge>
  );

  const content = (
    <>
      {position === 'leading' && innerBadge}
      <span className="vi-badge-group__message">{message}</span>
      {arrow && position === 'leading' && (
        <span className="vi-badge-group__arrow" aria-hidden="true">
          <ViArrowGlyph />
        </span>
      )}
      {position === 'trailing' && innerBadge}
    </>
  );

  if (href && !disabled) {
    return (
      <a href={href} className={cls} onClick={onClick}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={cls}
      disabled={disabled}
      data-disabled={disabled || undefined}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
