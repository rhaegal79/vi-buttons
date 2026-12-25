import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring
} from 'framer-motion';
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
  indicator?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delayMs?: number;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

const ORIGIN_MAP: Record<TooltipPlacement, string> = {
  top: 'bottom center',
  bottom: 'top center',
  left: 'right center',
  right: 'left center'
};

function getMotionOffsets(placement: TooltipPlacement) {
  if (placement === 'top') return { yFrom: 6, xFrom: 0 };
  if (placement === 'bottom') return { yFrom: -6, xFrom: 0 };
  if (placement === 'left') return { xFrom: 6, yFrom: 0 };
  return { xFrom: -6, yFrom: 0 };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function ViTooltip({
  content,
  description,
  icon,
  variant = 'filled',
  size = 'md',
  placement = 'top',
  indicator = true,
  open,
  defaultOpen = false,
  onOpenChange,
  delayMs = 80,
  disabled = false,
  children,
  className = ''
}: ViTooltipProps) {
  const tipId = useId();
  const prefersReduced = useReducedMotion();
  const isControlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const timerRef = useRef<number | null>(null);
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  const trackX = useMotionValue(0);
  const trackY = useMotionValue(0);
  const springX = useSpring(trackX, { stiffness: 360, damping: 28, mass: 0.5 });
  const springY = useSpring(trackY, { stiffness: 360, damping: 28, mass: 0.5 });

  const visible = !disabled && (isControlled ? open : innerOpen);
  const isVert = placement === 'top' || placement === 'bottom';
  const isRich = Boolean(description);
  const offsets = getMotionOffsets(placement);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  useEffect(() => {
    if (isControlled || prefersReduced) {
      trackX.set(0);
      trackY.set(0);
    }
  }, [isControlled, prefersReduced, placement, trackX, trackY]);

  const setOpenState = (next: boolean) => {
    if (!isControlled) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const handleEnter = () => {
    if (disabled) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpenState(true), delayMs);
  };

  const handleMove = (e: MouseEvent<HTMLSpanElement>) => {
    if (prefersReduced || isControlled || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    if (isVert) {
      const dx = ((e.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width / 2, 1)) * 6;
      trackX.set(clamp(dx, -6, 6));
      trackY.set(0);
    } else {
      const dy = ((e.clientY - (rect.top + rect.height / 2)) / Math.max(rect.height / 2, 1)) * 6;
      trackY.set(clamp(dy, -6, 6));
      trackX.set(0);
    }
  };

  const handleLeave = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    trackX.set(0);
    trackY.set(0);
    setOpenState(false);
  };

  const leadingAccent = icon ? (
    <span className="vi-tooltip-icon" aria-hidden="true">
      {icon}
    </span>
  ) : indicator ? (
    <span className="vi-tooltip-dot" aria-hidden="true" />
  ) : null;

  return (
    <span
      ref={wrapRef}
      className={`vi-tooltip-wrap ${className}`.trim()}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onFocus={() => !disabled && setOpenState(true)}
      onBlur={handleLeave}
      aria-describedby={visible ? tipId : undefined}
    >
      {children}

      <AnimatePresence>
        {visible && (
          <span className={`vi-tooltip-pos vi-tooltip-pos--${placement}`}>
            <motion.span
              className="vi-tooltip-track"
              style={{ x: springX, y: springY }}
            >
              <motion.span
                id={tipId}
                role="tooltip"
                className={`vi-tooltip vi-tooltip--${variant} vi-tooltip--${size}${isRich ? ' vi-tooltip--rich' : ''}`}
                style={{ transformOrigin: ORIGIN_MAP[placement] }}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 0.94,
                        filter: 'blur(4px)',
                        x: offsets.xFrom,
                        y: offsets.yFrom
                      }
                }
                animate={
                  prefersReduced
                    ? { opacity: 1, transition: { duration: 0.01 } }
                    : {
                        opacity: 1,
                        scale: 1,
                        filter: 'blur(0px)',
                        x: 0,
                        y: 0,
                        transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                      }
                }
                exit={
                  prefersReduced
                    ? { opacity: 0, transition: { duration: 0.01 } }
                    : {
                        opacity: 0,
                        scale: 0.94,
                        filter: 'blur(4px)',
                        x: offsets.xFrom,
                        y: offsets.yFrom,
                        transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                      }
                }
              >
                {isRich ? (
                  <>
                    <span className="vi-tooltip-rich-head">
                      {leadingAccent}
                      <span className="vi-tooltip-title">{content}</span>
                    </span>
                    <span className="vi-tooltip-inner vi-tooltip-inner--rich">
                      <span className="vi-tooltip-desc">{description}</span>
                    </span>
                  </>
                ) : (
                  <span className="vi-tooltip-inner">
                    {leadingAccent}
                    <span className="vi-tooltip-title">{content}</span>
                  </span>
                )}
              </motion.span>
            </motion.span>
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}
