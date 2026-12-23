import type { ReactNode } from 'react';
import type { ButtonGroupSize, ButtonGroupVariant } from './ButtonGroup';
import './vi-button-group.css';

export interface MultiSelectOption<T extends string = string> {
  value: T;
  label?: string;
  icon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface MultiSelectButtonGroupProps<T extends string = string> {
  options: MultiSelectOption<T>[];
  values: T[];
  onChange: (values: T[]) => void;
  size?: ButtonGroupSize;
  variant?: ButtonGroupVariant;
  ariaLabel?: string;
  className?: string;
}

export function MultiSelectButtonGroup<T extends string = string>({
  options,
  values,
  onChange,
  size = 'md',
  variant = 'primary',
  ariaLabel = 'Multi-select options',
  className = ''
}: MultiSelectButtonGroupProps<T>) {
  const toggleValue = (val: T) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`vi-bg-group vi-bg-group--horizontal vi-bg-group--${size} vi-bg-group--${variant} ${className}`.trim()}
    >
      {options.map((opt) => {
        const pressed = values.includes(opt.value);
        const iconOnly = !opt.label && Boolean(opt.icon);
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={pressed}
            data-active={pressed ? 'true' : undefined}
            aria-label={opt.ariaLabel ?? opt.label}
            disabled={opt.disabled}
            onClick={() => !opt.disabled && toggleValue(opt.value)}
            className={`vi-bg-item${iconOnly ? ' vi-bg-item--icon-only' : ''}`}
          >
            {opt.icon}
            {opt.label && <span>{opt.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
