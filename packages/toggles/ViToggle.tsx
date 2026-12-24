import { useId, useState } from 'react';
import { motion } from 'framer-motion';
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
  const isControlled = checked !== undefined;
  const [innerChecked, setInnerChecked] = useState(defaultChecked);
  const isChecked = isControlled ? checked : innerChecked;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setInnerChecked(next);
    onChange?.(next);
  };

  const safeVariant: ToggleVariant = variant === 'outline' ? 'outline' : 'filled';

  return (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={ariaLabel}
      disabled={disabled}
      data-checked={isChecked || undefined}
      className={`vi-toggle vi-toggle--${safeVariant} vi-toggle--${size} ${className}`.trim()}
      onClick={toggle}
    >
      <motion.span
        aria-hidden="true"
        className="vi-toggle-thumb"
        initial={false}
        animate={{ x: isChecked ? THUMB_TRAVEL[size] : 0 }}
        transition={{
          duration: isChecked ? VI_DURATION_ENTER : VI_DURATION_EXIT,
          ease: VI_EASE,
        }}
      />
    </button>
  );
}
