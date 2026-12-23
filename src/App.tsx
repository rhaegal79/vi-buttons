import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViButton,
  ViIconButton,
  type ButtonSize,
  type ButtonStyle
} from '../packages/react/ViButton';
import { SegmentedControl } from './components/SegmentedControl';
import { ComponentHeader, type DocPage } from './components/ComponentHeader';
import { ComponentFooter } from './components/ComponentFooter';
import { ButtonGroupsBody } from './components/ButtonGroupsBody';
import { buildFrameworkSnippet, type FrameworkTab } from './lib/snippets';

const FIGMA_BUTTONS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=159-358';
const GITHUB_URL = 'https://github.com/rhaegal79/vi-icons';

const STYLES: { value: ButtonStyle; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'destructive', label: 'Destructive' },
  { value: 'glass', label: 'Glass' }
];

const SIZES: ButtonSize[] = ['sm', 'md', 'lg', 'xl'];

const RADIUS_PRESETS = [
  { label: 'Sharp (0px)', value: 0 },
  { label: 'Default (8px)', value: 8 },
  { label: 'Soft (12px)', value: 12 },
  { label: 'Pill (Full)', value: 9999 }
];

const FRAMEWORKS: { value: FrameworkTab; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'angular', label: 'Angular' },
  { value: 'vanilla', label: 'HTML / CSS' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'framer', label: 'Framer' }
];

const CircleIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

const RadiusGlyph = ({ value }: { value: number }) => {
  if (value === 0) {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 16V4h12" />
      </svg>
    );
  }
  if (value === 8) {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 16V8a4 4 0 0 1 4-4h8" />
      </svg>
    );
  }
  if (value === 12) {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 16v-4a8 8 0 0 1 8-8h4" />
      </svg>
    );
  }
  return (
    <svg width="18" height="16" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="4" width="17" height="10" rx="5" />
    </svg>
  );
};

export default function App() {
  const [docPage, setDocPage] = useState<DocPage>(() =>
    window.location.hash === '#button-groups' ? 'button-groups' : 'buttons'
  );
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [radius, setRadius] = useState<number>(8);

  const [variant, setVariant] = useState<ButtonStyle>('primary');
  const [size, setSize] = useState<ButtonSize>('md');
  const [iconOnly, setIconOnly] = useState(false);
  const [leadingIcon, setLeadingIcon] = useState(true);
  const [trailingIcon, setTrailingIcon] = useState(false);
  const [loading, setLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [fwTab, setFwTab] = useState<FrameworkTab>('react');
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [dragHud, setDragHud] = useState<string | null>(null);
  const copyTimer = useRef<number | null>(null);

  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(() => {
    const onHash = () => {
      setDocPage(window.location.hash === '#button-groups' ? 'button-groups' : 'buttons');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handlePageChange = (next: DocPage) => {
    setDocPage(next);
    window.history.replaceState(null, '', `#${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
  }, [theme]);

  const code = useMemo(
    () =>
      buildFrameworkSnippet(fwTab, {
        variant,
        size,
        label: 'Button',
        iconOnly,
        leadingIcon,
        trailingIcon,
        loading,
        disabled,
        radius
      }),
    [fwTab, variant, size, iconOnly, leadingIcon, trailingIcon, loading, disabled, radius]
  );

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 1600);
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    notify(`Copied ${FRAMEWORKS.find((f) => f.value === fwTab)?.label} code`);
  };

  // Direct-manipulation handle: drag horizontally/vertically to step button size smoothly
  const onSizeHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const startIdx = SIZES.indexOf(size);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx };
    setDragHud(`Size ${size}`);
  };

  const onSizeHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y) * 0.5;
    const step = Math.round(delta / 24);
    const nextIdx = Math.max(0, Math.min(SIZES.length - 1, dragOrigin.current.startIdx + step));
    const nextSize = SIZES[nextIdx];
    if (nextSize !== size) setSize(nextSize);
    const hMap: Record<ButtonSize, string> = { sm: '32px', md: '40px', lg: '44px', xl: '48px' };
    setDragHud(`${nextSize} (${hMap[nextSize]})`);
  };

  const onSizeHandleUp = () => {
    dragOrigin.current = null;
    setDragHud(null);
  };

  // Direct-manipulation handle: drag diagonally inward/outward to step corner radius smoothly
  const onRadiusHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const startIdx = RADIUS_PRESETS.findIndex((r) => r.value === radius);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: startIdx < 0 ? 1 : startIdx };
    setDragHud(radius === 9999 ? 'Pill' : `${radius}px`);
  };

  const onRadiusHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y);
    const step = Math.round(delta / 22);
    const nextIdx = Math.max(0, Math.min(RADIUS_PRESETS.length - 1, dragOrigin.current.startIdx + step));
    const nextR = RADIUS_PRESETS[nextIdx];
    if (nextR.value !== radius) setRadius(nextR.value);
    setDragHud(nextR.label);
  };

  const onRadiusHandleUp = () => {
    dragOrigin.current = null;
    setDragHud(null);
  };

  // Swap icon side (leading <-> trailing)
  const swapIconSide = () => {
    if (iconOnly) return;
    if (leadingIcon && !trailingIcon) {
      setLeadingIcon(false);
      setTrailingIcon(true);
    } else if (!leadingIcon && trailingIcon) {
      setLeadingIcon(true);
      setTrailingIcon(false);
    } else {
      setLeadingIcon(true);
      setTrailingIcon(false);
    }
  };

  const iconSizePx = size === 'sm' ? 14 : size === 'md' ? 16 : 18;

  return (
    <>
      {/* 1. Header */}
      <ComponentHeader
        page={docPage}
        onPageChange={handlePageChange}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {/* 2. Body */}
      {docPage === 'button-groups' ? (
        <ButtonGroupsBody onNotify={notify} />
      ) : (
      <main className="shell">
        {/* Compact Component-First Header with Open Figma Library on Right */}
        <section className="comp-header">
          <div className="comp-header-left">
            <span className="comp-breadcrumb">Components / Button</span>
            <h1 className="comp-title">Button</h1>
          </div>
          <a
            href={FIGMA_BUTTONS_URL}
            target="_blank"
            rel="noreferrer"
            className="btn-figma-arrow hero-figma-btn"
          >
            <span className="btn-figma-fill" aria-hidden="true" />
            <span className="btn-figma-label">Open Figma Library</span>
            <span className="btn-figma-circle" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </span>
          </a>
        </section>

        {/* 2-Column Bento Studio (Front & Center) */}
        <section className="studio-bento" aria-label="Interactive button workbench">
          {/* Left Column: Realistic Blurred Website Sandbox + Full-Width Controls */}
          <div className="sandbox-col">
            <div
              className="sandbox-stage"
              style={{ '--vi-radius-default': `${radius === 9999 ? 26 : radius}px` } as CSSProperties}
            >
              <div className={`manip-frame${showHandles ? '' : ' handles-hidden'}`}>
                  {/* Top-Left Radius Drag Handle */}
                  {showHandles && (
                    <button
                      type="button"
                      className="manip-radius-dot"
                      title="Drag diagonally to adjust corner radius"
                      aria-label="Drag to adjust corner radius"
                      onPointerDown={onRadiusHandleDown}
                      onPointerMove={onRadiusHandleMove}
                      onPointerUp={onRadiusHandleUp}
                      onPointerCancel={onRadiusHandleUp}
                    />
                  )}

                  {/* Left Icon Slot Toggle */}
                  {showHandles && !iconOnly && (
                    <button
                      type="button"
                      className={`manip-slot-btn manip-slot-left${leadingIcon ? ' active' : ''}`}
                      onClick={() => setLeadingIcon((v) => !v)}
                      title="Toggle leading icon"
                      aria-label="Toggle leading icon"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        {leadingIcon ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
                      </svg>
                    </button>
                  )}

                  {/* Live Button (Smooth Layout Morph for Options / Size / Radius) */}
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    style={{ display: 'inline-flex' }}
                  >
                    {iconOnly ? (
                      <ViIconButton
                        variant={variant}
                        size={size === 'xl' ? 'lg' : size}
                        loading={loading}
                        disabled={disabled}
                        aria-label="Button"
                        icon={<CircleIcon size={iconSizePx + 2} />}
                      />
                    ) : (
                      <ViButton
                        variant={variant}
                        size={size}
                        loading={loading}
                        disabled={disabled}
                        leadingIcon={leadingIcon ? <CircleIcon size={iconSizePx} /> : undefined}
                        trailingIcon={trailingIcon ? <CircleIcon size={iconSizePx} /> : undefined}
                      >
                        {loading ? 'Loading…' : 'Button'}
                      </ViButton>
                    )}
                  </motion.div>

                  {/* Right Icon Slot Toggle */}
                  {showHandles && !iconOnly && (
                    <button
                      type="button"
                      className={`manip-slot-btn manip-slot-right${trailingIcon ? ' active' : ''}`}
                      onClick={() => setTrailingIcon((v) => !v)}
                      title="Toggle trailing icon"
                      aria-label="Toggle trailing icon"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        {trailingIcon ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
                      </svg>
                    </button>
                  )}

                  {/* Right Edge Size Drag Handle */}
                  {showHandles && (
                    <button
                      type="button"
                      className="manip-size-bar"
                      title="Drag horizontally to resize (sm, md, lg, xl)"
                      aria-label="Drag to resize button"
                      onPointerDown={onSizeHandleDown}
                      onPointerMove={onSizeHandleMove}
                      onPointerUp={onSizeHandleUp}
                      onPointerCancel={onSizeHandleUp}
                    />
                  )}

                  {/* Bottom Micro Action Strip (Swap Icon Side + Icon Only) */}
                  {showHandles && (
                    <div className="manip-bottom-bar">
                      {!iconOnly && (
                        <button
                          type="button"
                          className="manip-micro-pill"
                          onClick={swapIconSide}
                          title="Move icon left or right"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M16 3l4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" />
                          </svg>
                          <span>Swap icon</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className={`manip-micro-pill${iconOnly ? ' active' : ''}`}
                        onClick={() => setIconOnly((v) => !v)}
                        title="Toggle icon-only square button"
                      >
                        <span>{iconOnly ? 'Text + Icon' : 'Icon only'}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="sandbox-stage-foot">
                  <button
                    type="button"
                    aria-pressed={showHandles}
                    className={`handles-pill-btn${showHandles ? ' active' : ''}`}
                    onClick={() => setShowHandles((v) => !v)}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                    </svg>
                    <span>Handles</span>
                  </button>
                </div>
            </div>

            <div className="controls-box">
              <div className="ctrl-row">
                <span className="ctrl-label">Style</span>
                <SegmentedControl
                  id="btn-style"
                  ariaLabel="Button style"
                  fill
                  className="style-tabs"
                  options={STYLES}
                  value={variant}
                  onChange={setVariant}
                />
              </div>

              <div className="ctrl-row">
                <span className="ctrl-label">Size</span>
                <SegmentedControl
                  id="btn-size"
                  ariaLabel="Button size"
                  fill
                  options={SIZES.map((sz) => ({ value: sz, label: sz }))}
                  value={size}
                  onChange={setSize}
                />
              </div>

              <div className="ctrl-row">
                <span className="ctrl-label">Radius</span>
                <SegmentedControl
                  id="btn-radius"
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
                <div className="modifier-grid">
                  <button type="button" className={`toggle-chip${iconOnly ? ' active' : ''}`} onClick={() => setIconOnly((v) => !v)}>
                    Icon Only
                  </button>
                  <button
                    type="button"
                    disabled={iconOnly}
                    className={`toggle-chip${!iconOnly && leadingIcon ? ' active' : ''}`}
                    onClick={() => setLeadingIcon((v) => !v)}
                  >
                    Leading
                  </button>
                  <button
                    type="button"
                    disabled={iconOnly}
                    className={`toggle-chip${!iconOnly && trailingIcon ? ' active' : ''}`}
                    onClick={() => setTrailingIcon((v) => !v)}
                  >
                    Trailing
                  </button>
                  <button type="button" className={`toggle-chip${loading ? ' active' : ''}`} onClick={() => setLoading((v) => !v)}>
                    Loading
                  </button>
                  <button type="button" className={`toggle-chip${disabled ? ' active' : ''}`} onClick={() => setDisabled((v) => !v)}>
                    Disabled
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Framework Tabs on Top + Code Box (Code & Copy) + View on GitHub */}
          <div className="code-box">
            <SegmentedControl
              id="btn-framework"
              role="tablist"
              ariaLabel="Frontend framework"
              fill
              className="code-tabs"
              options={FRAMEWORKS}
              value={fwTab}
              onChange={setFwTab}
            />

            <div className="code-editor-shell">
              <pre className="code-pre">
                <code>{code}</code>
              </pre>

              <div className="code-editor-foot">
                <motion.button
                  type="button"
                  className={`copy-anim-btn${copied ? ' is-copied' : ''}`}
                  onClick={copyCode}
                  whileTap={{ scale: 0.96 }}
                >
                  {/* Radial Emerald Fill Sweep */}
                  <span className="copy-green-fill" aria-hidden="true" />

                  {/* Invisible Sizer Locks Exact Width (Zero Size Jump) */}
                  <span className="copy-sizer" aria-hidden="true">
                    <span className="copy-icon-box" />
                    <span>Copy {FRAMEWORKS.find((f) => f.value === fwTab)?.label}</span>
                  </span>

                  {/* Simultaneous Cross-Morphing Content Layer */}
                  <AnimatePresence initial={false}>
                    {copied ? (
                      <motion.span
                        key="copied"
                        className="copy-anim-layer"
                        initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <motion.svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          initial={{ scale: 0.6, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0.6, rotate: 20 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        >
                          <motion.path
                            d="M5 13l4 4L19 7"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.34, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </motion.svg>
                        <span>Copied</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="idle"
                        className="copy-anim-layer"
                        initial={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <motion.svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          initial={{ scale: 0.7, rotate: 18 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0.5, rotate: -25 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </motion.svg>
                        <span>Copy {FRAMEWORKS.find((f) => f.value === fwTab)?.label}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="vi-btn vi-btn--secondary vi-btn--lg code-github-btn"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
              <span>View on GitHub</span>
            </a>
          </div>
        </section>

        {/* Real UI Context Showcase */}
        <section>
          <div className="section-head">
            <h2>In Real Interfaces</h2>
          </div>

          <div className="real-ui-grid">
            {/* 1. Desktop — Release Dialog Hierarchy */}
            <div className="real-ui-card">
              <div className="real-ui-surface">
                <div className="real-ui-top">
                  <h3>Publish release v2.4</h3>
                  <p>Push branch main to production edge nodes.</p>
                </div>
                <div className="real-ui-actions">
                  <ViButton variant="ghost" size="md">Cancel</ViButton>
                  <ViButton variant="secondary" size="md">Save draft</ViButton>
                  <ViButton variant="primary" size="md">Publish</ViButton>
                </div>
              </div>
              <div className="real-ui-caption">
                <span>Desktop hierarchy</span>
                <span>Ghost, Secondary, Primary</span>
              </div>
            </div>

            {/* 2. Mobile — Floating Toolbar & Loading (44px Apple HIG lg Tap Targets) */}
            <div className="real-ui-card">
              <div className="real-ui-surface real-ui-canvas">
                <div className="real-ui-toolbar">
                  <ViIconButton
                    variant="ghost"
                    size="lg"
                    aria-label="Zoom out"
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M5 12h14" />
                      </svg>
                    }
                  />
                  <ViIconButton
                    variant="ghost"
                    size="lg"
                    aria-label="Zoom in"
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    }
                  />
                  <span className="real-ui-sep" aria-hidden="true" />
                  <ViButton variant="glass" size="lg">Preview</ViButton>
                  <ViButton variant="primary" size="lg" loading>Syncing</ViButton>
                </div>
              </div>
              <div className="real-ui-caption">
                <span>Mobile toolbar</span>
                <span>44px Apple HIG, Glass, Loading</span>
              </div>
            </div>
          </div>
        </section>
      </main>
      )}

      {/* 3. Footer */}
      <ComponentFooter
        figmaUrl={
          docPage === 'button-groups'
            ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=181-358'
            : FIGMA_BUTTONS_URL
        }
        githubUrl={
          docPage === 'button-groups'
            ? 'https://github.com/rhaegal79/vi-buttons/tree/main/packages/button-groups'
            : GITHUB_URL
        }
      />

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
