import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViScrollArea,
  type ScrollFieldSize,
  type ScrollFieldVariant,
  type ScrollOrientation
} from '../../packages/scroll-fields';
import { createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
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
import { buildScrollFieldSnippet } from '../lib/scrollFieldSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_SCROLL_FIELDS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=313-2';
const GITHUB_SCROLL_FIELDS_URL =
  'https://github.com/rhaegal79/vi-design-system/tree/main/packages/scroll-fields';

const AXES: { value: ScrollOrientation; label: string }[] = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'both', label: 'Both' }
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

const CHANGELOG_ROWS = [
  { name: 'Scroll Fields', meta: 'v1.0', tag: 'New' },
  { name: 'Avatars', meta: 'v1.0', tag: 'Stable' },
  { name: 'Tooltips', meta: 'v1.0', tag: 'Stable' },
  { name: 'Tags & Chips', meta: 'v1.0', tag: 'Stable' },
  { name: 'Progress & Sliders', meta: 'v1.0', tag: 'Stable' },
  { name: 'Breadcrumbs', meta: 'v1.0', tag: 'Stable' },
  { name: 'Dropdowns', meta: 'v1.0', tag: 'Stable' },
  { name: 'Toggles', meta: 'v1.0', tag: 'Stable' },
  { name: 'Checkboxes', meta: 'v1.0', tag: 'Stable' },
  { name: 'Inputs & Buttons', meta: 'v1.0', tag: 'Stable' }
];

const TOKEN_CARDS = [
  { name: 'bg/primary', val: '#0C0E12' },
  { name: 'bg/surface', val: '#18181B' },
  { name: 'bg/tertiary', val: '#27272A' },
  { name: 'border/default', val: '#27272A' },
  { name: 'border/strong', val: '#3F3F46' },
  { name: 'text/primary', val: '#FAFAFA' },
  { name: 'text/muted', val: '#A1A1AA' },
  { name: 'radius/default', val: '12px' }
];

const MATRIX_COLS = ['Token', 'Light', 'Dark', 'Scope', 'Status'];
const MATRIX_ROWS = [
  ['bg/primary', '#FFFFFF', '#0C0E12', 'FRAME', 'Synced'],
  ['bg/surface', '#FFFFFF', '#18181B', 'FRAME', 'Synced'],
  ['bg/tertiary', '#F4F4F5', '#27272A', 'FRAME', 'Synced'],
  ['border/default', '#E4E4E7', '#27272A', 'STROKE', 'Synced'],
  ['border/strong', '#D4D4D8', '#3F3F46', 'STROKE', 'Synced'],
  ['text/primary', '#18181B', '#FAFAFA', 'TEXT', 'Synced']
];

const FEED_ROWS = [
  { msg: 'feat(scroll-fields): add ViScrollArea', who: 'arshamjaf79@gmail.com' },
  { msg: 'fix(avatars): smooth zero-jump ring halo', who: 'arshamjaf79@gmail.com' },
  { msg: 'refactor(tooltips): single soft inner box', who: 'arshamjaf79@gmail.com' },
  { msg: 'polish(footer): fix brand text spacing', who: 'arshamjaf79@gmail.com' },
  { msg: 'feat(tags-chips): pill matrix & group', who: 'arshamjaf79@gmail.com' },
  { msg: 'feat(progress): architectural scrubbers', who: 'arshamjaf79@gmail.com' }
];

export function ScrollFieldsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [orientation, setOrientation] = useState<ScrollOrientation>('vertical');
  const [variant, setVariant] = useState<ScrollFieldVariant>('filled');
  const [size, setSize] = useState<ScrollFieldSize>('md');
  const [radius, setRadius] = useState<number>(12);
  const [fade, setFade] = useState(true);
  const [showTrack, setShowTrack] = useState(false);
  const [autoHide, setAutoHide] = useState(false);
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
        orientation,
        variant,
        size,
        radius,
        fade,
        showTrack,
        autoHide
      }),
    [codeTab, orientation, variant, size, radius, fade, showTrack, autoHide]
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
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: idx < 0 ? 2 : idx };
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
      <section className="studio-bento" aria-label="Interactive scroll field workbench">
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
            <motion.div className="manip-frame" style={{ padding: '18px 24px' }} variants={PAGE_CONTENT}>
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

              <div style={{ width: 'min(312px, 100%)', position: 'relative', zIndex: 2 }}>
                <ViScrollArea
                  key={orientation}
                  orientation={orientation}
                  variant={variant}
                  size={size}
                  fade={fade}
                  showTrack={showTrack}
                  autoHide={autoHide}
                  maxHeight={184}
                  ariaLabel="Interactive scroll field preview"
                >
                  {orientation === 'vertical' && (
                    <div style={{ padding: '10px 22px 10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {CHANGELOG_ROWS.map((row) => (
                        <div
                          key={row.name}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 10px',
                            borderRadius: 8,
                            border: '1px solid var(--border-subtle, rgba(128,128,140,0.12))',
                            fontSize: 12.5
                          }}
                        >
                          <span style={{ fontWeight: 500, color: 'var(--text-strong)' }}>{row.name}</span>
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{row.meta}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {orientation === 'horizontal' && (
                    <div style={{ padding: '14px 12px 24px', display: 'flex', flexDirection: 'row', gap: 10, width: 'max-content' }}>
                      {TOKEN_CARDS.map((card) => (
                        <div
                          key={card.name}
                          style={{
                            width: 116,
                            height: 116,
                            flexShrink: 0,
                            padding: 12,
                            borderRadius: 10,
                            border: '1px solid var(--border-subtle, rgba(128,128,140,0.14))',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-strong)' }}>{card.name}</span>
                          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{card.val}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {orientation === 'both' && (
                    <div style={{ padding: '12px 24px 24px 12px', width: 'max-content' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '112px 84px 84px 80px 72px', gap: 6, marginBottom: 6 }}>
                        {MATRIX_COLS.map((c) => (
                          <span key={c} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', padding: '4px 8px' }}>
                            {c}
                          </span>
                        ))}
                      </div>
                      {MATRIX_ROWS.map((r) => (
                        <div
                          key={r[0]}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '112px 84px 84px 80px 72px',
                            gap: 6,
                            marginBottom: 6,
                            padding: '6px 0',
                            borderRadius: 8,
                            border: '1px solid var(--border-subtle, rgba(128,128,140,0.12))'
                          }}
                        >
                          {r.map((cell, i) => (
                            <span
                              key={`${r[0]}-${i}`}
                              style={{
                                fontSize: 12,
                                padding: '2px 8px',
                                fontWeight: i === 0 ? 500 : 400,
                                color: i === 0 ? 'var(--text-strong)' : 'var(--text-muted)'
                              }}
                            >
                              {cell}
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </ViScrollArea>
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
                      aria-label="Drag to resize scrollbar"
                      title="Drag horizontally to resize scrollbar (sm, md, lg)"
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
                        prefix="Axis"
                        label={AXES.find((a) => a.value === orientation)?.label ?? orientation}
                        onClick={() => setOrientation(cycleValue(AXES.map((a) => a.value), orientation))}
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
                      <HandleTogglePill label="Fade" dot active={fade} onClick={() => setFade((v) => !v)} />
                      <HandleTogglePill label="Track" icon="rows" active={showTrack} onClick={() => setShowTrack((v) => !v)} />
                      <HandleTogglePill label="Auto-hide" icon="ban" active={autoHide} onClick={() => setAutoHide((v) => !v)} />
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </motion.div>

            <HandlesToggle active={showHandles} onToggle={() => setShowHandles((v) => !v)} />
          </div>

          <motion.div className="controls-box" variants={PAGE_CONTENT}>
            <div className="ctrl-row">
              <span className="ctrl-label">Axis</span>
              <SegmentedControl
                id="sa-axis"
                ariaLabel="Scroll orientation"
                fill
                className="style-tabs"
                options={AXES}
                value={orientation}
                onChange={setOrientation}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="sa-style"
                ariaLabel="Scroll field style"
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
                id="sa-size"
                ariaLabel="Scrollbar size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="sa-radius"
                ariaLabel="Corner radius"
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
                  className={`toggle-chip${fade ? ' active' : ''}`}
                  onClick={() => setFade((v) => !v)}
                >
                  Fade
                </button>
                <button
                  type="button"
                  className={`toggle-chip${showTrack ? ' active' : ''}`}
                  onClick={() => setShowTrack((v) => !v)}
                >
                  Track
                </button>
                <button
                  type="button"
                  className={`toggle-chip${autoHide ? ' active' : ''}`}
                  onClick={() => setAutoHide((v) => !v)}
                >
                  Auto-hide
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="sa-code-tabs"
            role="tablist"
            ariaLabel="Code format"
            fill
            className="code-tabs"
            options={CODE_TABS}
            value={codeTab}
            onChange={setCodeTab}
          />
          <motion.div className="code-editor-shell" variants={PAGE_CONTENT}>
            <pre className="code-pre">
              <code>{code}</code>
            </pre>
            <div className="code-editor-foot">
              <CopyCodeButton copied={copied} label={codeLabel} onCopy={copyCode} />
            </div>
          </motion.div>
          <GitHubButton href={GITHUB_SCROLL_FIELDS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Activity Feed + Token Rail) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViScrollArea orientation="vertical" variant="filled" size="sm" fade maxHeight={132} ariaLabel="Release activity feed">
                <div style={{ padding: '8px 18px 8px 10px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {FEED_ROWS.map((item) => (
                    <div
                      key={item.msg}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--border-subtle, rgba(128,128,140,0.12))'
                      }}
                    >
                      <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--text-strong)' }}>{item.msg}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.who}</span>
                    </div>
                  ))}
                </div>
              </ViScrollArea>
            </motion.div>
            <div className="real-ui-caption">
              <span>Release activity feed</span>
              <span>Vertical filled sm with edge fades</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViScrollArea orientation="horizontal" variant="outline" size="md" fade showTrack ariaLabel="Design token rail">
                <div style={{ padding: '12px 12px 26px', display: 'flex', gap: 10, width: 'max-content' }}>
                  {TOKEN_CARDS.map((card) => (
                    <div
                      key={card.name}
                      style={{
                        width: 116,
                        padding: 12,
                        borderRadius: 10,
                        flexShrink: 0,
                        border: '1px solid var(--border-subtle, rgba(128,128,140,0.14))',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 22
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
              <span>Design token rail</span>
              <span>Horizontal outline md with track</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
