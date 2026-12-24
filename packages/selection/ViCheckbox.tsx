import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-selection.css';

export type SelectionSize = 'sm' | 'md' | 'lg';
export type SelectionVariant = 'default' | 'card';
export type SelectionCardStyle = 'outline' | 'filled';

export interface ViCheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  size?: SelectionSize;
  variant?: SelectionVariant;
  cardStyle?: SelectionCardStyle;
  label?: string;
  description?: string;
  error?: boolean;
  errorText?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
}

export function ViCheckbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  onChange,
  size = 'md',
  variant = 'default',
  cardStyle,
  label,
  description,
  error = false,
  errorText,
  disabled = false,
  id,
  name,
  className = ''
}: ViCheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isControlled = checked !== undefined;
  const [innerChecked, setInnerChecked] = useState(defaultChecked);
  const isChecked = isControlled ? checked : innerChecked;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;
    if (!isControlled) setInnerChecked(next);
    onChange?.(next);
  };

  const active = isChecked || indeterminate;
  const isCard = variant === 'card';
  const resolvedCardStyle = cardStyle ?? (isCard ? 'outline' : 'filled');
  const descText = error && errorText ? errorText : description;
  const isSingle = !descText;
  const enter = { duration: VI_DURATION_ENTER, ease: VI_EASE };
  const exit = { duration: VI_DURATION_EXIT, ease: VI_EASE };

  const rootClass = isCard
    ? `vi-sel-card vi-sel-card--${resolvedCardStyle} vi-sel-card--${size} ${className}`.trim()
    : `vi-sel-item vi-sel-item--${resolvedCardStyle} vi-sel-item--${size} ${className}`.trim();

  return (
    <label
      htmlFor={inputId}
      className={rootClass}
      data-checked={active || undefined}
      data-single={isSingle || undefined}
      data-invalid={error || undefined}
      data-disabled={disabled || undefined}
    >
      <input
        ref={inputRef}
        id={inputId}
        name={name}
        type="checkbox"
        checked={isChecked}
        onChange={handleChange}
        disabled={disabled}
        aria-invalid={error || undefined}
        className="vi-sel-native"
      />
      <span className="vi-sel-ctrl-wrap" aria-hidden="true">
        <span
          className={`vi-cb-box vi-cb-box--${size}`}
          data-checked={isChecked || undefined}
          data-indeterminate={indeterminate || undefined}
          data-invalid={error || undefined}
          data-disabled={disabled || undefined}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {indeterminate ? (
              <motion.path
                key="minus"
                d="M3.5 8h9"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1, transition: enter }}
                exit={{ pathLength: 0, opacity: 0, transition: exit }}
              />
            ) : (
              <motion.path
                key="check"
                d="M3.2 8.4 6.5 11.7 12.8 4.8"
                initial={false}
                animate={{
                  pathLength: isChecked ? 1 : 0,
                  opacity: isChecked ? 1 : 0
                }}
                transition={isChecked ? enter : exit}
              />
            )}
          </svg>
        </span>
      </span>

      {(label || descText) && (
        <span className="vi-sel-copy">
          {label && <span className="vi-sel-label">{label}</span>}
          {descText && (
            <span className={`vi-sel-desc${error && errorText ? ' vi-sel-desc--error' : ''}`}>
              {descText}
            </span>
          )}
        </span>
      )}
    </label>
  );
}
