import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViTooltip,
  type TooltipPlacement,
  type TooltipSize,
  type TooltipVariant
} from '../../packages/tooltips';
import { ViButton, ViIconButton } from '../../packages/react/ViButton';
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
  StrokeIcon,
  cycleValue
} from './docShared';
import { buildTooltipSnippet } from '../lib/tooltipSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_TOOLTIPS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=293-436';
const GITHUB_TOOLTIPS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/tooltips';

const TT_VARIANTS: { value: TooltipVariant; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const TT_PLACEMENTS: { value: TooltipPlacement; label: string }[] = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' }
];

const SIZES: TooltipSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const COPY_PATH = 'M9 9h11v11H9zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1';
const SHARE_PATH = 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13';
const TRASH_PATH = 'M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6';
const INFO_PATH = 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-10v4m0-8h.01';
const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z';
const SPARKLES_PATH = 'M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z';

export function TooltipsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [variant, setVariant] = useState<TooltipVariant>('filled');
  const [placement, setPlacement] = useState<TooltipPlacement>('top');
  const [size, setSize] = useState<TooltipSize>('md');
  const [radius, setRadius] = useState<number>(12);
  const [indicator, setIndicator] = useState(true);
  const [showIcon, setShowIcon] = useState(false);
  const [rich, setRich] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  const [helpOpen, setHelpOpen] = useState(false);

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
      buildTooltipSnippet(codeTab, {
        variant,
        size,
        placement,
        indicator,
        showIcon,
        rich,
        pinned,
        radius
      }),
    [codeTab, variant, size, placement, indicator, showIcon, rich, pinned, radius]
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
  const iconPx = size === 'sm' ? 12 : size === 'lg' ? 14 : 13;

  // Directional clearance padding so Handles never collide with the pinned tooltip
  const frameClearance: CSSProperties = {
    transition: 'padding 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
    ...(pinned
      ? {
          paddingTop: placement === 'top' ? (rich ? 124 : 58) : 14,
          paddingBottom: placement === 'bottom' ? (rich ? 124 : 58) : 14,
          paddingLeft: placement === 'left' ? (rich ? 256 : 184) : 20,
          paddingRight: placement === 'right' ? (rich ? 256 : 184) : 20
        }
      : {
          padding: '14px 20px'
        })
  };

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Tooltips</span>
          <h1 className="comp-title">Tooltips</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_TOOLTIPS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive tooltip workbench">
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
            <motion.div className="manip-frame" style={frameClearance} variants={PAGE_CONTENT}>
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

              <div style={{ display: 'inline-flex', position: 'relative', zIndex: 2 }}>
                <ViTooltip
                  variant={variant}
                  size={size}
                  placement={placement}
                  indicator={indicator}
                  delayMs={50}
                  icon={showIcon ? <StrokeIcon size={iconPx} path={SPARKLES_PATH} /> : undefined}
                  open={pinned ? true : undefined}
                  content={rich ? 'Synced to Figma' : 'Copy design token'}
                  description={rich ? 'Updates reflect across all linked libraries.' : undefined}
                >
                  <ViButton
                    variant="secondary"
                    size="md"
                    leadingIcon={<StrokeIcon size={14} path={INFO_PATH} />}
                  >
                    {rich ? 'More info' : 'Hover me'}
                  </ViButton>
                </ViTooltip>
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
                      aria-label="Drag to resize tooltip"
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
                        prefix="Style"
                        label={TT_VARIANTS.find((v) => v.value === variant)?.label ?? variant}
                        onClick={() => setVariant(cycleValue(TT_VARIANTS.map((v) => v.value), variant))}
                      />
                      <HandleCyclePill
                        prefix="Side"
                        label={TT_PLACEMENTS.find((p) => p.value === placement)?.label ?? placement}
                        onClick={() => setPlacement(cycleValue(TT_PLACEMENTS.map((p) => p.value), placement))}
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
                      <HandleTogglePill
                        label="Dot"
                        dot
                        active={indicator}
                        onClick={() => setIndicator((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Icon"
                        icon="icon"
                        active={showIcon}
                        onClick={() => setShowIcon((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Rich"
                        icon="rows"
                        active={rich}
                        onClick={() => setRich((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Pinned"
                        dot
                        active={pinned}
                        onClick={() => setPinned((v) => !v)}
                      />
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
              <SegmentedControl
                id="tt-style"
                ariaLabel="Tooltip style"
                fill
                className="style-tabs"
                options={TT_VARIANTS}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Side</span>
              <SegmentedControl
                id="tt-side"
                ariaLabel="Tooltip placement"
                fill
                className="style-tabs"
                options={TT_PLACEMENTS}
                value={placement}
                onChange={setPlacement}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="tt-size"
                ariaLabel="Tooltip size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="tt-radius"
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
                  className={`toggle-chip${indicator ? ' active' : ''}`}
                  onClick={() => setIndicator((v) => !v)}
                >
                  Dot
                </button>
                <button
                  type="button"
                  className={`toggle-chip${showIcon ? ' active' : ''}`}
                  onClick={() => setShowIcon((v) => !v)}
                >
                  Icon
                </button>
                <button
                  type="button"
                  className={`toggle-chip${rich ? ' active' : ''}`}
                  onClick={() => setRich((v) => !v)}
                >
                  Rich
                </button>
                <button
                  type="button"
                  className={`toggle-chip${pinned ? ' active' : ''}`}
                  onClick={() => setPinned((v) => !v)}
                >
                  Pinned
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="tt-code-tabs"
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
          <GitHubButton href={GITHUB_TOOLTIPS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Action Toolbar + Mobile Billing Help) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER} style={{ position: 'relative', zIndex: 12 }}>
            <motion.div className="real-ui-surface real-ui-canvas real-ui-surface--dropdown" variants={PAGE_CONTENT}>
              <div className="real-ui-toolbar">
                <ViTooltip content="Star library" variant="filled" size="sm" placement="top">
                  <ViIconButton
                    variant="ghost"
                    size="md"
                    aria-label="Star library"
                    onClick={() => onNotify('Starred library')}
                    icon={<StrokeIcon size={15} path={STAR_PATH} />}
                  />
                </ViTooltip>
                <ViTooltip content="Copy link" variant="filled" size="sm" placement="top">
                  <ViIconButton
                    variant="ghost"
                    size="md"
                    aria-label="Copy link"
                    onClick={() => onNotify('Copied link')}
                    icon={<StrokeIcon size={15} path={COPY_PATH} />}
                  />
                </ViTooltip>
                <ViTooltip content="Share system" variant="filled" size="sm" placement="top">
                  <ViIconButton
                    variant="ghost"
                    size="md"
                    aria-label="Share system"
                    onClick={() => onNotify('Shared system')}
                    icon={<StrokeIcon size={15} path={SHARE_PATH} />}
                  />
                </ViTooltip>
                <span className="real-ui-sep" aria-hidden="true" />
                <ViTooltip content="Delete draft" variant="filled" size="sm" placement="top">
                  <ViIconButton
                    variant="ghost"
                    size="md"
                    aria-label="Delete draft"
                    onClick={() => onNotify('Draft deleted')}
                    icon={<StrokeIcon size={15} path={TRASH_PATH} />}
                  />
                </ViTooltip>
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop icon toolbar</span>
              <span>Filled sm tooltips on hover or focus</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER} style={{ position: 'relative', zIndex: 10 }}>
            <motion.div className="real-ui-surface real-ui-form real-ui-surface--dropdown" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-strong)' }}>
                    Billing address
                  </span>
                  <ViTooltip
                    variant="outline"
                    size="md"
                    placement="top"
                    open={helpOpen ? true : undefined}
                    content="Automatic receipts"
                    description="Monthly invoices are delivered to arshamjaf79@gmail.com."
                  >
                    <ViIconButton
                      variant="ghost"
                      size="sm"
                      aria-label="More info about billing address"
                      onClick={() => setHelpOpen((v) => !v)}
                      icon={<StrokeIcon size={15} path={INFO_PATH} />}
                    />
                  </ViTooltip>
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tap info icon</span>
              </div>
              <div className="real-ui-input-mock">arshamjaf79@gmail.com</div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile settings help</span>
              <span>Outline rich tooltip</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
