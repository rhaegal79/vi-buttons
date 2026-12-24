import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import type { SelectionCardStyle, SelectionSize, SelectionVariant } from './ViCheckbox';
import './vi-selection.css';

interface RadioGroupCtxValue {
  name: string;
  value?: string;
  onSelect: (val: string) => void;
  size: SelectionSize;
  variant: SelectionVariant;
  cardStyle?: SelectionCardStyle;
  error: boolean;
  disabled: boolean;
}

const RadioGroupCtx = createContext<RadioGroupCtxValue | null>(null);

export interface ViRadioGroupProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  size?: SelectionSize;
  variant?: SelectionVariant;
  cardStyle?: SelectionCardStyle;
  error?: boolean;
  errorText?: string;
  disabled?: boolean;
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
}

export function ViRadioGroup({
  value,
  defaultValue,
  onChange,
  name,
  orientation = 'vertical',
  size = 'md',
  variant = 'default',
  cardStyle,
  error = false,
  errorText,
  disabled = false,
  ariaLabel,
  children,
  className = ''
}: ViRadioGroupProps) {
  const autoName = useId();
  const groupName = name ?? autoName;
  const isControlled = value !== undefined;
  const [innerVal, setInnerVal] = useState(defaultValue);
  const current = isControlled ? value : innerVal;

  const handleSelect = (next: string) => {
    if (!isControlled) setInnerVal(next);
    onChange?.(next);
  };

  return (
    <RadioGroupCtx.Provider
      value={{ name: groupName, value: current, onSelect: handleSelect, size, variant, cardStyle, error, disabled }}
    >
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        aria-invalid={error || undefined}
        className={`vi-sel-group${orientation === 'horizontal' ? ' vi-sel-group--horizontal' : ''}${variant === 'card' ? ' vi-sel-group--cards' : ''} ${className}`.trim()}
      >
        {children}
        {error && errorText && (
          <p className="vi-sel-group-err" role="alert">
            {errorText}
          </p>
        )}
      </div>
    </RadioGroupCtx.Provider>
  );
}

export interface ViRadioProps {
  value: string;
  checked?: boolean;
  onChange?: (value: string) => void;
  name?: string;
  size?: SelectionSize;
  variant?: SelectionVariant;
  cardStyle?: SelectionCardStyle;
  label?: string;
  description?: string;
  error?: boolean;
  errorText?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function ViRadio({
  value,
  checked,
  onChange,
  name,
  size,
  variant,
  cardStyle,
  label,
  description,
  error,
  errorText,
  disabled,
  id,
  className = ''
}: ViRadioProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const ctx = useContext(RadioGroupCtx);

  const resolvedName = name ?? ctx?.name ?? autoId;
  const resolvedSize = size ?? ctx?.size ?? 'md';
  const resolvedVariant = variant ?? ctx?.variant ?? 'default';
  const isCard = resolvedVariant === 'card';
  const resolvedCardStyle = cardStyle ?? ctx?.cardStyle ?? (isCard ? 'outline' : 'filled');
  const resolvedError = error ?? ctx?.error ?? false;
  const resolvedDisabled = disabled ?? ctx?.disabled ?? false;
  const isChecked = checked !== undefined ? checked : ctx ? ctx.value === value : false;

  const descText = resolvedError && errorText ? errorText : description;
  const isSingle = !descText;

  const handleChange = () => {
    if (resolvedDisabled) return;
    ctx?.onSelect(value);
    onChange?.(value);
  };

  const rootClass = isCard
    ? `vi-sel-card vi-sel-card--${resolvedCardStyle} vi-sel-card--${resolvedSize} ${className}`.trim()
    : `vi-sel-item vi-sel-item--${resolvedCardStyle} vi-sel-item--${resolvedSize} ${className}`.trim();

  return (
    <label
      htmlFor={inputId}
      className={rootClass}
      data-checked={isChecked || undefined}
      data-single={isSingle || undefined}
      data-invalid={resolvedError || undefined}
      data-disabled={resolvedDisabled || undefined}
    >
      <input
        id={inputId}
        name={resolvedName}
        type="radio"
        value={value}
        checked={isChecked}
        onChange={handleChange}
        disabled={resolvedDisabled}
        aria-invalid={resolvedError || undefined}
        className="vi-sel-native"
      />
      <span className="vi-sel-ctrl-wrap" aria-hidden="true">
        <span
          className={`vi-radio-ring vi-radio-ring--${resolvedSize}`}
          data-checked={isChecked || undefined}
          data-invalid={resolvedError || undefined}
          data-disabled={resolvedDisabled || undefined}
        >
          <motion.span
            className="vi-radio-dot"
            initial={false}
            animate={{
              scale: isChecked ? 1 : 0,
              opacity: isChecked ? 1 : 0
            }}
            transition={{
              duration: isChecked ? VI_DURATION_ENTER : VI_DURATION_EXIT,
              ease: VI_EASE
            }}
          />
        </span>
      </span>

      {(label || descText) && (
        <span className="vi-sel-copy">
          {label && <span className="vi-sel-label">{label}</span>}
          {descText && (
            <span className={`vi-sel-desc${resolvedError && errorText ? ' vi-sel-desc--error' : ''}`}>
              {descText}
            </span>
          )}
        </span>
      )}
    </label>
  );
}
