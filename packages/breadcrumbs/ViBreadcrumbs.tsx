import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE } from '../motion';
import './vi-breadcrumbs.css';

export type BreadcrumbVariant = 'text' | 'subtle' | 'contained';
export type BreadcrumbSeparator = 'chevron' | 'slash';
export type BreadcrumbSize = 'sm' | 'md' | 'lg';

export interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
  disabled?: boolean;
}

export interface ViBreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: BreadcrumbVariant;
  separator?: BreadcrumbSeparator;
  size?: BreadcrumbSize;
  showHomeIcon?: boolean;
  homeIconOnly?: boolean;
  maxItems?: number;
  onNavigate?: (item: BreadcrumbItem, index: number) => void;
  'aria-label'?: string;
  className?: string;
}

const menuVariants = {
  hidden: { opacity: 0, y: -4, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
  },
  exit: {
    opacity: 0,
    y: -3,
    scale: 0.985,
    transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
  }
};

function HomeGlyph({ size }: { size: number }) {
  return (
    <svg
      className="vi-bc-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  );
}

function EllipsisGlyph({ size }: { size: number }) {
  return (
    <svg
      className="vi-bc-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 12h.01M12 12h.01M19 12h.01" />
    </svg>
  );
}

function ChevronSep({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function ViBreadcrumbs({
  items,
  variant = 'text',
  separator = 'chevron',
  size = 'md',
  showHomeIcon = true,
  homeIconOnly = false,
  maxItems,
  onNavigate,
  'aria-label': ariaLabel = 'Breadcrumb',
  className = ''
}: ViBreadcrumbsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLLIElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDocDown = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDocDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const iconPx = size === 'sm' ? 14 : 16;
  const sepPx = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;

  const shouldCollapse = Boolean(maxItems && items.length > maxItems && maxItems >= 2);
  const tailCount = shouldCollapse ? Math.max(1, maxItems! - 1) : 0;
  const headItem = shouldCollapse ? items[0] : null;
  const hiddenItems = shouldCollapse ? items.slice(1, items.length - tailCount) : [];
  const tailItems = shouldCollapse ? items.slice(items.length - tailCount) : items;

  const renderSeparator = () => (
    <span
      className={`vi-bc-sep${separator === 'slash' ? ' vi-bc-sep--slash' : ''}`}
      aria-hidden="true"
    >
      {separator === 'slash' ? '/' : <ChevronSep size={sepPx} />}
    </span>
  );

  const renderItem = (item: BreadcrumbItem, origIdx: number, isFirst: boolean, isLast: boolean) => {
    const showIcon = isFirst && (showHomeIcon || homeIconOnly);
    const iconOnly = isFirst && homeIconOnly;
    const content = (
      <>
        {showIcon && <HomeGlyph size={iconPx} />}
        {!iconOnly && <span className="vi-bc-label">{item.label}</span>}
      </>
    );

    if (isLast) {
      return (
        <span
          className={`vi-bc-item${iconOnly ? ' vi-bc-item--icon-only' : ''}`}
          aria-current="page"
          aria-label={iconOnly ? item.label : undefined}
        >
          {content}
        </span>
      );
    }

    if (item.href && !onNavigate) {
      return (
        <a
          href={item.href}
          className={`vi-bc-item${iconOnly ? ' vi-bc-item--icon-only' : ''}`}
          aria-label={iconOnly ? item.label : undefined}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        type="button"
        disabled={item.disabled}
        className={`vi-bc-item${iconOnly ? ' vi-bc-item--icon-only' : ''}`}
        aria-label={iconOnly ? item.label : undefined}
        onClick={() => onNavigate?.(item, origIdx)}
      >
        {content}
      </button>
    );
  };

  return (
    <nav
      aria-label={ariaLabel}
      className={`vi-bc vi-bc--${variant} vi-bc--${size} ${className}`.trim()}
    >
      <ol className={`vi-bc-list${variant === 'contained' ? ' vi-bc-list--contained' : ''}`}>
        {shouldCollapse && headItem ? (
          <>
            <li className="vi-bc-entry">
              {renderItem(headItem, 0, true, false)}
              {renderSeparator()}
            </li>

            <li className="vi-bc-entry" ref={menuWrapRef}>
              <button
                ref={triggerRef}
                type="button"
                aria-label="Show hidden breadcrumbs"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                data-open={menuOpen || undefined}
                className="vi-bc-item vi-bc-item--icon-only"
                onClick={() => setMenuOpen((v) => !v)}
              >
                <EllipsisGlyph size={iconPx} />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    role="menu"
                    className="vi-bc-menu"
                    variants={menuVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    {hiddenItems.map((hid, idx) => (
                      <button
                        key={hid.id}
                        type="button"
                        role="menuitem"
                        className="vi-bc-menu-item"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate?.(hid, idx + 1);
                        }}
                      >
                        {hid.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {renderSeparator()}
            </li>

            {tailItems.map((item, idx) => {
              const origIdx = items.length - tailCount + idx;
              const isLast = idx === tailItems.length - 1;
              return (
                <Fragment key={item.id}>
                  <li className="vi-bc-entry">
                    {renderItem(item, origIdx, false, isLast)}
                    {!isLast && renderSeparator()}
                  </li>
                </Fragment>
              );
            })}
          </>
        ) : (
          items.map((item, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === items.length - 1;
            return (
              <li key={item.id} className="vi-bc-entry">
                {renderItem(item, idx, isFirst, isLast)}
                {!isLast && renderSeparator()}
              </li>
            );
          })
        )}
      </ol>
    </nav>
  );
}
