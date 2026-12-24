import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_ENTER } from '../motion';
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
  activeId?: string;
  onNavigate?: (item: BreadcrumbItem, index: number) => void;
  'aria-label'?: string;
  className?: string;
}

interface PillRect {
  x: number;
  y: number;
  width: number;
  height: number;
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

function getOffsetRect(el: HTMLElement, ancestor: HTMLElement) {
  let left = 0;
  let top = 0;
  let cur: HTMLElement | null = el;
  while (cur && cur !== ancestor) {
    left += cur.offsetLeft;
    top += cur.offsetTop;
    const parent = cur.offsetParent as HTMLElement | null;
    if (parent && parent !== ancestor) {
      left += parent.clientLeft || 0;
      top += parent.clientTop || 0;
    }
    cur = parent;
  }
  return { left, top, width: el.offsetWidth, height: el.offsetHeight };
}

export function ViBreadcrumbs({
  items,
  variant = 'text',
  separator = 'chevron',
  size = 'md',
  showHomeIcon = true,
  homeIconOnly = false,
  maxItems,
  activeId,
  onNavigate,
  'aria-label': ariaLabel = 'Breadcrumb',
  className = ''
}: ViBreadcrumbsProps) {
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [innerActiveId, setInnerActiveId] = useState<string | undefined>(undefined);
  const [pill, setPill] = useState<PillRect | null>(null);
  const [dragging, setDragging] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);

  const listRef = useRef<HTMLOListElement | null>(null);
  const menuWrapRef = useRef<HTMLLIElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const suppressClickRef = useRef(false);

  const dragMeta = useRef<{
    pointerId: number;
    startX: number;
    moved: boolean;
    pillW: number;
    pillH: number;
    pillY: number;
    rects: { id: string; origIdx: number; left: number; top: number; width: number; height: number; center: number }[];
    minX: number;
    lastX: number;
  } | null>(null);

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

  const visibleEntries = shouldCollapse && headItem
    ? [
        { item: headItem, origIdx: 0 },
        ...tailItems.map((it, idx) => ({ item: it, origIdx: items.length - tailCount + idx }))
      ]
    : items.map((it, idx) => ({ item: it, origIdx: idx }));

  const fallbackActiveId = items[items.length - 1]?.id;
  const currentId = activeId ?? (innerActiveId && items.some((i) => i.id === innerActiveId) ? innerActiveId : fallbackActiveId);
  const showSlidingPill = variant === 'subtle' || variant === 'contained';

  const measureRects = useCallback(() => {
    const list = listRef.current;
    if (!list) return [];
    const out: { id: string; origIdx: number; left: number; top: number; width: number; height: number; center: number }[] = [];
    for (const { item, origIdx } of visibleEntries) {
      if (item.disabled) continue;
      const el = itemRefs.current[item.id];
      if (!el) continue;
      const { left, top, width, height } = getOffsetRect(el, list);
      out.push({ id: item.id, origIdx, left, top, width, height, center: left + width / 2 });
    }
    return out;
  }, [visibleEntries]);

  const syncPillToActive = useCallback(() => {
    if (!showSlidingPill || !currentId) {
      setPill(null);
      return;
    }
    const list = listRef.current;
    const activeEl = itemRefs.current[currentId];
    if (!list || !activeEl) return;
    const { left, top, width, height } = getOffsetRect(activeEl, list);
    setPill({ x: left, y: top, width, height });
  }, [showSlidingPill, currentId]);

  useLayoutEffect(() => {
    if (!dragging) syncPillToActive();
  }, [syncPillToActive, dragging, size, variant, separator, showHomeIcon, homeIconOnly, maxItems, items]);

  useEffect(() => {
    const list = listRef.current;
    const onResize = () => {
      if (!dragging) syncPillToActive();
    };
    window.addEventListener('resize', onResize);
    if (typeof ResizeObserver === 'undefined' || !list) {
      return () => window.removeEventListener('resize', onResize);
    }
    const ro = new ResizeObserver(onResize);
    ro.observe(list);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [dragging, syncPillToActive]);

  const findNearest = (
    centerX: number,
    rects: { id: string; origIdx: number; left: number; top: number; width: number; height: number; center: number }[]
  ) => {
    let best = rects[0];
    let bestDist = Infinity;
    for (const r of rects) {
      const d = Math.abs(r.center - centerX);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  };

  const onListPointerDown = (e: ReactPointerEvent<HTMLOListElement>) => {
    if (!showSlidingPill || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (menuWrapRef.current?.contains(target)) return;

    const rects = measureRects();
    if (rects.length < 2) return;
    const activeRect = rects.find((r) => r.id === currentId) ?? rects[rects.length - 1];

    dragMeta.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
      pillW: activeRect.width,
      pillH: activeRect.height,
      pillY: activeRect.top,
      rects,
      minX: rects[0].left,
      lastX: activeRect.left
    };
  };

  const onListPointerMove = (e: ReactPointerEvent<HTMLOListElement>) => {
    const meta = dragMeta.current;
    const list = listRef.current;
    if (!meta || !list) return;

    if (!meta.moved && Math.abs(e.clientX - meta.startX) > 3) {
      meta.moved = true;
      setDragging(true);
      list.setPointerCapture(meta.pointerId);
    }
    if (!meta.moved) return;

    const lRect = list.getBoundingClientRect();
    const localX = e.clientX - lRect.left - (list.clientLeft || 0);
    const nearest = findNearest(localX, meta.rects);
    const w = nearest ? nearest.width : meta.pillW;
    const last = meta.rects[meta.rects.length - 1];
    const maxX = Math.max(meta.minX, last.left + last.width - w);
    const clampedX = Math.max(meta.minX, Math.min(maxX, localX - w / 2));

    meta.lastX = clampedX;
    meta.pillW = w;
    setPill({ x: clampedX, y: meta.pillY, width: w, height: meta.pillH });
    if (nearest) setPreviewId(nearest.id);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLOListElement>) => {
    const meta = dragMeta.current;
    const list = listRef.current;
    if (!meta) return;

    if (meta.moved) {
      if (list && list.hasPointerCapture(meta.pointerId)) {
        list.releasePointerCapture(meta.pointerId);
      }
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);

      const center = meta.lastX + meta.pillW / 2;
      const nearest = findNearest(center, meta.rects);
      setDragging(false);
      setPreviewId(null);
      dragMeta.current = null;

      if (nearest) {
        const hitItem = items[nearest.origIdx];
        if (hitItem && !hitItem.disabled) {
          if (activeId === undefined) setInnerActiveId(hitItem.id);
          setPill({ x: nearest.left, y: nearest.top, width: nearest.width, height: nearest.height });
          onNavigate?.(hitItem, nearest.origIdx);
        } else {
          syncPillToActive();
        }
      } else {
        syncPillToActive();
      }
      e.preventDefault();
    } else {
      dragMeta.current = null;
    }
  };

  const highlightedId = dragging && previewId !== null ? previewId : currentId;

  const renderSeparator = () => (
    <span
      className={`vi-bc-sep${separator === 'slash' ? ' vi-bc-sep--slash' : ''}`}
      aria-hidden="true"
    >
      {separator === 'slash' ? '/' : <ChevronSep size={sepPx} />}
    </span>
  );

  const renderItem = (item: BreadcrumbItem, origIdx: number, isFirst: boolean) => {
    const showIcon = isFirst && (showHomeIcon || homeIconOnly);
    const iconOnly = isFirst && homeIconOnly;
    const isCurrent = item.id === currentId;
    const isHighlighted = item.id === highlightedId;
    const content = (
      <>
        {showIcon && <HomeGlyph size={iconPx} />}
        {!iconOnly && <span className="vi-bc-label">{item.label}</span>}
      </>
    );

    const setRef = (el: HTMLElement | null) => {
      itemRefs.current[item.id] = el;
    };

    if (item.href && !onNavigate) {
      return (
        <a
          ref={setRef}
          href={item.href}
          aria-current={isCurrent ? 'page' : undefined}
          data-highlighted={isHighlighted ? 'true' : undefined}
          className={`vi-bc-item${iconOnly ? ' vi-bc-item--icon-only' : ''}`}
          aria-label={iconOnly ? item.label : undefined}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={setRef}
        type="button"
        disabled={item.disabled}
        aria-current={isCurrent ? 'page' : undefined}
        data-highlighted={isHighlighted ? 'true' : undefined}
        className={`vi-bc-item${iconOnly ? ' vi-bc-item--icon-only' : ''}`}
        aria-label={iconOnly ? item.label : undefined}
        onClick={() => {
          if (suppressClickRef.current) return;
          if (activeId === undefined) setInnerActiveId(item.id);
          onNavigate?.(item, origIdx);
        }}
      >
        {content}
      </button>
    );
  };

  const hasPill = showSlidingPill && Boolean(pill);

  return (
    <nav
      aria-label={ariaLabel}
      className={`vi-bc vi-bc--${variant} vi-bc--${size} ${className}`.trim()}
    >
      <ol
        ref={listRef}
        data-has-pill={hasPill ? 'true' : undefined}
        onPointerDown={onListPointerDown}
        onPointerMove={onListPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={`vi-bc-list${variant === 'contained' ? ' vi-bc-list--contained' : ''}${dragging ? ' is-dragging' : ''}`}
      >
        {hasPill && pill && (
          <motion.span
            className="vi-bc-drag-pill"
            aria-hidden="true"
            initial={false}
            animate={{
              x: pill.x,
              y: pill.y,
              width: pill.width,
              height: pill.height,
              scale: dragging ? 1.03 : 1
            }}
            transition={dragging || prefersReduced ? { duration: 0 } : VI_ENTER}
          />
        )}

        {shouldCollapse && headItem ? (
          <>
            <li className="vi-bc-entry">
              {renderItem(headItem, 0, true)}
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
                          if (activeId === undefined) setInnerActiveId(hid.id);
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
                    {renderItem(item, origIdx, false)}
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
                {renderItem(item, idx, isFirst)}
                {!isLast && renderSeparator()}
              </li>
            );
          })
        )}
      </ol>
    </nav>
  );
}
