import './vi-progress-slider.css';

export type ProgressVariant = 'linear' | 'segmented' | 'ring';
export type ProgressSize = 'sm' | 'md' | 'lg';
export type ProgressTone = 'default' | 'success' | 'warning' | 'danger';

export interface ViProgressProps {
  value?: number;
  max?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  tone?: ProgressTone;
  segments?: number;
  indeterminate?: boolean;
  label?: string;
  showValue?: boolean;
  formatValue?: (pct: number) => string;
  'aria-label'?: string;
  className?: string;
}

const RING_GEOM: Record<ProgressSize, { size: number; stroke: number }> = {
  sm: { size: 36, stroke: 3 },
  md: { size: 52, stroke: 4 },
  lg: { size: 68, stroke: 5 }
};

export function ViProgress({
  value = 64,
  max = 100,
  variant = 'linear',
  size = 'md',
  tone = 'default',
  segments = 5,
  indeterminate = false,
  label,
  showValue = true,
  formatValue = (pct) => `${Math.round(pct)}%`,
  'aria-label': ariaLabel,
  className = ''
}: ViProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const pct = (clamped / safeMax) * 100;
  const valueText = indeterminate ? undefined : formatValue(pct);
  const accessibleLabel = ariaLabel ?? label ?? 'Progress';

  const toneCls = tone !== 'default' ? ` vi-progress--${tone}` : '';

  if (variant === 'ring') {
    const { size: dim, stroke } = RING_GEOM[size];
    const r = (dim - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = indeterminate ? circ * 0.72 : circ * (1 - pct / 100);

    return (
      <div
        role="progressbar"
        aria-label={accessibleLabel}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : Math.round(clamped)}
        aria-valuetext={valueText}
        className={`vi-progress vi-progress--ring vi-progress--${size}${toneCls} ${className}`.trim()}
      >
        <span className="vi-progress-ring-wrap" style={{ width: dim, height: dim }}>
          <svg
            width={dim}
            height={dim}
            viewBox={`0 0 ${dim} ${dim}`}
            className={`vi-progress-ring-svg${indeterminate ? ' vi-progress-ring-svg--indeterminate' : ''}`}
            aria-hidden="true"
          >
            <circle
              className="vi-progress-ring-track"
              cx={dim / 2}
              cy={dim / 2}
              r={r}
              fill="none"
              strokeWidth={stroke}
            />
            <circle
              className="vi-progress-ring-arc"
              cx={dim / 2}
              cy={dim / 2}
              r={r}
              fill="none"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          {showValue && !indeterminate && size !== 'sm' && (
            <span className="vi-progress-ring-value">{formatValue(pct)}</span>
          )}
        </span>

        {(label || (showValue && !indeterminate && size === 'sm')) && (
          <div className="vi-progress-ring-meta">
            {label && <span className="vi-ps-label">{label}</span>}
            {showValue && !indeterminate && size === 'sm' && (
              <span className="vi-ps-value">{formatValue(pct)}</span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label={accessibleLabel}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : Math.round(clamped)}
      aria-valuetext={valueText}
      className={`vi-progress vi-progress--${variant} vi-progress--${size}${toneCls} ${className}`.trim()}
    >
      {(label || (showValue && !indeterminate)) && (
        <div className="vi-ps-meta">
          {label ? <span className="vi-ps-label">{label}</span> : <span />}
          {showValue && !indeterminate && (
            <span className="vi-ps-value">{formatValue(pct)}</span>
          )}
        </div>
      )}

      {variant === 'segmented' ? (
        <div
          className="vi-progress-segs"
          style={{ gridTemplateColumns: `repeat(${Math.max(2, segments)}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: Math.max(2, segments) }, (_, i) => {
            const count = Math.max(2, segments);
            const segSpan = 100 / count;
            const filledRatio = indeterminate
              ? 1
              : Math.max(0, Math.min(1, (pct - i * segSpan) / segSpan));
            return (
              <span
                key={i}
                className={`vi-progress-seg${indeterminate ? ' vi-progress-seg--pulse' : ''}`}
              >
                <span
                  className="vi-progress-seg-fill"
                  style={{
                    display: 'block',
                    width: `${filledRatio * 100}%`,
                    animationDelay: indeterminate ? `${i * 95}ms` : undefined
                  }}
                />
              </span>
            );
          })}
        </div>
      ) : (
        <div className="vi-progress-track">
          <div
            className={`vi-progress-fill${indeterminate ? ' vi-progress-fill--indeterminate' : ''}`}
            style={indeterminate ? undefined : { width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
