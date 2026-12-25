import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViScrollArea,
  ViScrollbar,
  type ScrollFieldSize,
  type ScrollFieldVariant
} from '../../packages/scroll-fields';
import { createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
  CodeScrollView,
  CopyCodeButton,
  FigmaLibraryButton,
  GitHubButton,
  HandleCyclePill,
  HandleTogglePill,
  HandlesToggle,
  RADIUS_PRESETS,
  RadiusGlyph,
  RadiusHandleIcon,
  SizeHandleContent,
  cycleValue
} from './docShared';
import { buildScrollFieldSnippet, type ScrollHandleMode } from '../lib/scrollFieldSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_SCROLL_FIELDS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=313-2';
const GITHUB_SCROLL_FIELDS_URL =
  'https://github.com/rhaegal79/vi-design-system/tree/main/packages/scroll-fields';

const MODES: { value: ScrollHandleMode; label: string }[] = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'area', label: 'In Area' }
];

const VARIANTS: { value: ScrollFieldVariant; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const SIZES: ScrollFieldSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const AREA_ROWS = [
  'Scroll Handles',
  'Avatars',
  'Tooltips',
  'Tags & Chips',
  'Progress & Sliders',
  'Breadcrumbs',
  'Dropdowns',
  'Toggles',
  'Checkboxes',
  'Inputs'
];

const TOKEN_CARDS = [
  { name: 'bg/primary', val: '#0C0E12' },
  { name: 'bg/surface', val: '#18181B' },
  { name: 'bg/tertiary', val: '#27272A' },
  { name: 'border/default', val: '#27272A' },
  { name: 'border/strong', val: '#3F3F46' },
  { name: 'text/primary', val: '#FAFAFA' },
  { name: 'text/muted', val: '#A1A1AA' }
];

export function ScrollFieldsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [mode, setMode] = useState<ScrollHandleMode>('vertical');
  const [variant, setVariant] = useState<ScrollFieldVariant>('filled');
  const [size, setSize] = useState<ScrollFieldSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showTrack, setShowTrack] = useState(true);
  const [autoHide, setAutoHide] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [handlePos, setHandlePos] = useState(0.24);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const code = useMemo(
    () =>
      buildScrollFieldSnippet(codeTab, {
        mode,
        variant,
        size,
        radius,
        showTrack,
        autoHide,
        disabled
      }),
    [codeTab, mode, variant, size, radius, showTrack, autoHide, disabled]
  );

  const codeLabel = CODE_TABS.find((t) => t.value === codeTab)?.label ?? '';

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    onNotify(`Copied ${codeLabel} code`);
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

  const visualRadius = radius === 9999 ? '9999px' : `${radius}px`;

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Scroll Fields</span>
          <h1 className="comp-title">Scroll Fields</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_SCROLL_FIELDS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive scroll handle workbench">
        {/* Left Column: Sandbox + Controls */}
        <motion.div className="sandbox-col sandbox-col--dropdown" variants={PAGE_CONTAINER}>
          <div
            className="sandbox-stage sandbox-stage--dropdown"
            style={
              {
                '--vi-radius-default': visualRadius,
                '--radius-default': visualRadius
              } as CSSProperties
            }
          >
            <motion.div className="manip-frame" style={{ padding: '20px 28px' }} variants={PAGE_CONTENT}>
              <AnimatePresence>
                {showHandles && (
                  <motion.span
                    key="ring"
                    aria-hidden="true"
                    className="manip-backdrop-ring"
                    variants={HANDLE_BACKDROP}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showHandles && (
                  <motion.button
                    key="radius"
                    type="button"
                    className="manip-radius-dot"
                    aria-label="Drag to adjust handle radius"
                    title="Drag diagonally to adjust handle radius"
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

              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
                {mode === 'area' ? (
                  <div
                    style={{
                      width: 'min(280px, 100%)',
                      height: 168,
                      borderRadius: 20,
                      background: 'var(--card-bg)',
                      border: '1px solid var(--border)',
                      overflow: 'hidden'
                    }}
                  >
                    <ViScrollArea
                      orientation="vertical"
                      variant={variant}
                      size={size}
                      inset={14}
                      showTrack={showTrack}
                      autoHide={autoHide}
                      maxHeight={168}
                      ariaLabel="Rounded container with inset scroll handle"
                    >
                      <div style={{ padding: '12px 24px 12px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {AREA_ROWS.map((label) => (
                          <div
                            key={label}
                            style={{
                              padding: '8px 10px',
                              borderRadius: 10,
                              fontSize: 12.5,
                              color: 'var(--text-strong)',
                              background: 'var(--stage-bg)'
                            }}
                          >
                            {label}
                          </div>
                        ))}
                      </div>
                    </ViScrollArea>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                    <ViScrollbar
                      orientation={mode}
                      variant={variant}
                      size={size}
                      showTrack={showTrack}
                      disabled={disabled}
                      length={mode === 'vertical' ? 168 : 228}
                      value={handlePos}
                      onChange={setHandlePos}
                    />
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 500,
                        fontVariantNumeric: 'tabular-nums',
                        color: 'var(--text-muted)',
                        minWidth: 34
                      }}
                    >
                      {Math.round(handlePos * 100)}%
                    </span>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {showHandles && (
                  <motion.div
                    key="size"
                    className="manip-size-bar-wrap"
                    variants={HANDLE_CONTAINER}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <button
                      type="button"
                      className="manip-size-bar"
                      aria-label="Drag to resize scroll handle"
                      title="Drag horizontally to resize handle (sm, md, lg)"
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
                  <div className="manip-top-bar-wrap">
                    <motion.div
                      key="top"
                      className="manip-top-bar"
                      variants={HANDLE_CONTENT}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <HandleCyclePill
                        prefix="Type"
                        label={MODES.find((m) => m.value === mode)?.label ?? mode}
                        onClick={() => setMode(cycleValue(MODES.map((m) => m.value), mode))}
                      />
                      <HandleCyclePill
                        prefix="Style"
                        label={VARIANTS.find((v) => v.value === variant)?.label ?? variant}
                        onClick={() => setVariant(cycleValue(VARIANTS.map((v) => v.value), variant))}
                      />
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showHandles && (
                  <div className="manip-bottom-bar-wrap">
                    <motion.div
                      key="bottom"
                      className="manip-bottom-bar"
                      variants={HANDLE_CONTENT}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <HandleTogglePill label="Track" icon="rows" active={showTrack} onClick={() => setShowTrack((v) => !v)} />
                      <HandleTogglePill label="Auto-hide" dot active={autoHide} onClick={() => setAutoHide((v) => !v)} />
                      <HandleTogglePill label="Disabled" icon="ban" active={disabled} onClick={() => setDisabled((v) => !v)} />
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>

            <HandlesToggle active={showHandles} onToggle={() => setShowHandles((v) => !v)} />
          </div>

          <motion.div className="controls-box" variants={PAGE_CONTENT}>
            <div className="ctrl-row">
              <span className="ctrl-label">Type</span>
              <SegmentedControl
                id="sb-type"
                ariaLabel="Scroll handle mode"
                fill
                className="style-tabs"
                options={MODES}
                value={mode}
                onChange={setMode}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="sb-style"
                ariaLabel="Scroll handle style"
                fill
                className="style-tabs"
                options={VARIANTS}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="sb-size"
                ariaLabel="Scroll handle size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="sb-radius"
                ariaLabel="Handle corner radius"
                fill
                options={RADIUS_PRESETS.map((r) => ({
                  value: r.value,
                  label: <RadiusGlyph value={r.value} />,
                  title: r.label,
                  ariaLabel: r.label
                }))}
                value={radius}
                onChange={setRadius}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Options</span>
              <div className="group-options-grid">
                <button
                  type="button"
                  className={`toggle-chip${showTrack ? ' active' : ''}`}
                  onClick={() => setShowTrack((v) => !v)}
                >
                  Track
                </button>
                <button
                  type="button"
                  disabled={mode !== 'area'}
                  className={`toggle-chip${mode === 'area' && autoHide ? ' active' : ''}`}
                  onClick={() => setAutoHide((v) => !v)}
                >
                  Auto-hide
                </button>
                <button
                  type="button"
                  disabled={mode === 'area'}
                  className={`toggle-chip${mode !== 'area' && disabled ? ' active' : ''}`}
                  onClick={() => setDisabled((v) => !v)}
                >
                  Disabled
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="sb-code-tabs"
            role="tablist"
            ariaLabel="Code format"
            fill
            className="code-tabs"
            options={CODE_TABS}
            value={codeTab}
            onChange={setCodeTab}
          />
          <motion.div className="code-editor-shell" variants={PAGE_CONTENT}>
            <CodeScrollView code={code} />
            <div className="code-editor-foot">
              <CopyCodeButton copied={copied} label={codeLabel} onCopy={copyCode} />
            </div>
          </motion.div>
          <GitHubButton href={GITHUB_SCROLL_FIELDS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Rounded Code Surface + Horizontal Token Rail) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface" style={{ padding: 0, overflow: 'hidden', borderRadius: 20, minHeight: 168 }} variants={PAGE_CONTENT}>
              <ViScrollArea orientation="vertical" variant="filled" size="sm" inset={14} maxHeight={168} ariaLabel="Rounded code list with inset handle">
                <div style={{ padding: '14px 26px 14px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {AREA_ROWS.map((row) => (
                    <div key={row} style={{ padding: '7px 10px', borderRadius: 8, fontSize: 12.5, color: 'var(--text-strong)', background: 'var(--card-bg)' }}>
                      {row}
                    </div>
                  ))}
                </div>
              </ViScrollArea>
            </motion.div>
            <div className="real-ui-caption">
              <span>Rounded surface with inset handle</span>
              <span>14px corner clearance, zero bleed</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface" style={{ padding: 0, overflow: 'hidden', borderRadius: 20, minHeight: 168, justifyContent: 'center' }} variants={PAGE_CONTENT}>
              <ViScrollArea orientation="horizontal" variant="outline" size="md" inset={14} showTrack ariaLabel="Horizontal token rail with inset handle">
                <div style={{ padding: '20px 16px 32px', display: 'flex', gap: 10, width: 'max-content' }}>
                  {TOKEN_CARDS.map((card) => (
                    <div
                      key={card.name}
                      style={{
                        width: 112,
                        padding: 12,
                        borderRadius: 12,
                        flexShrink: 0,
                        background: 'var(--card-bg)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 20
                      }}
                    >
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-strong)' }}>{card.name}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{card.val}</span>
                    </div>
                  ))}
                </div>
              </ViScrollArea>
            </motion.div>
            <div className="real-ui-caption">
              <span>Horizontal token rail</span>
              <span>Outline md handle inset inside 20px radius</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
