import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-toggle.css';

export type ToggleVariant = 'filled' | 'outline';
export type ToggleSize = 'sm' | 'md' | 'lg';

export interface ViToggleProps {
  variant?: ToggleVariant;
  size?: ToggleSize;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

const THUMB_TRAVEL: Record<ToggleSize, number> = {
  sm: 14, // filled: 32 - 4 - 14 = 14 | outline: 32 - 8 - 10 = 14
  md: 18, // filled: 40 - 4 - 18 = 18 | outline: 40 - 8 - 14 = 18
  lg: 22, // filled: 48 - 4 - 22 = 22 | outline: 48 - 8 - 18 = 22
};

export function ViToggle({
  variant = 'filled',
  size = 'md',
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  id,
  className = '',
  'aria-label': ariaLabel,
}: ViToggleProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const prefersReduced = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const isControlled = checked !== undefined;
  const [innerChecked, setInnerChecked] = useState(defaultChecked);
  const [dragX, setDragX] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const dragMeta = useRef<{
    pointerId: number;
    startX: number;
    baseX: number;
    lastX: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const isChecked = isControlled ? checked : innerChecked;
  const maxTravel = THUMB_TRAVEL[size];
  const previewChecked = dragX !== null ? dragX >= maxTravel / 2 : isChecked;

  const commit = (next: boolean) => {
    if (disabled || next === isChecked) return;
    if (!isControlled) setInnerChecked(next);
    onChange?.(next);
  };

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setInnerChecked(next);
    onChange?.(next);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button !== 0) return;
    const baseX = isChecked ? maxTravel : 0;
    dragMeta.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      baseX,
      lastX: baseX,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const meta = dragMeta.current;
    if (!meta) return;
    const delta = e.clientX - meta.startX;
    if (!meta.moved && Math.abs(delta) > 2) {
      meta.moved = true;
      setDragging(true);
    }
    if (!meta.moved) return;
    const clamped = Math.max(0, Math.min(maxTravel, meta.baseX + delta));
    meta.lastX = clamped;
    setDragX(clamped);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const meta = dragMeta.current;
    if (!meta) return;
    if (e.currentTarget.hasPointerCapture(meta.pointerId)) {
      e.currentTarget.releasePointerCapture(meta.pointerId);
    }
    if (meta.moved) {
      const next = meta.lastX >= maxTravel / 2;
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      setDragging(false);
      setDragX(null);
      dragMeta.current = null;
      commit(next);
      e.preventDefault();
    } else {
      dragMeta.current = null;
    }
  };

  const safeVariant: ToggleVariant = variant === 'outline' ? 'outline' : 'filled';
  const thumbX = dragX !== null ? dragX : isChecked ? maxTravel : 0;

  return (
    <button
      ref={btnRef}
      id={switchId}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={ariaLabel}
      disabled={disabled}
      data-checked={previewChecked || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className={`vi-toggle vi-toggle--${safeVariant} vi-toggle--${size}${dragging ? ' is-dragging' : ''} ${className}`.trim()}
      onClick={() => {
        if (suppressClickRef.current) return;
        toggle();
      }}
    >
      <motion.span
        aria-hidden="true"
        className="vi-toggle-thumb"
        initial={false}
        animate={{
          x: thumbX,
          scaleX: dragging ? 1.08 : 1,
          scaleY: dragging ? 0.96 : 1,
        }}
        transition={
          dragging || prefersReduced
            ? { duration: 0 }
            : {
                duration: previewChecked ? VI_DURATION_ENTER : VI_DURATION_EXIT,
                ease: VI_EASE,
              }
        }
      />
    </button>
  );
}
