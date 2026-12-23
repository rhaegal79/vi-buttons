import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ButtonGroupSize } from './ButtonGroup';
import './vi-button-group.css';

export interface ToggleOption<T extends string = string> {
  value: T;
  label?: string;
  icon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface ToggleButtonGroupProps<T extends string = string> {
  options: ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: ButtonGroupSize;
  ariaLabel?: string;
  layoutId?: string;
  className?: string;
}

export function ToggleButtonGroup<T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  ariaLabel = 'Options',
  layoutId,
  className = ''
}: ToggleButtonGroupProps<T>) {
  const autoId = useId();
  const indicatorId = layoutId ?? `vi-seg-${autoId}`;
  const prefersReduced = useReducedMotion();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const enabledIndices = options
    .map((o, i) => (o.disabled ? -1 : i))
    .filter((i) => i >= 0);

  const moveFocus = (nextIdx: number) => {
    const opt = options[nextIdx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    btnRefs.current[nextIdx]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (!enabledIndices.length) return;
    const pos = enabledIndices.indexOf(idx);

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(enabledIndices[(pos + 1) % enabledIndices.length]);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocus(enabledIndices[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocus(enabledIndices[enabledIndices.length - 1]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!options[idx]?.disabled) onChange(options[idx].value);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`vi-seg-group vi-seg-group--${size} ${className}`.trim()}
    >
      {options.map((opt, idx) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={opt.ariaLabel ?? opt.label}
            tabIndex={selected ? 0 : -1}
            disabled={opt.disabled}
            onClick={() => !opt.disabled && onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="vi-seg-item"
          >
            {selected && (
              <motion.span
                layoutId={indicatorId}
                className="vi-seg-indicator"
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 460, damping: 34, mass: 0.7 }
                }
                aria-hidden="true"
              />
            )}
            <span className="vi-seg-content">
              {opt.icon}
              {opt.label && <span>{opt.label}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
