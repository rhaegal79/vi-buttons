import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-tag-chip.css';

export type TagVariant = 'soft' | 'filled' | 'outline';
export type TagSize = 'sm' | 'md' | 'lg';
export type TagTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface ViTagProps {
  children: ReactNode;
  variant?: TagVariant;
  size?: TagSize;
  tone?: TagTone;
  leadingIcon?: ReactNode;
  dot?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  disabled?: boolean;
  className?: string;
}

function CloseIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function ViTag({
  children,
  variant = 'soft',
  size = 'md',
  tone = 'neutral',
  leadingIcon,
  dot = false,
  removable = false,
  onRemove,
  disabled = false,
  className = ''
}: ViTagProps) {
  const closePx = size === 'sm' ? 10 : size === 'lg' ? 12 : 11;

  return (
    <motion.span
      layout="position"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
      exit={{ opacity: 0, scale: 0.88, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
      data-disabled={disabled || undefined}
      className={`vi-tag vi-tag--${variant} vi-tag--${size} vi-tag--${tone}${removable ? ' vi-tag--removable' : ''} ${className}`.trim()}
    >
      {dot && <span className="vi-tc-dot" aria-hidden="true" />}
      {leadingIcon && <span className="vi-tc-icon" aria-hidden="true">{leadingIcon}</span>}
      <span className="vi-tc-label">{children}</span>
      {removable && (
        <button
          type="button"
          className="vi-tc-remove"
          disabled={disabled}
          aria-label={`Remove ${typeof children === 'string' ? children : 'tag'}`}
          onClick={onRemove}
        >
          <CloseIcon size={closePx} />
        </button>
      )}
    </motion.span>
  );
}
