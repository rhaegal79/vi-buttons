import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-toggle.css';

export type ToggleSize = 'sm' | 'md' | 'lg';
export type ToggleVariant = 'switch' | 'row' | 'card';
export type ToggleCardStyle = 'outline' | 'filled';
export type ToggleAlign = 'trailing' | 'leading';

export interface ViToggleProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  size?: ToggleSize;
  variant?: ToggleVariant;
  cardStyle?: ToggleCardStyle;
  align?: ToggleAlign;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

const THUMB_TRAVEL: Record<ToggleSize, number> = {
  sm: 14, // 32 - 2(border) - 4(padding) - 12(thumb)
  md: 18, // 40 - 2(border) - 4(padding) - 16(thumb)
  lg: 22, // 48 - 2(border) - 4(padding) - 20(thumb)
};

export function ViToggle({
  checked,
  defaultChecked = false,
  onChange,
  size = 'md',
  variant = 'switch',
  cardStyle = 'outline',
  align = 'trailing',
  label,
  description,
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

  const transition = {
    duration: isChecked ? VI_DURATION_ENTER : VI_DURATION_EXIT,
    ease: VI_EASE,
  };

  const switchBtn = (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={ariaLabel ?? (variant === 'switch' ? label : undefined)}
      disabled={disabled}
      data-checked={isChecked || undefined}
      className={`vi-toggle vi-toggle--${size} ${variant === 'switch' ? className : ''}`.trim()}
      onClick={(e) => {
        if (variant !== 'switch') e.stopPropagation();
        toggle();
      }}
    >
      <motion.span
        aria-hidden="true"
        className="vi-toggle-thumb"
        initial={false}
        animate={{ x: isChecked ? THUMB_TRAVEL[size] : 0 }}
        transition={transition}
      />
    </button>
  );

  if (variant === 'switch') {
    return switchBtn;
  }

  const isCard = variant === 'card';
  const rootClass = isCard
    ? `vi-toggle-card vi-toggle-card--${cardStyle} vi-toggle-card--${size}${align === 'leading' ? ' vi-toggle-card--leading' : ''} ${className}`.trim()
    : `vi-toggle-row vi-toggle-row--${size}${align === 'leading' ? ' vi-toggle-row--leading' : ''} ${className}`.trim();

  const copyEl = (label || description) && (
    <span className="vi-toggle-copy">
      {label && <span className="vi-toggle-label">{label}</span>}
      {description && <span className="vi-toggle-desc">{description}</span>}
    </span>
  );

  return (
    <div
      className={rootClass}
      data-checked={isChecked || undefined}
      data-disabled={disabled || undefined}
      onClick={toggle}
    >
      {align === 'leading' ? (
        <>
          {switchBtn}
          {copyEl}
        </>
      ) : (
        <>
          {copyEl}
          {switchBtn}
        </>
      )}
    </div>
  );
}
