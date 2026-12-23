import type { ReactNode } from 'react';
import './vi-button-group.css';

export type ButtonGroupSize = 'sm' | 'md' | 'lg' | 'xl';
export type ButtonGroupOrientation = 'horizontal' | 'vertical';
export type ButtonGroupVariant = 'primary' | 'floating' | 'glass';

export interface ButtonGroupAction {
  id: string;
  label?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
}

export interface ButtonGroupProps {
  items: ButtonGroupAction[];
  orientation?: ButtonGroupOrientation;
  size?: ButtonGroupSize;
  variant?: ButtonGroupVariant;
  ariaLabel?: string;
  className?: string;
}

export function ButtonGroup({
  items,
  orientation = 'horizontal',
  size = 'md',
  variant = 'primary',
  ariaLabel = 'Action group',
  className = ''
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`vi-bg-group vi-bg-group--${orientation} vi-bg-group--${size} vi-bg-group--${variant} ${className}`.trim()}
    >
      {items.map((item) => {
        const iconOnly = !item.label && Boolean(item.leadingIcon || item.trailingIcon);
        return (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            aria-label={item.ariaLabel ?? item.label}
            onClick={item.onClick}
            className={`vi-bg-item${iconOnly ? ' vi-bg-item--icon-only' : ''}`}
          >
            {item.leadingIcon}
            {item.label && <span>{item.label}</span>}
            {item.trailingIcon}
          </button>
        );
      })}
    </div>
  );
}
