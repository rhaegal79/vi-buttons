import { useId, useState, type TextareaHTMLAttributes } from 'react';
import type { InputSize, InputStatus, InputStyle } from './ViInput';
import './vi-input.css';

export interface ViTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: InputStyle;
  size?: InputSize;
  status?: InputStatus;
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  showCount?: boolean;
  containerClassName?: string;
}

export function ViTextarea({
  variant = 'outline',
  size = 'md',
  status = 'default',
  label,
  helperText,
  errorText,
  successText,
  showCount = false,
  maxLength,
  disabled = false,
  required = false,
  rows = 3,
  id,
  value,
  defaultValue,
  onChange,
  className = '',
  containerClassName = '',
  ...rest
}: ViTextareaProps) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  const hintId = `${textareaId}-hint`;

  const isControlled = value !== undefined;
  const [innerVal, setInnerVal] = useState(String(defaultValue ?? ''));
  const currentVal = isControlled ? String(value ?? '') : innerVal;

  const isError = status === 'error';
  const isSuccess = status === 'success';
  const message = isError ? (errorText ?? helperText) : isSuccess ? (successText ?? helperText) : helperText;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isControlled) setInnerVal(e.target.value);
    onChange?.(e);
  };

  return (
    <div className={`vi-field vi-field--${size} ${containerClassName}`.trim()} data-disabled={disabled || undefined}>
      {(label || showCount) && (
        <div className="vi-field__label-row">
          {label ? (
            <label htmlFor={textareaId} className="vi-field__label">
              {label}
              {required && <span className="vi-field__req" aria-hidden="true">*</span>}
            </label>
          ) : (
            <span />
          )}
          {showCount && (
            <span className="vi-field__count">
              {currentVal.length}
              {maxLength ? ` / ${maxLength}` : ''}
            </span>
          )}
        </div>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        value={currentVal}
        onChange={handleChange}
        disabled={disabled}
        required={required}
        aria-invalid={isError || undefined}
        aria-describedby={message ? hintId : undefined}
        data-invalid={isError || undefined}
        data-valid={isSuccess || undefined}
        className={`vi-textarea-el vi-textarea-el--${variant} vi-textarea-el--${size} ${className}`.trim()}
        {...rest}
      />

      {message && (
        <p
          id={hintId}
          className={`vi-field__hint${isError ? ' vi-field__hint--error' : isSuccess ? ' vi-field__hint--success' : ''}`}
          role={isError ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
