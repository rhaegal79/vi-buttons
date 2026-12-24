import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ViToggle, type ToggleSize, type ToggleVariant } from '../../packages/toggles';
import { VI_ENTER, createViLayerVariants } from '../../packages/motion';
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
import { buildToggleSnippet } from '../lib/toggleSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_TOGGLES_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=260-1184';
const GITHUB_TOGGLES_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/toggles';

const TOGGLE_STYLES: { value: ToggleVariant; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const SIZES: ToggleSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  width: '100%'
};

const rowCopyStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  minWidth: 0
};

const rowTitleStyle: CSSProperties = {
  fontSize: 13.5,
  fontWeight: 600,
  color: 'var(--text-strong)',
  letterSpacing: '-0.005em'
};

const rowDescStyle: CSSProperties = {
  fontSize: 12,
  color: 'var(--text-secondary)'
};

export function TogglesBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [toggleStyle, setToggleStyle] = useState<ToggleVariant>('filled');
  const [size, setSize] = useState<ToggleSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [checked, setChecked] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Real Interfaces states
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);
  const [shareAnalytics, setShareAnalytics] = useState(false);
  const [offlineSync, setOfflineSync] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [haptics, setHaptics] = useState(false);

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
      buildToggleSnippet(codeTab, {
        variant: toggleStyle,
        size,
        radius,
        checked,
        disabled
      }),
    [codeTab, toggleStyle, size, radius, checked, disabled]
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
                '--vi-radius-default': visualRadius,
                '--radius-default': visualRadius
              } as CSSProperties
            }
          >
            <motion.div className="manip-frame" variants={PAGE_CONTENT}>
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

              <motion.div layout transition={VI_ENTER} style={{ display: 'inline-flex', position: 'relative', zIndex: 1 }}>
                <ViToggle
                  variant={toggleStyle}
                  size={size}
                  checked={checked}
                  onChange={setChecked}
                  disabled={disabled}
                  aria-label="Enable notifications"
                />
              </motion.div>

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
                        label={TOGGLE_STYLES.find((s) => s.value === toggleStyle)?.label ?? toggleStyle}
                        onClick={() => setToggleStyle(cycleValue(TOGGLE_STYLES.map((s) => s.value), toggleStyle))}
                      />
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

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
                        label={checked ? 'On' : 'Off'}
                        dot
                        active={checked}
                        onClick={() => setChecked((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Disabled"
                        icon="ban"
                        active={disabled}
                        onClick={() => setDisabled((v) => !v)}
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
                id="tg-style"
                ariaLabel="Toggle style"
                fill
                className="style-tabs"
                options={TOGGLE_STYLES}
                value={toggleStyle}
                onChange={setToggleStyle}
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

      {/* In Real Interfaces (2 Matched Cards: Filled on Desktop, Outline on Mobile) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <div style={rowStyle}>
                <div style={rowCopyStyle}>
                  <span style={rowTitleStyle}>Security alerts</span>
                  <span style={rowDescStyle}>Send sign-in notices to arshamjaf79@gmail.com.</span>
                </div>
                <ViToggle
                  variant="filled"
                  size="md"
                  checked={emailAlerts}
                  onChange={setEmailAlerts}
                  aria-label="Security alerts"
                />
              </div>
              <div style={rowStyle}>
                <div style={rowCopyStyle}>
                  <span style={rowTitleStyle}>Two-factor authentication</span>
                  <span style={rowDescStyle}>Require a verification code on new devices.</span>
                </div>
                <ViToggle
                  variant="filled"
                  size="md"
                  checked={twoFactor}
                  onChange={setTwoFactor}
                  aria-label="Two-factor authentication"
                />
              </div>
              <div style={rowStyle}>
                <div style={rowCopyStyle}>
                  <span style={rowTitleStyle}>Usage diagnostics</span>
                  <span style={rowDescStyle}>Share anonymous crash and render metrics.</span>
                </div>
                <ViToggle
                  variant="filled"
                  size="md"
                  checked={shareAnalytics}
                  onChange={setShareAnalytics}
                  aria-label="Usage diagnostics"
                />
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop privacy settings</span>
              <span>Filled, md switches</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <div style={rowStyle}>
                <div style={rowCopyStyle}>
                  <span style={rowTitleStyle}>Offline sync</span>
                  <span style={rowDescStyle}>Cache design tokens for offline editing.</span>
                </div>
                <ViToggle
                  variant="outline"
                  size="lg"
                  checked={offlineSync}
                  onChange={setOfflineSync}
                  aria-label="Offline sync"
                />
              </div>
              <div style={rowStyle}>
                <div style={rowCopyStyle}>
                  <span style={rowTitleStyle}>Auto-lock workspace</span>
                  <span style={rowDescStyle}>Lock sensitive libraries after 15 minutes.</span>
                </div>
                <ViToggle
                  variant="outline"
                  size="lg"
                  checked={autoLock}
                  onChange={setAutoLock}
                  aria-label="Auto-lock workspace"
                />
              </div>
              <div style={rowStyle}>
                <div style={rowCopyStyle}>
                  <span style={rowTitleStyle}>Haptic feedback</span>
                  <span style={rowDescStyle}>Subtle tap response when toggling controls.</span>
                </div>
                <ViToggle
                  variant="outline"
                  size="lg"
                  checked={haptics}
                  onChange={setHaptics}
                  aria-label="Haptic feedback"
                />
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile quick toggles</span>
              <span>Outline, lg switches</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
