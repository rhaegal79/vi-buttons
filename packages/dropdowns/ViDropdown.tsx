import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_ENTER } from '../motion';
import './vi-dropdown.css';

export type DropdownMode = 'menu' | 'select' | 'radio' | 'checkbox';
export type DropdownTriggerStyle = 'outline' | 'filled';
export type DropdownSize = 'sm' | 'md' | 'lg';
export type DropdownDotTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  dot?: DropdownDotTone;
  avatarInitials?: string;
  destructive?: boolean;
  disabled?: boolean;
  dividerBefore?: boolean;
  sectionLabel?: string;
  sectionSubtitle?: string;
  children?: DropdownItem[];
}

export interface ViDropdownProps {
  mode?: DropdownMode;
  triggerStyle?: DropdownTriggerStyle;
  size?: DropdownSize;
  label?: string;
  placeholder?: string;
  items: DropdownItem[];
  value?: string;
  values?: string[];
  defaultValue?: string;
  defaultValues?: string[];
  onSelect?: (id: string) => void;
  onChange?: (value: string) => void;
  onMultiChange?: (values: string[]) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  align?: 'start' | 'end';
  disabled?: boolean;
  defaultOpen?: boolean;
  className?: string;
  'aria-label'?: string;
}

interface VerticalPillRect {
  y: number;
  height: number;
}

const panelVariants = {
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

function CheckGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <motion.path
        d="M3.2 8.4 6.5 11.7 12.8 4.8"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: VI_DURATION_ENTER, ease: VI_EASE }}
      />
    </svg>
  );
}

export function ViDropdown({
  mode = 'menu',
  triggerStyle = 'outline',
  size = 'md',
  label,
  placeholder = 'Select option',
  items,
  value,
  values,
  defaultValue,
  defaultValues = [],
  onSelect,
  onChange,
  onMultiChange,
  searchable = false,
  searchPlaceholder = 'Search options...',
  align = 'start',
  disabled = false,
  defaultOpen = false,
  className = '',
  'aria-label': ariaLabel
}: ViDropdownProps) {
  const autoId = useId();
  const prefersReduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const submenuTimer = useRef<number | null>(null);

  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(-1);
  const [openSubId, setOpenSubId] = useState<string | null>(null);
  const [flipSubLeft, setFlipSubLeft] = useState(false);

  // Draggable vertical pill state for select / radio
  const [pill, setPill] = useState<VerticalPillRect | null>(null);
  const [draggingPill, setDraggingPill] = useState(false);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  // Checkbox drag-paint sweep state
  const [painting, setPainting] = useState(false);

  const isSingleControlled = value !== undefined;
  const isMultiControlled = values !== undefined;
  const [innerSingle, setInnerSingle] = useState<string | undefined>(defaultValue);
  const [innerMulti, setInnerMulti] = useState<string[]>(defaultValues);

  const selectedSingle = isSingleControlled ? value : innerSingle;
  const selectedMulti = isMultiControlled ? values : innerMulti;
  const selectedMultiRef = useRef<string[]>(selectedMulti);
  selectedMultiRef.current = selectedMulti;

  const paintRef = useRef<{
    active: boolean;
    target: boolean;
    lastIdx: number;
    suppressClick: boolean;
  }>({ active: false, target: true, lastIdx: -1, suppressClick: false });

  const pillDragRef = useRef<{
    pointerId: number;
    startY: number;
    moved: boolean;
    pillH: number;
    minY: number;
    maxY: number;
    lastY: number;
    rects: { idx: number; top: number; height: number; center: number }[];
  } | null>(null);
  const suppressSingleClickRef = useRef(false);

  const hasVerticalPill = mode === 'select' || mode === 'radio';

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    setOpenSubId(null);
    setQuery('');
    setActiveIdx(-1);
    setDraggingPill(false);
    setPreviewIdx(null);
    setPainting(false);
    paintRef.current.active = false;
    pillDragRef.current = null;
    if (restoreFocus) triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [open]);

  // Global pointerup cleanup for checkbox paint sweep
  useEffect(() => {
    if (!painting) return;
    const stopPaint = () => {
      paintRef.current.active = false;
      setPainting(false);
      window.setTimeout(() => {
        paintRef.current.suppressClick = false;
      }, 0);
    };
    window.addEventListener('pointerup', stopPaint);
    window.addEventListener('pointercancel', stopPaint);
    return () => {
      window.removeEventListener('pointerup', stopPaint);
      window.removeEventListener('pointercancel', stopPaint);
    };
  }, [painting]);

  useEffect(() => {
    if (open && searchable) {
      const t = window.setTimeout(() => searchRef.current?.focus(), 40);
      return () => window.clearTimeout(t);
    }
  }, [open, searchable]);

  useEffect(
    () => () => {
      if (submenuTimer.current) window.clearTimeout(submenuTimer.current);
    },
    []
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      if (item.label.toLowerCase().includes(q)) return true;
      if (item.children?.some((c) => c.label.toLowerCase().includes(q))) return true;
      return false;
    });
  }, [items, query]);

  const measureVerticalRects = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return [];
    const pRect = panel.getBoundingClientRect();
    const borderT = panel.clientTop || 0;
    const out: { idx: number; top: number; height: number; center: number }[] = [];
    filteredItems.forEach((item, idx) => {
      if (item.disabled) return;
      const el = itemRefs.current[idx];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const top = r.top - pRect.top - borderT;
      out.push({ idx, top, height: r.height, center: top + r.height / 2 });
    });
    return out;
  }, [filteredItems]);

  const syncPillToSelected = useCallback(() => {
    if (!open || !hasVerticalPill) {
      setPill(null);
      return;
    }
    const selIdx = filteredItems.findIndex((it) => it.id === selectedSingle);
    if (selIdx < 0) {
      setPill(null);
      return;
    }
    const panel = panelRef.current;
    const el = itemRefs.current[selIdx];
    if (!panel || !el) return;
    const pRect = panel.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setPill({ y: r.top - pRect.top - (panel.clientTop || 0), height: r.height });
  }, [open, hasVerticalPill, filteredItems, selectedSingle]);

  useLayoutEffect(() => {
    if (!draggingPill) syncPillToSelected();
  }, [syncPillToSelected, draggingPill, size, query, open]);

  const findNearestY = (
    centerY: number,
    rects: { idx: number; top: number; height: number; center: number }[]
  ) => {
    let best = rects[0];
    let bestDist = Infinity;
    for (const r of rects) {
      const d = Math.abs(r.center - centerY);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  };

  // Checkbox drag-paint helpers (interpolates range so fast sweeps never skip items)
  const applyCheckboxRange = (fromIdx: number, toIdx: number, targetChecked: boolean) => {
    const start = Math.min(fromIdx, toIdx);
    const end = Math.max(fromIdx, toIdx);
    const nextSet = new Set(selectedMultiRef.current);
    let changed = false;

    for (let i = start; i <= end; i++) {
      const it = filteredItems[i];
      if (!it || it.disabled) continue;
      const has = nextSet.has(it.id);
      if (targetChecked && !has) {
        nextSet.add(it.id);
        changed = true;
      } else if (!targetChecked && has) {
        nextSet.delete(it.id);
        changed = true;
      }
    }

    if (changed) {
      const nextArr = Array.from(nextSet);
      selectedMultiRef.current = nextArr;
      if (!isMultiControlled) setInnerMulti(nextArr);
      onMultiChange?.(nextArr);
    }
  };

  const onCheckboxItemPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, idx: number, item: DropdownItem) => {
    if (mode !== 'checkbox' || e.button !== 0 || item.disabled) return;
    e.preventDefault();
    const targetChecked = !selectedMultiRef.current.includes(item.id);
    paintRef.current = {
      active: true,
      target: targetChecked,
      lastIdx: idx,
      suppressClick: true
    };
    setPainting(true);
    setActiveIdx(idx);
    applyCheckboxRange(idx, idx, targetChecked);
  };

  const onPanelPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!hasVerticalPill || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('.vi-dd-search')) return;
    const rects = measureVerticalRects();
    if (!rects.length) return;
    const selIdx = filteredItems.findIndex((it) => it.id === selectedSingle);
    const activeRect = rects.find((r) => r.idx === selIdx) ?? rects[0];
    const minY = rects[0].top;
    const last = rects[rects.length - 1];
    const maxY = Math.max(minY, last.top + last.height - activeRect.height);

    pillDragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      moved: false,
      pillH: activeRect.height,
      minY,
      maxY,
      lastY: activeRect.top,
      rects
    };
  };

  const onPanelPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    // 1. Checkbox drag-paint sweep
    if (mode === 'checkbox' && paintRef.current.active) {
      const hitEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-dd-idx]') as HTMLElement | null;
      if (hitEl) {
        const hitIdx = Number(hitEl.dataset.ddIdx);
        if (!Number.isNaN(hitIdx) && hitIdx !== paintRef.current.lastIdx) {
          applyCheckboxRange(paintRef.current.lastIdx, hitIdx, paintRef.current.target);
          paintRef.current.lastIdx = hitIdx;
          setActiveIdx(hitIdx);
        }
      }
      return;
    }

    // 2. Vertical pill drag scrub (select / radio)
    const meta = pillDragRef.current;
    const panel = panelRef.current;
    if (!meta || !panel) return;

    if (!meta.moved && Math.abs(e.clientY - meta.startY) > 4) {
      meta.moved = true;
      setDraggingPill(true);
      panel.setPointerCapture(meta.pointerId);
    }
    if (!meta.moved) return;

    const pRect = panel.getBoundingClientRect();
    const localY = e.clientY - pRect.top - (panel.clientTop || 0);
    const nearest = findNearestY(localY, meta.rects);
    const h = nearest ? nearest.height : meta.pillH;
    const last = meta.rects[meta.rects.length - 1];
    const maxY = Math.max(meta.minY, last.top + last.height - h);
    const clampedY = Math.max(meta.minY, Math.min(maxY, localY - h / 2));

    meta.lastY = clampedY;
    meta.pillH = h;
    setPill({ y: clampedY, height: h });
    if (nearest) {
      setPreviewIdx(nearest.idx);
      setActiveIdx(nearest.idx);
    }
  };

  const onPanelPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (mode === 'checkbox' && paintRef.current.active) {
      paintRef.current.active = false;
      setPainting(false);
      window.setTimeout(() => {
        paintRef.current.suppressClick = false;
      }, 0);
      return;
    }

    const meta = pillDragRef.current;
    const panel = panelRef.current;
    if (!meta) return;

    if (meta.moved) {
      if (panel && panel.hasPointerCapture(meta.pointerId)) {
        panel.releasePointerCapture(meta.pointerId);
      }
      suppressSingleClickRef.current = true;
      window.setTimeout(() => {
        suppressSingleClickRef.current = false;
      }, 0);

      const center = meta.lastY + meta.pillH / 2;
      const nearest = findNearestY(center, meta.rects);
      setDraggingPill(false);
      setPreviewIdx(null);
      pillDragRef.current = null;

      if (nearest) {
        const hitItem = filteredItems[nearest.idx];
        if (hitItem && !hitItem.disabled) {
          if (!isSingleControlled) setInnerSingle(hitItem.id);
          setPill({ y: nearest.top, height: nearest.height });
          onChange?.(hitItem.id);
          onSelect?.(hitItem.id);
        } else {
          syncPillToSelected();
        }
      } else {
        syncPillToSelected();
      }
      e.preventDefault();
    } else {
      pillDragRef.current = null;
    }
  };

  const computeTriggerText = () => {
    if (mode === 'menu') return label ?? 'Actions';
    if (mode === 'select' || mode === 'radio') {
      const hit = items.find((i) => i.id === selectedSingle);
      return hit ? hit.label : placeholder;
    }
    if (selectedMulti.length === 0) return label ?? placeholder;
    if (selectedMulti.length === 1) {
      const hit = items.find((i) => i.id === selectedMulti[0]);
      return hit ? hit.label : '1 selected';
    }
    return `${selectedMulti.length} selected`;
  };

  const triggerText = computeTriggerText();
  const isPlaceholder =
    (mode === 'select' || mode === 'radio') && !items.some((i) => i.id === selectedSingle);

  const handleOpenSub = (itemId: string, anchorEl?: HTMLElement | null) => {
    if (submenuTimer.current) window.clearTimeout(submenuTimer.current);
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      setFlipSubLeft(window.innerWidth - rect.right < 244);
    }
    setOpenSubId(itemId);
  };

  const scheduleCloseSub = () => {
    if (submenuTimer.current) window.clearTimeout(submenuTimer.current);
    submenuTimer.current = window.setTimeout(() => setOpenSubId(null), 130);
  };

  const activateItem = (item: DropdownItem, fromSubmenu = false) => {
    if (item.disabled) return;
    if (!fromSubmenu && item.children?.length) {
      setOpenSubId((curr) => (curr === item.id ? null : item.id));
      return;
    }
    if (mode === 'menu') {
      onSelect?.(item.id);
      closeMenu(true);
      return;
    }
    if (mode === 'select' || mode === 'radio') {
      if (!isSingleControlled) setInnerSingle(item.id);
      onChange?.(item.id);
      onSelect?.(item.id);
      closeMenu(true);
      return;
    }
    const exists = selectedMultiRef.current.includes(item.id);
    const next = exists
      ? selectedMultiRef.current.filter((id) => id !== item.id)
      : [...selectedMultiRef.current, item.id];
    selectedMultiRef.current = next;
    if (!isMultiControlled) setInnerMulti(next);
    onMultiChange?.(next);
    onSelect?.(item.id);
  };

  const enabledIndices = filteredItems
    .map((item, idx) => (!item.disabled ? idx : -1))
    .filter((i) => i >= 0);

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIdx(enabledIndices[0] ?? -1);
      }
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      closeMenu(true);
    }
  };

  const onPanelKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (openSubId) {
        setOpenSubId(null);
      } else {
        closeMenu(true);
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!enabledIndices.length) return;
      const curPos = enabledIndices.indexOf(activeIdx);
      const nextPos =
        e.key === 'ArrowDown'
          ? (curPos + 1) % enabledIndices.length
          : (curPos - 1 + enabledIndices.length) % enabledIndices.length;
      setActiveIdx(enabledIndices[nextPos]);
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(enabledIndices[0] ?? -1);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(enabledIndices[enabledIndices.length - 1] ?? -1);
      return;
    }
    if (e.key === 'ArrowRight' && activeIdx >= 0) {
      const curr = filteredItems[activeIdx];
      if (curr?.children?.length && !curr.disabled) {
        e.preventDefault();
        setOpenSubId(curr.id);
      }
      return;
    }
    if (e.key === 'ArrowLeft' && openSubId) {
      e.preventDefault();
      setOpenSubId(null);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement !== searchRef.current) {
      const curr = filteredItems[activeIdx];
      if (curr && !curr.disabled) {
        e.preventDefault();
        activateItem(curr);
      }
    }
  };

  const renderLeading = (item: DropdownItem, isSelected: boolean, isSub = false) => {
    if (!isSub && mode === 'radio') {
      return (
        <span className="vi-dd-item-lead" aria-hidden="true">
          <span className="vi-dd-radio" data-checked={isSelected || undefined}>
            {isSelected && (
              <motion.span
                className="vi-dd-radio-dot"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: VI_DURATION_ENTER, ease: VI_EASE }}
              />
            )}
          </span>
        </span>
      );
    }
    if (!isSub && mode === 'checkbox') {
      return (
        <span className="vi-dd-item-lead" aria-hidden="true">
          <span className="vi-dd-cb" data-checked={isSelected || undefined}>
            {isSelected && <CheckGlyph size={11} />}
          </span>
        </span>
      );
    }
    if (item.avatarInitials) {
      return (
        <span className="vi-dd-item-lead" aria-hidden="true">
          <span className="vi-dd-avatar">{item.avatarInitials}</span>
        </span>
      );
    }
    if (item.dot) {
      return (
        <span className="vi-dd-item-lead" aria-hidden="true">
          <span className={`vi-dd-dot vi-dd-dot--${item.dot}`} />
        </span>
      );
    }
    if (item.icon) {
      return (
        <span className="vi-dd-item-lead" aria-hidden="true">
          {item.icon}
        </span>
      );
    }
    return null;
  };

  const safeStyle: DropdownTriggerStyle = triggerStyle === 'filled' ? 'filled' : 'outline';
  const showPill = hasVerticalPill && Boolean(pill);

  return (
    <div ref={rootRef} className={`vi-dd-root ${className}`.trim()}>
      <button
        ref={triggerRef}
        id={autoId}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        data-open={open || undefined}
        className={`vi-dd-trigger vi-dd-trigger--${safeStyle} vi-dd-trigger--${size}`}
        onClick={() => {
          if (disabled) return;
          setOpen((v) => !v);
          setOpenSubId(null);
        }}
        onKeyDown={onTriggerKeyDown}
      >
        <span className={`vi-dd-trigger-label${isPlaceholder ? ' vi-dd-trigger-placeholder' : ''}`}>
          {triggerText}
        </span>
        <svg
          className="vi-dd-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            key="panel"
            role="menu"
            aria-labelledby={autoId}
            data-has-pill={showPill ? 'true' : undefined}
            className={`vi-dd-panel${align === 'end' ? ' vi-dd-panel--end' : ''}${mode === 'checkbox' ? ' vi-dd-panel--checkbox' : ''}${hasVerticalPill ? ' vi-dd-panel--draggable' : ''}${painting ? ' vi-dd-panel--painting' : ''}${draggingPill ? ' vi-dd-panel--dragging' : ''}`}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onPointerDown={onPanelPointerDown}
            onPointerMove={onPanelPointerMove}
            onPointerUp={onPanelPointerUp}
            onPointerCancel={onPanelPointerUp}
            onKeyDown={onPanelKeyDown}
          >
            {showPill && pill && (
              <motion.span
                className="vi-dd-drag-pill"
                aria-hidden="true"
                initial={false}
                animate={{
                  y: pill.y,
                  height: pill.height,
                  scale: draggingPill ? 1.015 : 1
                }}
                transition={draggingPill || prefersReduced ? { duration: 0 } : VI_ENTER}
              />
            )}

            {searchable && (
              <>
                <div className="vi-dd-search">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveIdx(0);
                    }}
                    placeholder={searchPlaceholder}
                    className="vi-dd-search-input"
                  />
                </div>
                <div className="vi-dd-divider" role="separator" />
              </>
            )}

            {filteredItems.length === 0 ? (
              <div className="vi-dd-empty">No matching options</div>
            ) : (
              filteredItems.map((item, idx) => {
                const isSelected =
                  mode === 'checkbox'
                    ? selectedMulti.includes(item.id)
                    : (mode === 'select' || mode === 'radio') && selectedSingle === item.id;
                const isHighlighted = draggingPill && previewIdx !== null ? previewIdx === idx : isSelected;
                const hasSub = Boolean(item.children?.length);
                const role =
                  mode === 'radio'
                    ? 'menuitemradio'
                    : mode === 'checkbox'
                      ? 'menuitemcheckbox'
                      : 'menuitem';

                return (
                  <div
                    key={item.id}
                    className="vi-dd-item-wrap"
                    onMouseEnter={(e) => {
                      if (!draggingPill && !painting) setActiveIdx(idx);
                      if (hasSub && !item.disabled) handleOpenSub(item.id, e.currentTarget);
                      else if (openSubId) scheduleCloseSub();
                    }}
                    onMouseLeave={() => {
                      if (hasSub) scheduleCloseSub();
                    }}
                  >
                    {item.dividerBefore && <div className="vi-dd-divider" role="separator" />}
                    {item.sectionLabel && (
                      <div className="vi-dd-section">
                        <span className="vi-dd-section-title">{item.sectionLabel}</span>
                        {item.sectionSubtitle && (
                          <span className="vi-dd-section-sub">{item.sectionSubtitle}</span>
                        )}
                      </div>
                    )}

                    <button
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      type="button"
                      data-dd-idx={idx}
                      role={role}
                      aria-checked={mode === 'radio' || mode === 'checkbox' ? isSelected : undefined}
                      aria-haspopup={hasSub ? 'menu' : undefined}
                      aria-expanded={hasSub ? openSubId === item.id : undefined}
                      disabled={item.disabled}
                      data-active={activeIdx === idx || undefined}
                      data-selected={isSelected || undefined}
                      data-highlighted={isHighlighted || undefined}
                      data-submenu-open={openSubId === item.id || undefined}
                      className={`vi-dd-item vi-dd-item--${size}${item.destructive ? ' vi-dd-item--destructive' : mode === 'select' ? ' vi-dd-item--action' : ''}`}
                      onPointerDown={(e) => onCheckboxItemPointerDown(e, idx, item)}
                      onClick={() => {
                        if (mode === 'checkbox' && paintRef.current.suppressClick) {
                          paintRef.current.suppressClick = false;
                          return;
                        }
                        if (hasVerticalPill && suppressSingleClickRef.current) return;
                        activateItem(item);
                      }}
                    >
                      {renderLeading(item, isHighlighted)}
                      <span className="vi-dd-item-label">{item.label}</span>
                      {mode === 'select' && isSelected && (
                        <span className="vi-dd-item-trail vi-dd-item-trail--check">
                          <CheckGlyph size={14} />
                        </span>
                      )}
                      {hasSub && (
                        <span className="vi-dd-item-trail" aria-hidden="true">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m9 6 6 6-6 6" />
                          </svg>
                        </span>
                      )}
                    </button>

                    <AnimatePresence>
                      {hasSub && openSubId === item.id && (
                        <motion.div
                          key={`sub-${item.id}`}
                          role="menu"
                          className={`vi-dd-submenu${flipSubLeft ? ' vi-dd-submenu--left' : ''}`}
                          variants={panelVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          onMouseEnter={() => {
                            if (submenuTimer.current) window.clearTimeout(submenuTimer.current);
                          }}
                          onMouseLeave={scheduleCloseSub}
                        >
                          {item.children!.map((sub) => (
                            <div key={sub.id} className="vi-dd-item-wrap">
                              {sub.dividerBefore && <div className="vi-dd-divider" role="separator" />}
                              <button
                                type="button"
                                role="menuitem"
                                disabled={sub.disabled}
                                className={`vi-dd-item vi-dd-item--${size}${sub.destructive ? ' vi-dd-item--destructive' : ''}`}
                                onClick={() => activateItem(sub, true)}
                              >
                                {renderLeading(sub, false, true)}
                                <span className="vi-dd-item-label">{sub.label}</span>
                              </button>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
