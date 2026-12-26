import { motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-snackbar-toast.css';

export type FeedbackStyle = 'filled' | 'outline';
export type FeedbackTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
export type FeedbackSize = 'sm' | 'md' | 'lg';

export interface ViSnackbarProps {
  message: string;
  variant?: FeedbackStyle;
  tone?: FeedbackTone;
  size?: FeedbackSize;
  showIcon?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  closable?: boolean;
  onClose?: () => void;
  className?: string;
}

export function FeedbackToneIcon({ tone, size = 14 }: { tone: FeedbackTone; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true
  };
  if (tone === 'success') {
    return (
      <svg {...common}>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  }
  if (tone === 'warning') {
    return (
      <svg {...common}>
        <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
    );
  }
  if (tone === 'danger') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-6 6m0-6 6 6" />
      </svg>
    );
  }
  if (tone === 'info') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5m0-8h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CloseGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function ViSnackbar({
  message,
  variant = 'filled',
  tone = 'neutral',
  size = 'md',
  showIcon = true,
  actionLabel,
  onAction,
  closable = true,
  onClose,
  className = ''
}: ViSnackbarProps) {
  const prefersReduced = useReducedMotion();
  const iconPx = size === 'sm' ? 12 : size === 'lg' ? 15 : 13;
  const closePx = size === 'sm' ? 11 : 12;

  return (
    <motion.div
      layout="position"
      role="status"
      aria-live="polite"
      className={`vi-snackbar vi-fb--${variant} vi-fb--${tone} vi-snackbar--${size} ${className}`.trim()}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
      animate={
        prefersReduced
          ? { opacity: 1, transition: { duration: 0.01 } }
          : { opacity: 1, y: 0, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }
      }
      exit={
        prefersReduced
          ? { opacity: 0, transition: { duration: 0.01 } }
          : { opacity: 0, y: 4, scale: 0.96, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }
      }
    >
      <div className="vi-snackbar-lead">
        {showIcon && (
          <span className="vi-fb-icon" aria-hidden="true">
            <FeedbackToneIcon tone={tone} size={iconPx} />
          </span>
        )}
        <span className="vi-snackbar-msg">{message}</span>
      </div>

      {(actionLabel || closable) && (
        <div className="vi-snackbar-actions">
          {actionLabel && (
            <button type="button" className="vi-fb-action" onClick={onAction}>
              {actionLabel}
            </button>
          )}
          {closable && (
            <button
              type="button"
              className="vi-fb-close"
              aria-label="Dismiss notification"
              onClick={onClose}
            >
              <CloseGlyph size={closePx} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
