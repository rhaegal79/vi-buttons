import { useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface SegOption<T extends string | number> {
  value: T;
  label: ReactNode;
  title?: string;
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string | number> {
  id: string;
  ariaLabel: string;
  options: SegOption<T>[];
  value: T;
  onChange: (val: T) => void;
  fill?: boolean;
  className?: string;
  role?: 'group' | 'tablist';
}

const SPRING_THUMB = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 36,
  mass: 0.7
};

export function SegmentedControl<T extends string | number>({
  id,
  ariaLabel,
  options,
  value,
  onChange,
  fill = false,
  className = '',
  role = 'group'
}: SegmentedControlProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const selectFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const totalW = el.scrollWidth || rect.width;
    const x = clientX - rect.left + el.scrollLeft;
    const ratio = Math.max(0, Math.min(0.9999, x / totalW));
    const idx = Math.floor(ratio * options.length);
    const next = options[idx];
    if (next && next.value !== value) {
      onChange(next.value);
    }
  };

  return (
    <div
      ref={trackRef}
      role={role}
      aria-label={ariaLabel}
      className={`pill-switch${fill ? ' pill-switch-fill' : ''}${dragging ? ' is-dragging' : ''} ${className}`.trim()}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        // Skip horizontal scrub when rendered as a multi-row 2D grid on mobile
        if (e.currentTarget.getBoundingClientRect().height > 48) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        selectFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        selectFromClientX(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role={role === 'tablist' ? 'tab' : undefined}
            aria-selected={role === 'tablist' ? isActive : undefined}
            aria-pressed={role === 'group' ? isActive : undefined}
            title={opt.title}
            aria-label={opt.ariaLabel}
            className={`pill-opt${isActive ? ' active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {isActive && (
              <motion.span
                layoutId={`seg-thumb-${id}`}
                className="pill-opt-thumb"
                transition={SPRING_THUMB}
              />
            )}
            <span className="pill-opt-label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
