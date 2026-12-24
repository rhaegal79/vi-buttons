import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ViBadge, type BadgeSize, type BadgeStyle, type BadgeTone } from '../../packages/badges';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_ENTER, createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
  CircleGlyph,
  CopyCodeButton,
  FigmaLibraryButton,
  GitHubButton,
  HandlesToggle,
  RADIUS_PRESETS,
  RadiusGlyph,
  RadiusHandleIcon,
  SizeHandleContent,
  StrokeIcon
} from './docShared';
import { buildBadgeSnippet } from '../lib/badgeSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_BADGES_URL = 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=94-144';
const GITHUB_BADGES_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/badges';

const STYLES: { value: BadgeStyle; label: string }[] = [
  { value: 'subtle', label: 'Subtle' },
  { value: 'soft', label: 'Soft' },
  { value: 'outline', label: 'Outline' },
  { value: 'solid', label: 'Solid' },
  { value: 'ghost', label: 'Ghost' }
];

const TONES: { value: BadgeTone; label: string }[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'brand', label: 'Brand' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
  { value: 'info', label: 'Info' }
];

const TONE_LABELS: Record<BadgeTone, string> = {
  neutral: 'Draft',
  brand: 'New',
  success: 'Active',
  warning: 'Pending',
  error: 'Failed',
  info: 'Beta'
};

const SIZES: BadgeSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });
const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const FILTER_TAGS = ['React', 'Vue', 'Tailwind', 'Figma'];

export function BadgesBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [variant, setVariant] = useState<BadgeStyle>('subtle');
  const [tone, setTone] = useState<BadgeTone>('success');
  const [size, setSize] = useState<BadgeSize>('md');
  const [radius, setRadius] = useState(9999);
  const [dot, setDot] = useState(true);
  const [icon, setIcon] = useState(false);
  const [close, setClose] = useState(false);
  const [arrow, setArrow] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [badgeVisible, setBadgeVisible] = useState(true);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);
  const [tags, setTags] = useState<string[]>(FILTER_TAGS);

  const copyTimer = useRef<number | null>(null);
  const restoreTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      if (restoreTimer.current) window.clearTimeout(restoreTimer.current);
    },
    []
  );

  const label = TONE_LABELS[tone];

  const code = useMemo(
    () => buildBadgeSnippet(codeTab, { variant, tone, size, label, dot, icon, close, arrow, disabled, radius }),
    [codeTab, variant, tone, size, label, dot, icon, close, arrow, disabled, radius]
  );

  const codeLabel = CODE_TABS.find((t) => t.value === codeTab)?.label ?? '';

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    onNotify(`Copied ${codeLabel} code`);
  };

  // Closing the sandbox badge plays the 140ms exit, then it re-enters in 220ms
  const dismissBadge = () => {
    setBadgeVisible(false);
    if (restoreTimer.current) window.clearTimeout(restoreTimer.current);
    restoreTimer.current = window.setTimeout(() => setBadgeVisible(true), 650);
  };

  const onSizeDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: SIZES.indexOf(size) };
  };
  const onSizeMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const step = Math.round((e.clientX - dragOrigin.current.x) / 28);
    const next = SIZES[Math.max(0, Math.min(SIZES.length - 1, dragOrigin.current.startIdx + step))];
    if (next !== size) setSize(next);
  };
  const onRadiusDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const idx = RADIUS_PRESETS.findIndex((r) => r.value === radius);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: idx < 0 ? 3 : idx };
  };
  const onRadiusMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = e.clientX - dragOrigin.current.x + (e.clientY - dragOrigin.current.y);
    const idx = Math.max(0, Math.min(RADIUS_PRESETS.length - 1, dragOrigin.current.startIdx + Math.round(delta / 22)));
    if (RADIUS_PRESETS[idx].value !== radius) setRadius(RADIUS_PRESETS[idx].value);
  };
  const onDragEnd = () => {
    dragOrigin.current = null;
  };

  const visualRadius = radius === 9999 ? 20 : radius;
  const chipEnter = { duration: VI_DURATION_ENTER, ease: VI_EASE };
  const chipExit = { duration: VI_DURATION_EXIT, ease: VI_EASE };

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Badges</span>
          <h1 className="comp-title">Badges</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_BADGES_URL} />
      </motion.section>

      <section className="studio-bento" aria-label="Interactive badge workbench">
        <motion.div className="sandbox-col" variants={PAGE_CONTAINER}>
          <div
            className="sandbox-stage"
            style={{ '--vi-radius-default': `${visualRadius}px`, '--radius-default': `${visualRadius}px` } as CSSProperties}
          >
            <motion.div className="manip-frame" variants={PAGE_CONTENT}>
              <AnimatePresence>
                {showHandles && (
                  <motion.span key="ring" aria-hidden="true" className="manip-backdrop-ring" variants={HANDLE_BACKDROP} initial="hidden" animate="visible" exit="exit" />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showHandles && (
                  <motion.button
                    key="radius"
                    type="button"
                    className="manip-radius-dot"
                    aria-label="Drag to adjust corner radius"
                    title="Drag diagonally to adjust corner radius"
                    variants={HANDLE_CONTAINER}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onPointerDown={onRadiusDown}
                    onPointerMove={onRadiusMove}
                    onPointerUp={onDragEnd}
                    onPointerCancel={onDragEnd}
                  >
                    <RadiusHandleIcon />
                  </motion.button>
                )}
              </AnimatePresence>

              <motion.div layout transition={VI_ENTER} className="badge-stage-slot">
                <AnimatePresence mode="popLayout">
                  {badgeVisible && (
                    <motion.div
                      key="live-badge"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1, transition: chipEnter }}
                      exit={{ opacity: 0, scale: 0.9, transition: chipExit }}
                      style={{ display: 'inline-flex' }}
                    >
                      <ViBadge
                        variant={variant}
                        tone={tone}
                        size={size}
                        dot={dot}
                        leadingIcon={icon ? <CircleGlyph /> : undefined}
                        arrow={arrow}
                        onClose={close ? dismissBadge : undefined}
                        disabled={disabled}
                      >
                        {label}
                      </ViBadge>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <AnimatePresence>
                {showHandles && (
                  <motion.div key="size" className="manip-size-bar-wrap" variants={HANDLE_CONTAINER} initial="hidden" animate="visible" exit="exit">
                    <button
                      type="button"
                      className="manip-size-bar"
                      aria-label="Drag to resize badge"
                      title="Drag horizontally to resize (sm, md, lg)"
                      onPointerDown={onSizeDown}
                      onPointerMove={onSizeMove}
                      onPointerUp={onDragEnd}
                      onPointerCancel={onDragEnd}
                    >
                      <SizeHandleContent size={size} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showHandles && (
                  <div className="manip-bottom-bar-wrap">
                    <motion.div key="bottom" className="manip-bottom-bar" variants={HANDLE_CONTENT} initial="hidden" animate="visible" exit="exit">
                      <button type="button" className={`manip-micro-pill${dot ? ' active' : ''}`} onClick={() => setDot((v) => !v)}>
                        <span>{dot ? 'Dot on' : 'Dot off'}</span>
                      </button>
                      <button type="button" className={`manip-micro-pill${close ? ' active' : ''}`} onClick={() => setClose((v) => !v)}>
                        <span>{close ? 'Close on' : 'Close off'}</span>
                      </button>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>

            <HandlesToggle active={showHandles} onToggle={() => setShowHandles((v) => !v)} />
          </div>

          <motion.div className="controls-box" variants={PAGE_CONTENT}>
            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl id="badge-style" ariaLabel="Badge style" fill className="style-tabs" options={STYLES} value={variant} onChange={setVariant} />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Tone</span>
              <SegmentedControl id="badge-tone" ariaLabel="Badge tone" fill className="style-tabs" options={TONES} value={tone} onChange={setTone} />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl id="badge-size" ariaLabel="Badge size" fill options={SIZES.map((s) => ({ value: s, label: s }))} value={size} onChange={setSize} />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="badge-radius"
                ariaLabel="Corner radius"
                fill
                options={RADIUS_PRESETS.map((r) => ({ value: r.value, label: <RadiusGlyph value={r.value} />, title: r.label, ariaLabel: r.label }))}
                value={radius}
                onChange={setRadius}
              />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Options</span>
              <div className="modifier-grid">
                <button type="button" className={`toggle-chip${dot ? ' active' : ''}`} onClick={() => setDot((v) => !v)}>Dot</button>
                <button type="button" className={`toggle-chip${icon ? ' active' : ''}`} onClick={() => setIcon((v) => !v)}>Icon</button>
                <button type="button" className={`toggle-chip${close ? ' active' : ''}`} onClick={() => setClose((v) => !v)}>Close</button>
                <button type="button" className={`toggle-chip${arrow ? ' active' : ''}`} onClick={() => setArrow((v) => !v)}>Arrow</button>
                <button type="button" className={`toggle-chip${disabled ? ' active' : ''}`} onClick={() => setDisabled((v) => !v)}>Disabled</button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl id="badge-code-tabs" role="tablist" ariaLabel="Code format" fill className="code-tabs" options={CODE_TABS} value={codeTab} onChange={setCodeTab} />
          <motion.div className="code-editor-shell" variants={PAGE_CONTENT}>
            <pre className="code-pre">
              <code>{code}</code>
            </pre>
            <div className="code-editor-foot">
              <CopyCodeButton copied={copied} label={codeLabel} onCopy={copyCode} />
            </div>
          </motion.div>
          <GitHubButton href={GITHUB_BADGES_URL} />
        </motion.div>
      </section>

      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface" variants={PAGE_CONTENT}>
              <div className="real-ui-table" role="table" aria-label="Deployments">
                <div className="real-ui-row real-ui-row--head" role="row">
                  <span role="columnheader">Service</span>
                  <span role="columnheader">Status</span>
                  <span role="columnheader">Updated</span>
                </div>
                {[
                  { name: 'api-gateway', tone: 'success' as BadgeTone, status: 'Active', time: '2m ago' },
                  { name: 'edge-worker', tone: 'warning' as BadgeTone, status: 'Pending', time: '14m ago' },
                  { name: 'billing-sync', tone: 'error' as BadgeTone, status: 'Failed', time: '1h ago' }
                ].map((row) => (
                  <div className="real-ui-row" role="row" key={row.name}>
                    <span role="cell" className="real-ui-row-name">{row.name}</span>
                    <span role="cell">
                      <ViBadge variant="soft" tone={row.tone} size="sm" dot>
                        {row.status}
                      </ViBadge>
                    </span>
                    <span role="cell" className="real-ui-row-muted">{row.time}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop table</span>
              <span>Soft, Dot, Status tones</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-canvas" variants={PAGE_CONTENT}>
              <div className="real-ui-chip-row">
                <AnimatePresence mode="popLayout" initial={false}>
                  {tags.map((tag) => (
                    <motion.span
                      key={tag}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1, transition: chipEnter }}
                      exit={{ opacity: 0, scale: 0.9, transition: chipExit }}
                      style={{ display: 'inline-flex' }}
                    >
                      <ViBadge variant="outline" tone="neutral" size="lg" onClose={() => setTags((t) => t.filter((x) => x !== tag))} closeLabel={`Remove ${tag}`}>
                        {tag}
                      </ViBadge>
                    </motion.span>
                  ))}
                  <motion.span key="__add" layout transition={VI_ENTER} style={{ display: 'inline-flex' }}>
                    <button type="button" className="real-ui-badge-btn" onClick={() => setTags(FILTER_TAGS)} disabled={tags.length === FILTER_TAGS.length}>
                      <ViBadge variant="ghost" tone="neutral" size="lg" leadingIcon={<StrokeIcon path="M12 5v14M5 12h14" />}>
                        Reset
                      </ViBadge>
                    </button>
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile filters</span>
              <span>Outline, Close, lg</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
