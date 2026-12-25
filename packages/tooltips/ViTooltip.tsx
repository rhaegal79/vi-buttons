import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-tooltip.css';

export type TooltipVariant = 'solid' | 'surface';
export type TooltipSize = 'sm' | 'md' | 'lg';
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface ViTooltipProps {
  content: ReactNode;
  description?: ReactNode;
  variant?: TooltipVariant;
  size?: TooltipSize;
  placement?: TooltipPlacement;
  showArrow?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayMs?: number;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

function getMotionOffsets(placement: TooltipPlacement) {
  if (placement === 'top') return { x: '-50%', yFrom: 4, xFrom: 0 };
  if (placement === 'bottom') return { x: '-50%', yFrom: -4, xFrom: 0 };
  if (placement === 'left') return { y: '-50%', xFrom: 4, yFrom: 0 };
  return { y: '-50%', xFrom: -4, yFrom: 0 };
}

export function ViTooltip({
  content,
  description,
  variant = 'solid',
  size = 'md',
  placement = 'top',
  showArrow = true,
  open,
  defaultOpen = false,
  onOpenChange,
  delayMs = 120,
  disabled = false,
  children,
  className = ''
}: ViTooltipProps) {
  const tipId = useId();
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
            initial={{
              opacity: 0,
              scale: 0.96,
              x: isVert ? '-50%' : offsets.xFrom,
              y: isVert ? offsets.yFrom : '-50%'
            }}
            animate={{
              opacity: 1,
              scale: 1,
              x: isVert ? '-50%' : 0,
              y: isVert ? 0 : '-50%',
              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              x: isVert ? '-50%' : offsets.xFrom,
              y: isVert ? offsets.yFrom : '-50%',
              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
            }}
          >
            <span className="vi-tooltip-title">{content}</span>
            {isRich && <span className="vi-tooltip-desc">{description}</span>}
            {showArrow && <span className="vi-tooltip-arrow" aria-hidden="true" />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
