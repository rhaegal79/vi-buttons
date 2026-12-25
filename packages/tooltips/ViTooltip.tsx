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
  arrow?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayMs?: number;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

const BEAK_PATHS: Record<
  TooltipPlacement,
  { width: number; height: number; viewBox: string; fill: string; stroke: string }
> = {
  top: {
    width: 14,
    height: 7,
    viewBox: '0 0 14 7',
    fill: 'M 0.5 0 L 13.5 0 L 13.5 0.5 C 10.5 0.5 9.1 5.8 7 5.8 C 4.9 5.8 3.5 0.5 0.5 0.5 Z',
    stroke: 'M 0 0.5 C 3.4 0.5 4.9 5.8 7 5.8 C 9.1 5.8 10.6 0.5 14 0.5'
  },
  bottom: {
    width: 14,
    height: 7,
    viewBox: '0 0 14 7',
    fill: 'M 0.5 7 L 13.5 7 L 13.5 6.5 C 10.5 6.5 9.1 1.2 7 1.2 C 4.9 1.2 3.5 6.5 0.5 6.5 Z',
    stroke: 'M 0 6.5 C 3.4 6.5 4.9 1.2 7 1.2 C 9.1 1.2 10.6 6.5 14 6.5'
  },
  left: {
    width: 7,
    height: 14,
    viewBox: '0 0 7 14',
    fill: 'M 0 0.5 L 0.5 0.5 C 0.5 3.5 5.8 4.9 5.8 7 C 5.8 9.1 0.5 10.5 0.5 13.5 L 0 13.5 Z',
    stroke: 'M 0.5 0 C 0.5 3.4 5.8 4.9 5.8 7 C 5.8 9.1 0.5 10.6 0.5 14'
  },
  right: {
    width: 7,
    height: 14,
    viewBox: '0 0 7 14',
    fill: 'M 7 0.5 L 6.5 0.5 C 6.5 3.5 1.2 4.9 1.2 7 C 1.2 9.1 6.5 10.5 6.5 13.5 L 7 13.5 Z',
    stroke: 'M 6.5 0 C 6.5 3.4 1.2 4.9 1.2 7 C 1.2 9.1 6.5 10.6 6.5 14'
  }
};

function TooltipBeak({ placement }: { placement: TooltipPlacement }) {
  const b = BEAK_PATHS[placement];
  return (
    <svg
      className={`vi-tooltip-beak vi-tooltip-beak--${placement}`}
      width={b.width}
      height={b.height}
      viewBox={b.viewBox}
      fill="none"
      aria-hidden="true"
    >
      <path className="vi-tooltip-beak-fill" d={b.fill} fill="var(--vi-tt-bg)" />
      <path
        className="vi-tooltip-beak-stroke"
        d={b.stroke}
        fill="none"
        stroke="var(--vi-tt-border)"
        strokeWidth="1"
      />
    </svg>
  );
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
  arrow = true,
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
            className={`vi-tooltip vi-tooltip--${variant} vi-tooltip--${size} vi-tooltip--${placement}${arrow ? ' vi-tooltip--arrow' : ''}${isRich ? ' vi-tooltip--rich' : ''}`}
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
            {arrow && <TooltipBeak placement={placement} />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
