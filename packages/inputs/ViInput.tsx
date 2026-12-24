import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-input.css';

export type InputStyle = 'outline' | 'filled';
export type InputSize = 'sm' | 'md' | 'lg';
export type InputStatus = 'default' | 'error' | 'success';

export interface ViInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: InputStyle;
  size?: InputSize;
  status?: InputStatus;
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  passwordToggle?: boolean;
  containerClassName?: string;
}

const InfoGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4m0 4h.01" />
  </svg>
);

const CheckGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 13l4 4L19 7" />
  </svg>
);

const CloseGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17 7 7 17M7 7l10 10" />
  </svg>
);

const EyeGlyph = ({ open }: { open: boolean }) =>
  open ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20" />
    </svg>
  );

export function ViInput({
  variant = 'outline',
  size = 'md',
  status = 'default',
  label,
  helperText,
  errorText,
  successText,
  leadingIcon,
  trailingIcon,
  clearable = false,
  onClear,
  passwordToggle = false,
  disabled = false,
  required = false,
  type = 'text',
  id,
  value,
  defaultValue,
  onChange,
  className = '',
  containerClassName = '',
  ...rest
}: ViInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;

  const isControlled = value !== undefined;
  const [innerVal, setInnerVal] = useState(String(defaultValue ?? ''));
  const [showPassword, setShowPassword] = useState(false);

  const currentVal = isControlled ? String(value ?? '') : innerVal;
  const resolvedType = passwordToggle && type === 'password' ? (showPassword ? 'text' : 'password') : type;

  const isError = status === 'error';
  const isSuccess = status === 'success';
  const message = isError ? (errorText ?? helperText) : isSuccess ? (successText ?? helperText) : helperText;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInnerVal(e.target.value);
    onChange?.(e);
  };

  const handleClear = () => {
    if (!isControlled) setInnerVal('');
    onClear?.();
  };

  const swapEnter = { duration: VI_DURATION_ENTER, ease: VI_EASE };
  const swapExit = { duration: VI_DURATION_EXIT, ease: VI_EASE };

  return (
    <div className={`vi-field vi-field--${size} ${containerClassName}`.trim()} data-disabled={disabled || undefined}>
      {label && (
        <div className="vi-field__label-row">
          <label htmlFor={inputId} className="vi-field__label">
            {label}
            {required && <span className="vi-field__req" aria-hidden="true">*</span>}
          </label>
        </div>
      )}

      <div
        className={`vi-input-control vi-input-control--${variant} vi-input-control--${size} ${className}`.trim()}
        data-invalid={isError || undefined}
        data-valid={isSuccess || undefined}
        data-disabled={disabled || undefined}
      >
        {leadingIcon && (
          <span className="vi-input-icon vi-input-icon--lead" aria-hidden="true">
            {leadingIcon}
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          value={currentVal}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          aria-invalid={isError || undefined}
          aria-describedby={message ? hintId : undefined}
          className="vi-input-el"
          {...rest}
        />

        <AnimatePresence initial={false}>
          {clearable && currentVal.length > 0 && !disabled && (
            <motion.button
              key="clear-btn"
              type="button"
              className="vi-input-action"
              aria-label="Clear input"
              onClick={handleClear}
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1, transition: swapEnter }}
              exit={{ opacity: 0, scale: 0.78, transition: swapExit }}
            >
              <CloseGlyph />
            </motion.button>
          )}
        </AnimatePresence>

        {passwordToggle && type === 'password' && (
          <button
            type="button"
            className="vi-input-action"
            disabled={disabled}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={showPassword ? 'open' : 'closed'}
                style={{ display: 'inline-flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}
                initial={{ opacity: 0, scale: 0.76 }}
                animate={{ opacity: 1, scale: 1, transition: swapEnter }}
                exit={{ opacity: 0, scale: 0.76, transition: swapExit }}
              >
                <EyeGlyph open={showPassword} />
              </motion.span>
            </AnimatePresence>
          </button>
        )}

        {!passwordToggle && isError && (
          <span className="vi-input-icon vi-input-icon--error" aria-hidden="true">
            <InfoGlyph />
          </span>
        )}

        {!passwordToggle && isSuccess && (
          <span className="vi-input-icon vi-input-icon--success" aria-hidden="true">
            <CheckGlyph />
          </span>
        )}

        {!passwordToggle && !isError && !isSuccess && trailingIcon && (
          <span className="vi-input-icon" aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </div>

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
