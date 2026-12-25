import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-tooltip.css';

export type TooltipVariant = 'filled' | 'outline';
export type TooltipSize = 'sm' | 'md' | 'lg';
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface ViTooltipProps {
  content: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  variant?: TooltipVariant;
  size?: TooltipSize;
  placement?: TooltipPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayMs?: number;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

function getMotionOffsets(placement: TooltipPlacement) {
  if (placement === 'top') return { yFrom: 4, xFrom: 0 };
  if (placement === 'bottom') return { yFrom: -4, xFrom: 0 };
  if (placement === 'left') return { xFrom: 4, yFrom: 0 };
  return { xFrom: -4, yFrom: 0 };
}

export function ViTooltip({
  content,
  description,
  icon,
  variant = 'filled',
  size = 'md',
  placement = 'top',
  open,
  defaultOpen = false,
  onOpenChange,
  delayMs = 120,
  disabled = false,
  children,
  className = ''
}: ViTooltipProps) {
  const tipId = useId();
  const prefersReduced = useReducedMotion();
  const isControlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const timerRef = useRef<number | null>(null);

  const visible = !disabled && (isControlled ? open : innerOpen);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const setOpenState = (next: boolean) => {
    if (!isControlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const handleEnter = () => {
    if (disabled) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpenState(true), delayMs);
  };

  const handleLeave = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setOpenState(false);
  };

  const isRich = Boolean(description);
  const offsets = getMotionOffsets(placement);
  const isVert = placement === 'top' || placement === 'bottom';

  return (
    <span
      className={`vi-tooltip-wrap ${className}`.trim()}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={() => !disabled && setOpenState(true)}
      onBlur={handleLeave}
      aria-describedby={visible ? tipId : undefined}
    >
      {children}

      <AnimatePresence>
        {visible && (
          <motion.span
            id={tipId}
            role="tooltip"
            className={`vi-tooltip vi-tooltip--${variant} vi-tooltip--${size} vi-tooltip--${placement}${isRich ? ' vi-tooltip--rich' : ''}`}
            initial={
              prefersReduced
                ? { opacity: 0, x: isVert ? '-50%' : 0, y: isVert ? 0 : '-50%' }
                : {
                    opacity: 0,
                    scale: 0.96,
                    filter: 'blur(3px)',
                    x: isVert ? '-50%' : offsets.xFrom,
                    y: isVert ? offsets.yFrom : '-50%'
                  }
            }
            animate={
              prefersReduced
                ? { opacity: 1, x: isVert ? '-50%' : 0, y: isVert ? 0 : '-50%', transition: { duration: 0.01 } }
                : {
                    opacity: 1,
                    scale: 1,
                    filter: 'blur(0px)',
                    x: isVert ? '-50%' : 0,
                    y: isVert ? 0 : '-50%',
                    transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                  }
            }
            exit={
              prefersReduced
                ? { opacity: 0, x: isVert ? '-50%' : 0, y: isVert ? 0 : '-50%', transition: { duration: 0.01 } }
                : {
                    opacity: 0,
                    scale: 0.96,
                    filter: 'blur(3px)',
                    x: isVert ? '-50%' : offsets.xFrom,
                    y: isVert ? offsets.yFrom : '-50%',
                    transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                  }
            }
          >
            <span className="vi-tooltip-head">
              {icon && <span className="vi-tooltip-icon" aria-hidden="true">{icon}</span>}
              <span className="vi-tooltip-title">{content}</span>
            </span>
            {isRich && <span className="vi-tooltip-desc">{description}</span>}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
