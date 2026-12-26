import type { CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import {
  CloseGlyph,
  FeedbackToneIcon,
  type FeedbackSize,
  type FeedbackStyle,
  type FeedbackTone
} from './ViSnackbar';
import './vi-snackbar-toast.css';

export interface ViToastProps {
  title: string;
  description?: string;
  variant?: FeedbackStyle;
  tone?: FeedbackTone;
  size?: FeedbackSize;
  showIcon?: boolean;
  actionLabel?: string;
  onAction?: () => void;
  closable?: boolean;
  onClose?: () => void;
  showProgress?: boolean;
  durationMs?: number;
  className?: string;
}

export interface ViToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: FeedbackStyle;
  tone?: FeedbackTone;
  actionLabel?: string;
  onAction?: () => void;
  showProgress?: boolean;
  durationMs?: number;
}

export interface ViToastStackProps {
  items: ViToastItem[];
  variant?: FeedbackStyle;
  size?: FeedbackSize;
  onDismiss: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}

export function ViToast({
  title,
  description,
  variant = 'filled',
  tone = 'neutral',
  size = 'md',
  showIcon = true,
  actionLabel,
  onAction,
  closable = true,
  onClose,
  showProgress = false,
  durationMs = 4500,
  className = ''
}: ViToastProps) {
  const prefersReduced = useReducedMotion();
  const iconPx = size === 'sm' ? 14 : size === 'lg' ? 17 : 15;
  const closePx = size === 'sm' ? 11 : 12;

  return (
    <motion.div
      layout="position"
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-live={tone === 'danger' ? 'assertive' : 'polite'}
      className={`vi-toast vi-fb--${variant} vi-fb--${tone} vi-toast--${size} ${className}`.trim()}
      style={{ '--vi-toast-dur': `${durationMs}ms` } as CSSProperties}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
      animate={
        prefersReduced
          ? { opacity: 1, transition: { duration: 0.01 } }
          : { opacity: 1, y: 0, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }
      }
      exit={
        prefersReduced
          ? { opacity: 0, transition: { duration: 0.01 } }
          : { opacity: 0, y: -6, scale: 0.96, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }
      }
    >
      {showIcon && (
        <span className="vi-fb-icon" aria-hidden="true">
          <FeedbackToneIcon tone={tone} size={iconPx} />
        </span>
      )}

      <div className="vi-toast-body">
        <div className="vi-toast-head">
          <span className="vi-toast-title">{title}</span>
          {closable && (
            <button
              type="button"
              className="vi-fb-close"
              aria-label="Dismiss toast"
              onClick={onClose}
            >
              <CloseGlyph size={closePx} />
            </button>
          )}
        </div>

        {description && <p className="vi-toast-desc">{description}</p>}

        {actionLabel && (
          <div className="vi-toast-action-row">
            <button type="button" className="vi-fb-action" onClick={onAction}>
              {actionLabel}
            </button>
          </div>
        )}
      </div>

      {showProgress && (
        <div className="vi-toast-progress" aria-hidden="true">
          <div className="vi-toast-progress-bar" />
        </div>
      )}
    </motion.div>
  );
}

export function ViToastStack({
  items,
  variant = 'filled',
  size = 'md',
  onDismiss,
  className = '',
  ariaLabel = 'Notifications'
}: ViToastStackProps) {
  return (
    <div className={`vi-toast-stack ${className}`.trim()} aria-label={ariaLabel}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item) => (
          <ViToast
            key={item.id}
            title={item.title}
            description={item.description}
            variant={item.variant ?? variant}
            tone={item.tone ?? 'neutral'}
            size={size}
            actionLabel={item.actionLabel}
            onAction={item.onAction}
            showProgress={item.showProgress}
            durationMs={item.durationMs}
            onClose={() => onDismiss(item.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
