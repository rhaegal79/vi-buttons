import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViToggle,
  type ToggleAlign,
  type ToggleCardStyle,
  type ToggleSize,
  type ToggleVariant
} from '../../packages/toggles';
import { VI_ENTER, createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
  CopyCodeButton,
  FigmaLibraryButton,
  GitHubButton,
  HandlesToggle,
  RADIUS_PRESETS,
  RadiusGlyph,
  RadiusHandleIcon,
  SizeHandleContent
} from './docShared';
import { buildToggleSnippet } from '../lib/toggleSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_TOGGLES_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=260-1184';
const GITHUB_TOGGLES_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/toggles';

const TOGGLE_VARIANTS: { value: ToggleVariant; label: string }[] = [
  { value: 'switch', label: 'Switch' },
  { value: 'row', label: 'Row' },
  { value: 'card', label: 'Card' }
];

const CARD_STYLES: { value: ToggleCardStyle; label: string }[] = [
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' }
];

const SIZES: ToggleSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

export function TogglesBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [variant, setVariant] = useState<ToggleVariant>('switch');
  const [cardStyle, setCardStyle] = useState<ToggleCardStyle>('outline');
  const [align, setAlign] = useState<ToggleAlign>('trailing');
  const [size, setSize] = useState<ToggleSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showDescription, setShowDescription] = useState(true);
  const [checked, setChecked] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Real Interfaces states
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [shareAnalytics, setShareAnalytics] = useState(false);
  const [twoFactor, setTwoFactor] = useState(true);
  const [offlineSync, setOfflineSync] = useState(true);
  const [haptics, setHaptics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isCard = variant === 'card';
  const isComposed = variant !== 'switch';

  const code = useMemo(
    () =>
      buildToggleSnippet(codeTab, {
        variant,
        cardStyle,
        align,
        size,
        radius,
        showDescription,
        checked,
        disabled
      }),
    [codeTab, variant, cardStyle, align, size, radius, showDescription, checked, disabled]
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

  const visualRadius = radius === 9999 ? 20 : radius;

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Toggles</span>
          <h1 className="comp-title">Toggles</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_TOGGLES_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive toggle workbench">
        {/* Left Column: Sandbox + Controls */}
        <motion.div className="sandbox-col" variants={PAGE_CONTAINER}>
          <div
            className="sandbox-stage"
            style={
              {
                '--vi-radius-default': `${visualRadius}px`,
                '--radius-default': `${visualRadius}px`
              } as CSSProperties
            }
          >
            <motion.div
              className={`manip-frame manip-frame--fluid${isComposed ? ' input-stage-frame' : ''}`}
              variants={PAGE_CONTENT}
            >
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
                    aria-label="Drag to adjust card corner radius"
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

              <motion.div layout transition={VI_ENTER} className={isComposed ? 'input-stage-slot' : undefined}>
                <ViToggle
                  variant={variant}
                  cardStyle={cardStyle}
                  align={align}
                  size={size}
                  checked={checked}
                  onChange={setChecked}
                  disabled={disabled}
                  label={isCard ? 'Two-factor auth' : 'Email notifications'}
                  description={
                    isComposed && showDescription
                      ? isCard
                        ? 'Require a verification code on new sign-ins.'
                        : 'Send product updates to arshamjaf79@gmail.com.'
                      : undefined
                  }
                />
              </motion.div>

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
                      aria-label="Drag to resize toggle"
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
                {showHandles && isComposed && (
                  <div className="manip-bottom-bar-wrap">
                    <motion.div
                      key="bottom"
                      className="manip-bottom-bar"
                      variants={HANDLE_CONTENT}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      <button
                        type="button"
                        className={`manip-micro-pill${showDescription ? ' active' : ''}`}
                        onClick={() => setShowDescription((v) => !v)}
                      >
                        <span>{showDescription ? 'Description on' : 'Description off'}</span>
                      </button>
                      <button
                        type="button"
                        className={`manip-micro-pill${align === 'leading' ? ' active' : ''}`}
                        onClick={() => setAlign((a) => (a === 'trailing' ? 'leading' : 'trailing'))}
                      >
                        <span>{align === 'leading' ? 'Leading' : 'Trailing'}</span>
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
              <span className="ctrl-label">Type</span>
              <SegmentedControl
                id="tg-variant"
                ariaLabel="Toggle layout"
                fill
                className="style-tabs"
                options={TOGGLE_VARIANTS}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="tg-style"
                ariaLabel="Card style"
                fill
                className="style-tabs"
                options={CARD_STYLES}
                value={cardStyle}
                onChange={setCardStyle}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="tg-size"
                ariaLabel="Toggle size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="tg-radius"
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
                  className={`toggle-chip${checked ? ' active' : ''}`}
                  onClick={() => setChecked((v) => !v)}
                >
                  On
                </button>
                <button
                  type="button"
                  disabled={!isComposed}
                  className={`toggle-chip${isComposed && showDescription ? ' active' : ''}`}
                  onClick={() => setShowDescription((v) => !v)}
                >
                  Description
                </button>
                <button
                  type="button"
                  disabled={!isComposed}
                  className={`toggle-chip${isComposed && align === 'leading' ? ' active' : ''}`}
                  onClick={() => setAlign((a) => (a === 'trailing' ? 'leading' : 'trailing'))}
                >
                  Leading
                </button>
                <button
                  type="button"
                  className={`toggle-chip${disabled ? ' active' : ''}`}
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
            id="tg-code-tabs"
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
          <GitHubButton href={GITHUB_TOGGLES_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Privacy Settings + Mobile Quick Toggles) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViToggle
                variant="row"
                size="md"
                checked={emailAlerts}
                onChange={setEmailAlerts}
                label="Security alerts"
                description="Send sign-in notices to arshamjaf79@gmail.com."
              />
              <ViToggle
                variant="row"
                size="md"
                checked={twoFactor}
                onChange={setTwoFactor}
                label="Two-factor authentication"
                description="Require a verification code on new devices."
              />
              <ViToggle
                variant="row"
                size="md"
                checked={shareAnalytics}
                onChange={setShareAnalytics}
                label="Usage diagnostics"
                description="Share anonymous crash and render metrics."
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop privacy settings</span>
              <span>Trailing rows, md switches</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViToggle
                variant="card"
                cardStyle="filled"
                size="lg"
                checked={offlineSync}
                onChange={setOfflineSync}
                label="Offline sync"
                description="Cache design tokens for offline editing."
              />
              <ViToggle
                variant="card"
                cardStyle="filled"
                size="lg"
                checked={autoLock}
                onChange={setAutoLock}
                label="Auto-lock workspace"
                description="Lock sensitive libraries after 15 minutes."
              />
              <ViToggle
                variant="card"
                cardStyle="filled"
                size="lg"
                checked={haptics}
                onChange={setHaptics}
                label="Haptic feedback"
                description="Subtle tap response when toggling controls."
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile quick toggles</span>
              <span>Filled cards, lg switches, 20px radius</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
