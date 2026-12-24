import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import type { InputSize, InputStatus, InputStyle } from './ViInput';
import './vi-input.css';

const UPPER_LID_OPEN = 'M2.5 12 C6.2 4 17.8 4 21.5 12';
const UPPER_LID_CLOSED = 'M2.5 11.5 C6.5 16.5 17.5 16.5 21.5 11.5';
const LOWER_LID_OPEN = 'M2.5 12 C6.2 20 17.8 20 21.5 12';

const EyeGlyph = ({ open }: { open: boolean }) => {
  const tr = {
    duration: open ? VI_DURATION_ENTER : VI_DURATION_EXIT,
    ease: VI_EASE
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path
        initial={false}
        animate={{ d: open ? UPPER_LID_OPEN : UPPER_LID_CLOSED }}
        transition={tr}
      />
      <motion.path
        initial={false}
        animate={{
          d: open ? LOWER_LID_OPEN : UPPER_LID_CLOSED,
          opacity: open ? 1 : 0
        }}
        transition={tr}
      />
      <motion.circle
        cx="12"
        cy="12"
        r="3.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        initial={false}
        animate={{
          scale: open ? 1 : 0.3,
          opacity: open ? 1 : 0,
          y: open ? 0 : 2
        }}
        transition={tr}
      />
    </svg>
  );
};

export interface ViOtpInputProps {
  length?: number;
  separator?: boolean;
  masked?: boolean;
  defaultMasked?: boolean;
  maskToggle?: boolean;
  onMaskedChange?: (masked: boolean) => void;
  variant?: InputStyle;
  size?: InputSize;
  status?: InputStatus;
  label?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  containerClassName?: string;
}

export function ViOtpInput({
  length = 6,
  separator = true,
  masked,
  defaultMasked = false,
  maskToggle = false,
  onMaskedChange,
  variant = 'outline',
  size = 'md',
  status = 'default',
  label,
  helperText,
  errorText,
  successText,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  disabled = false,
  required = false,
  id,
  containerClassName = ''
}: ViOtpInputProps) {
  const autoId = useId();
  const groupId = id ?? autoId;
  const hintId = `${groupId}-hint`;
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const isControlled = value !== undefined;
  const [innerVal, setInnerVal] = useState(defaultValue.replace(/\D/g, '').slice(0, length));
  const cleanVal = (isControlled ? value : innerVal).replace(/\D/g, '').slice(0, length);

  const isMaskedControlled = masked !== undefined;
  const [innerMasked, setInnerMasked] = useState(defaultMasked);
  const isMasked = isMaskedControlled ? masked : innerMasked;

  const toggleMasked = () => {
    const next = !isMasked;
    if (!isMaskedControlled) setInnerMasked(next);
    onMaskedChange?.(next);
  };

  const isError = status === 'error';
  const isSuccess = status === 'success';
  const message = isError ? (errorText ?? helperText) : isSuccess ? (successText ?? helperText) : helperText;

  const showMidSep = separator && length >= 6 && length % 2 === 0;
  const midIdx = length / 2;

  const commit = (next: string) => {
    const sanitized = next.replace(/\D/g, '').slice(0, length);
    if (!isControlled) setInnerVal(sanitized);
    onChange?.(sanitized);
    if (sanitized.length === length) onComplete?.(sanitized);
  };

  const focusSlot = (idx: number) => {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    const chars = Array.from({ length }, (_, i) => cleanVal[i] ?? '');
    if (!digits) {
      chars[idx] = '';
      commit(chars.join(''));
      return;
    }
    if (digits.length > 1) {
      let cursor = idx;
      for (const ch of digits) {
        if (cursor >= length) break;
        chars[cursor] = ch;
        cursor += 1;
      }
      commit(chars.join(''));
      focusSlot(Math.min(length - 1, cursor));
      return;
    }
    chars[idx] = digits;
    commit(chars.join(''));
    if (idx < length - 1) focusSlot(idx + 1);
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const chars = Array.from({ length }, (_, i) => cleanVal[i] ?? '');
      if (chars[idx]) {
        e.preventDefault();
        chars[idx] = '';
        commit(chars.join(''));
      } else if (idx > 0) {
        e.preventDefault();
        chars[idx - 1] = '';
        commit(chars.join(''));
        focusSlot(idx - 1);
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      focusSlot(idx - 1);
    } else if (e.key === 'ArrowRight' && idx < length - 1) {
      e.preventDefault();
      focusSlot(idx + 1);
    }
  };

  const handlePaste = (idx: number, e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    e.preventDefault();
    const chars = Array.from({ length }, (_, i) => cleanVal[i] ?? '');
    let cursor = idx;
    for (const ch of pasted) {
      if (cursor >= length) break;
      chars[cursor] = ch;
      cursor += 1;
    }
    commit(chars.join(''));
    focusSlot(Math.min(length - 1, cursor));
  };

  return (
    <div
      className={`vi-field vi-field--${size} vi-otp-field ${containerClassName}`.trim()}
      data-disabled={disabled || undefined}
    >
      {label && (
        <div className="vi-field__label-row">
          <span id={`${groupId}-label`} className="vi-field__label">
            {label}
            {required && <span className="vi-field__req" aria-hidden="true">*</span>}
          </span>
        </div>
      )}

      <div
        role="group"
        aria-labelledby={label ? `${groupId}-label` : undefined}
        aria-describedby={message ? hintId : undefined}
        aria-invalid={isError || undefined}
        className={`vi-otp-row vi-otp-row--${size}`}
      >
        {Array.from({ length }, (_, i) => {
          const digit = cleanVal[i] ?? '';
          return (
            <span key={i} className="vi-otp-unit">
              {showMidSep && i === midIdx && <span className="vi-otp-sep" aria-hidden="true" />}
              <span className="vi-otp-slot-wrap">
                <input
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  type={isMasked ? 'password' : 'text'}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  maxLength={length}
                  value={digit}
                  placeholder={isMasked ? '' : '0'}
                  disabled={disabled}
                  aria-label={`Digit ${i + 1} of ${length}`}
                  aria-invalid={isError || undefined}
                  data-filled={digit.length > 0 || undefined}
                  data-invalid={isError || undefined}
                  data-valid={isSuccess || undefined}
                  className={`vi-otp-slot vi-otp-slot--${variant} vi-otp-slot--${size}${isMasked ? ' vi-otp-slot--masked' : ''}`}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={(e) => handlePaste(i, e)}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <AnimatePresence initial={false}>
                  {isMasked && digit.length > 0 && (
                    <motion.span
                      key="dot"
                      className={`vi-otp-dot vi-otp-dot--${size}`}
                      aria-hidden="true"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
                      exit={{ scale: 0.4, opacity: 0, transition: { duration: VI_DURATION_EXIT, ease: VI_EASE } }}
                    />
                  )}
                </AnimatePresence>
              </span>
            </span>
          );
        })}

        {maskToggle && (
          <button
            type="button"
            className={`vi-otp-toggle vi-otp-toggle--${size}`}
            aria-label={isMasked ? 'Show code' : 'Hide code'}
            aria-pressed={!isMasked}
            disabled={disabled}
            onClick={toggleMasked}
          >
            <EyeGlyph open={!isMasked} />
          </button>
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
