import type { ButtonGroupSize } from './ButtonGroup';
import './vi-button-group.css';

export interface PaginationGroupProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  size?: ButtonGroupSize;
  variant?: 'secondary' | 'outline';
  siblingCount?: number;
  ariaLabel?: string;
  className?: string;
}

function buildPageRange(current: number, total: number, siblings: number): (number | 'ellipsis-left' | 'ellipsis-right')[] {
  if (total <= 5 + siblings * 2) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const left = Math.max(2, current - siblings);
  const right = Math.min(total - 1, current + siblings);
  const pages: (number | 'ellipsis-left' | 'ellipsis-right')[] = [1];

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < total - 1) pages.push('ellipsis-right');
  pages.push(total);
  return pages;
}

export function PaginationGroup({
  page,
  totalPages,
  onPageChange,
  size = 'md',
  variant = 'secondary',
  siblingCount = 1,
  ariaLabel = 'Pagination',
  className = ''
}: PaginationGroupProps) {
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const items = buildPageRange(safePage, safeTotal, siblingCount);
  const iconSize = size === 'sm' ? 14 : size === 'md' ? 15 : 17;

  return (
    <nav aria-label={ariaLabel} className={className || undefined}>
      <div className={`vi-bg-group vi-bg-group--horizontal vi-bg-group--${size} vi-bg-group--${variant}`}>
        <button
          type="button"
          className="vi-bg-item vi-bg-item--icon-only"
          disabled={safePage <= 1}
          aria-label="Previous page"
          onClick={() => onPageChange(safePage - 1)}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {items.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="vi-bg-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className="vi-bg-item"
              aria-current={item === safePage ? 'page' : undefined}
              data-active={item === safePage ? 'true' : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className="vi-bg-item vi-bg-item--icon-only"
          disabled={safePage >= safeTotal}
          aria-label="Next page"
          onClick={() => onPageChange(safePage + 1)}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
