import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeGroup, type BadgeGroupStyle, type BadgePosition, type BadgeSize, type BadgeTone } from '../../packages/badges';
import { ViButton } from '../../packages/react/ViButton';
import { VI_ENTER, createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import { CODE_TABS, CopyCodeButton, FigmaLibraryButton, GitHubButton, HandlesToggle, RADIUS_PRESETS, RadiusGlyph, RadiusHandleIcon, SizeHandleContent } from './docShared';
import { buildBadgeGroupSnippet } from '../lib/badgeSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_BADGES_URL = 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=94-144';
const GITHUB_BADGES_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/badges';

const STYLES: { value: BadgeGroupStyle; label: string }[] = [
  { value: 'subtle', label: 'Subtle' },
  { value: 'soft', label: 'Soft' }
];

const TONES: { value: BadgeTone; label: string }[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'brand', label: 'Brand' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
  { value: 'info', label: 'Info' }
];

const TONE_COPY: Record<BadgeTone, { badge: string; message: string }> = {
  neutral: { badge: 'Update', message: 'Read the latest changelog' },
  brand: { badge: 'New feature', message: "We've just released a new feature" },
  success: { badge: 'Live', message: 'All systems are operational' },
  warning: { badge: 'Notice', message: 'Scheduled maintenance tonight' },
  error: { badge: 'Incident', message: 'Some deploys are failing' },
  info: { badge: 'Beta', message: 'Try the new visual editor' }
};

const SIZES: BadgeSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });
const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

export function BadgeGroupsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [variant, setVariant] = useState<BadgeGroupStyle>('subtle');
  const [tone, setTone] = useState<BadgeTone>('brand');
  const [size, setSize] = useState<BadgeSize>('md');
  const [radius, setRadius] = useState(9999);
  const [position, setPosition] = useState<BadgePosition>('leading');
  const [arrow, setArrow] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  const { badge, message } = TONE_COPY[tone];

  const code = useMemo(
    () => buildBadgeGroupSnippet(codeTab, { variant, tone, size, badge, message, position, arrow, disabled, radius }),
    [codeTab, variant, tone, size, badge, message, position, arrow, disabled, radius]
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

  const visualRadius = radius === 9999 ? 24 : radius;

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Badge Groups</span>
          <h1 className="comp-title">Badge Groups</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_BADGES_URL} />
      </motion.section>

      <section className="studio-bento" aria-label="Interactive badge group workbench">
        <motion.div className="sandbox-col" variants={PAGE_CONTAINER}>
          <div
            className="sandbox-stage"
            style={{ '--vi-radius-default': `${visualRadius}px`, '--radius-default': `${visualRadius}px` } as CSSProperties}
          >
            <motion.div className="manip-frame manip-frame--fluid" variants={PAGE_CONTENT}>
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
                    aria-label="Drag to adjust outer radius"
                    title="Drag diagonally to adjust outer radius"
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
                <BadgeGroup
                  variant={variant}
                  tone={tone}
                  size={size}
                  position={position}
                  arrow={arrow}
                  disabled={disabled}
                  badge={badge}
                  message={message}
                  onClick={() => onNotify(`${badge}: ${message}`)}
                />
              </motion.div>

              <AnimatePresence>
                {showHandles && (
                  <motion.div key="size" className="manip-size-bar-wrap" variants={HANDLE_CONTAINER} initial="hidden" animate="visible" exit="exit">
                    <button
                      type="button"
                      className="manip-size-bar"
                      aria-label="Drag to resize badge group"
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
                      <button
                        type="button"
                        className={`manip-micro-pill${position === 'trailing' ? ' active' : ''}`}
                        onClick={() => setPosition((p) => (p === 'leading' ? 'trailing' : 'leading'))}
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" />
                        </svg>
                        <span>{position === 'leading' ? 'Leading' : 'Trailing'}</span>
                      </button>
                      <button type="button" className={`manip-micro-pill${arrow ? ' active' : ''}`} onClick={() => setArrow((v) => !v)}>
                        <span>{arrow ? 'Arrow on' : 'Arrow off'}</span>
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
              <SegmentedControl id="bgp-style" ariaLabel="Badge group style" fill className="style-tabs" options={STYLES} value={variant} onChange={setVariant} />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Tone</span>
              <SegmentedControl id="bgp-tone" ariaLabel="Badge group tone" fill className="style-tabs" options={TONES} value={tone} onChange={setTone} />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl id="bgp-size" ariaLabel="Badge group size" fill options={SIZES.map((s) => ({ value: s, label: s }))} value={size} onChange={setSize} />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="bgp-radius"
                ariaLabel="Outer radius"
                fill
                options={RADIUS_PRESETS.map((r) => ({ value: r.value, label: <RadiusGlyph value={r.value} />, title: r.label, ariaLabel: r.label }))}
                value={radius}
                onChange={setRadius}
              />
            </div>
            <div className="ctrl-row">
              <span className="ctrl-label">Options</span>
              <div className="group-options-grid">
                <button
                  type="button"
                  className={`toggle-chip${position === 'trailing' ? ' active' : ''}`}
                  onClick={() => setPosition((p) => (p === 'leading' ? 'trailing' : 'leading'))}
                >
                  {position === 'leading' ? 'Leading' : 'Trailing'}
                </button>
                <button type="button" className={`toggle-chip${arrow ? ' active' : ''}`} disabled={position === 'trailing'} onClick={() => setArrow((v) => !v)}>
                  Arrow
                </button>
                <button type="button" className={`toggle-chip${disabled ? ' active' : ''}`} onClick={() => setDisabled((v) => !v)}>
                  Disabled
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl id="bgp-code-tabs" role="tablist" ariaLabel="Code format" fill className="code-tabs" options={CODE_TABS} value={codeTab} onChange={setCodeTab} />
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
            <motion.div className="real-ui-surface real-ui-hero" variants={PAGE_CONTENT}>
              <BadgeGroup tone="brand" size="sm" badge="v2.4" message="Faster deploys are here" onClick={() => onNotify('Opened changelog')} />
              <div className="real-ui-top">
                <h3>Ship interfaces faster</h3>
                <p>Token-bound components synced from Figma to code.</p>
              </div>
              <div className="real-ui-actions real-ui-actions--start">
                <ViButton variant="primary" size="md">Get started</ViButton>
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop hero</span>
              <span>Subtle, Leading, Arrow</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-stack" variants={PAGE_CONTENT}>
              <BadgeGroup variant="soft" tone="success" size="lg" badge="Live" message="All systems operational" arrow={false} position="trailing" />
              <BadgeGroup variant="soft" tone="info" size="lg" badge="Beta" message="Try the new editor" position="trailing" />
              <BadgeGroup variant="soft" tone="warning" size="lg" badge="Notice" message="Maintenance at 02:00" position="trailing" />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile changelog</span>
              <span>Soft, Trailing, lg</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
