import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-tag-chip.css';

export type ChipVariant = 'filled' | 'outline';
export type ChipSize = 'sm' | 'md' | 'lg';
export type ChipGroupMode = 'single' | 'multi';

export interface ViChipProps {
  children: ReactNode;
  variant?: ChipVariant;
  size?: ChipSize;
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  leadingIcon?: ReactNode;
  showCheck?: boolean;
  count?: number;
  removable?: boolean;
  onRemove?: () => void;
  disabled?: boolean;
  role?: 'button' | 'radio';
  className?: string;
}

function CheckIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5 9.5 17 19 7" />
    </svg>
  );
}

function CloseIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function ViChip({
  children,
  variant = 'filled',
  size = 'md',
  selected,
  defaultSelected = false,
  onSelectedChange,
  leadingIcon,
  showCheck = true,
  count,
  removable = false,
  onRemove,
  disabled = false,
  role = 'button',
  className = ''
}: ViChipProps) {
  const isControlled = selected !== undefined;
  const [innerSel, setInnerSel] = useState(defaultSelected);
  const isSelected = isControlled ? selected : innerSel;

  const checkPx = size === 'sm' ? 11 : size === 'lg' ? 14 : 12;
  const closePx = size === 'sm' ? 10 : size === 'lg' ? 12 : 11;

  const handleToggle = () => {
    if (disabled) return;
    const next = !isSelected;
    if (!isControlled) setInnerSel(next);
    onSelectedChange?.(next);
  };

  const innerContent = (
    <>
      <AnimatePresence initial={false}>
        {showCheck && isSelected && (
          <motion.span
            key="check"
            className="vi-chip-check"
            initial={{ width: 0, opacity: 0, scale: 0.7 }}
            animate={{ width: checkPx, opacity: 1, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
            exit={{ width: 0, opacity: 0, scale: 0.7, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
            aria-hidden="true"
          >
            <CheckIcon size={checkPx} />
          </motion.span>
        )}
      </AnimatePresence>
      {leadingIcon && !(showCheck && isSelected) && (
        <span className="vi-tc-icon" aria-hidden="true">{leadingIcon}</span>
      )}
      <span className="vi-tc-label">{children}</span>
      {count !== undefined && <span className="vi-chip-count">{count}</span>}
    </>
  );

  if (removable) {
    return (
      <motion.span
        layout="position"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
        exit={{ opacity: 0, scale: 0.88, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
        data-selected={isSelected || undefined}
        data-disabled={disabled || undefined}
        className={`vi-chip vi-chip--${variant} vi-chip--${size} vi-chip--removable ${className}`.trim()}
      >
        <button
          type="button"
          className="vi-chip-main"
          role={role}
          disabled={disabled}
          aria-pressed={role === 'button' ? isSelected : undefined}
          aria-checked={role === 'radio' ? isSelected : undefined}
          onClick={handleToggle}
        >
          {innerContent}
        </button>
        <button
          type="button"
          className="vi-tc-remove"
          disabled={disabled}
          aria-label={`Remove ${typeof children === 'string' ? children : 'chip'}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
        >
          <CloseIcon size={closePx} />
        </button>
      </motion.span>
    );
  }

  return (
    <motion.button
      layout="position"
      type="button"
      role={role}
      disabled={disabled}
      aria-pressed={role === 'button' ? isSelected : undefined}
      aria-checked={role === 'radio' ? isSelected : undefined}
      data-selected={isSelected || undefined}
      data-disabled={disabled || undefined}
      className={`vi-chip vi-chip--${variant} vi-chip--${size} ${className}`.trim()}
      onClick={handleToggle}
    >
      {innerContent}
    </motion.button>
  );
}

export interface ChipOption {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
  disabled?: boolean;
}

export interface ViChipGroupProps {
  options: ChipOption[];
  mode?: ChipGroupMode;
  variant?: ChipVariant;
  size?: ChipSize;
  value?: string | string[];
  onChange?: (next: string | string[]) => void;
  showCheck?: boolean;
  'aria-label'?: string;
  className?: string;
}

export function ViChipGroup({
  options,
  mode = 'multi',
  variant = 'filled',
  size = 'md',
  value,
  onChange,
  showCheck = true,
  'aria-label': ariaLabel = 'Filter options',
  className = ''
}: ViChipGroupProps) {
  const isSelected = (id: string) =>
    mode === 'single' ? value === id : Array.isArray(value) && value.includes(id);

  const toggle = (id: string) => {
    if (mode === 'single') {
      onChange?.(value === id ? '' : id);
    } else {
      const curr = Array.isArray(value) ? value : [];
      const next = curr.includes(id) ? curr.filter((item) => item !== id) : [...curr, id];
      onChange?.(next);
    }
  };

  return (
    <div
      role={mode === 'single' ? 'radiogroup' : 'group'}
      aria-label={ariaLabel}
      className={`vi-chip-group ${className}`.trim()}
    >
      {options.map((opt) => (
        <ViChip
          key={opt.id}
          variant={variant}
          size={size}
          role={mode === 'single' ? 'radio' : 'button'}
          selected={isSelected(opt.id)}
          leadingIcon={opt.icon}
          count={opt.count}
          showCheck={showCheck}
          disabled={opt.disabled}
          onSelectedChange={() => toggle(opt.id)}
        >
          {opt.label}
        </ViChip>
      ))}
    </div>
  );
}
