import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ViButton,
  ViIconButton,
  type ButtonSize,
  type ButtonStyle
} from '../packages/react/ViButton';
import {
  VI_DURATION_ENTER,
  VI_DURATION_EXIT,
  VI_EASE,
  VI_ENTER,
  VI_STAGGER,
  createViLayerVariants
} from '../packages/motion';
import { SegmentedControl } from './components/SegmentedControl';
import { ComponentHeader, type DocPage } from './components/ComponentHeader';
import { ComponentFooter } from './components/ComponentFooter';
import { ButtonGroupsBody } from './components/ButtonGroupsBody';
import { InputsBody } from './components/InputsBody';
import { SelectionBody } from './components/SelectionBody';
import { TogglesBody } from './components/TogglesBody';
import { DropdownsBody } from './components/DropdownsBody';
import { BreadcrumbsBody } from './components/BreadcrumbsBody';
import { ProgressSlidersBody } from './components/ProgressSlidersBody';
import { TagsChipsBody } from './components/TagsChipsBody';
import { TooltipsBody } from './components/TooltipsBody';
import { AvatarsBody, FIGMA_AVATARS_URL } from './components/AvatarsBody';
import { ScrollFieldsBody, FIGMA_SCROLL_FIELDS_URL } from './components/ScrollFieldsBody';
import { SnackbarsToastsBody, FIGMA_SNACKBARS_TOASTS_URL } from './components/SnackbarsToastsBody';
import { HandleCyclePill, HandleTogglePill, RadiusHandleIcon, SizeHandleContent, cycleValue , CodeScrollView } from './components/docShared';
import { buildFrameworkSnippet, type FrameworkTab } from './lib/snippets';

const FIGMA_BUTTONS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=159-358';
const GITHUB_URL = 'https://github.com/rhaegal79/vi-design-system';

const STYLES: { value: ButtonStyle; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
  { value: 'destructive', label: 'Destructive' }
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

// Staggered 3-layer motion presets: backdrop (0ms) -> container (+40ms) -> content (+80ms)
const PAGE_BACKDROP_VARIANTS = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER_VARIANTS = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT_VARIANTS = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP_VARIANTS = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER_VARIANTS = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT_VARIANTS = createViLayerVariants('content', { y: 5, scale: 0.95 });

const TOAST_BACKDROP_VARIANTS = createViLayerVariants('backdrop', { scale: 0.95 });
const TOAST_CONTAINER_VARIANTS = createViLayerVariants('container', { y: 12, scale: 0.96 });
const TOAST_CONTENT_VARIANTS = createViLayerVariants('content', { y: 4 });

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
  const parseHash = (): DocPage => {
    if (window.location.hash === '#button-groups') return 'button-groups';
    if (window.location.hash === '#inputs') return 'inputs';
    if (window.location.hash === '#checkboxes') return 'checkboxes';
    if (window.location.hash === '#toggles') return 'toggles';
    if (window.location.hash === '#dropdowns') return 'dropdowns';
    if (window.location.hash === '#breadcrumbs') return 'breadcrumbs';
    if (window.location.hash === '#progress-sliders') return 'progress-sliders';
    if (window.location.hash === '#tags-chips') return 'tags-chips';
    if (window.location.hash === '#tooltips') return 'tooltips';
    if (window.location.hash === '#avatars') return 'avatars';
    if (window.location.hash === '#scroll-fields') return 'scroll-fields';
    if (window.location.hash === '#snackbars-toasts') return 'snackbars-toasts';
    return 'buttons';
  };
  const [docPage, setDocPage] = useState<DocPage>(parseHash);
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
  const copyTimer = useRef<number | null>(null);

  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(() => {
    const onHash = () => {
      setDocPage(parseHash());
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handlePageChange = (next: DocPage) => {
    if (next === docPage) return;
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
  };

  const onSizeHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y) * 0.5;
    const step = Math.round(delta / 24);
    const nextIdx = Math.max(0, Math.min(SIZES.length - 1, dragOrigin.current.startIdx + step));
    const nextSize = SIZES[nextIdx];
    if (nextSize !== size) setSize(nextSize);
  };

  const onSizeHandleUp = () => {
    dragOrigin.current = null;
  };

  // Direct-manipulation handle: drag diagonally inward/outward to step corner radius smoothly
  const onRadiusHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const startIdx = RADIUS_PRESETS.findIndex((r) => r.value === radius);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: startIdx < 0 ? 1 : startIdx };
  };

  const onRadiusHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y);
    const step = Math.round(delta / 22);
    const nextIdx = Math.max(0, Math.min(RADIUS_PRESETS.length - 1, dragOrigin.current.startIdx + step));
    const nextR = RADIUS_PRESETS[nextIdx];
    if (nextR.value !== radius) setRadius(nextR.value);
  };

  const onRadiusHandleUp = () => {
    dragOrigin.current = null;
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
    <MotionConfig reducedMotion="user" transition={VI_ENTER}>
      {/* 1. Header */}
      <ComponentHeader
        page={docPage}
        onPageChange={handlePageChange}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {/* 2. Body (Asymmetric 220ms enter / 140ms exit + 40ms Backdrop -> Container -> Content stagger) */}
      <AnimatePresence mode="wait">
        {docPage === 'button-groups' ? (
          <ButtonGroupsBody key="button-groups" onNotify={notify} />
        ) : docPage === 'inputs' ? (
          <InputsBody key="inputs" onNotify={notify} />
        ) : docPage === 'checkboxes' ? (
          <SelectionBody key="checkboxes" onNotify={notify} />
        ) : docPage === 'toggles' ? (
          <TogglesBody key="toggles" onNotify={notify} />
        ) : docPage === 'dropdowns' ? (
          <DropdownsBody key="dropdowns" onNotify={notify} />
        ) : docPage === 'breadcrumbs' ? (
          <BreadcrumbsBody key="breadcrumbs" onNotify={notify} />
        ) : docPage === 'progress-sliders' ? (
          <ProgressSlidersBody key="progress-sliders" onNotify={notify} />
        ) : docPage === 'tags-chips' ? (
          <TagsChipsBody key="tags-chips" onNotify={notify} />
        ) : docPage === 'tooltips' ? (
          <TooltipsBody key="tooltips" onNotify={notify} />
        ) : docPage === 'avatars' ? (
          <AvatarsBody key="avatars" onNotify={notify} />
        ) : docPage === 'scroll-fields' ? (
          <ScrollFieldsBody key="scroll-fields" onNotify={notify} />
        ) : docPage === 'snackbars-toasts' ? (
          <SnackbarsToastsBody key="snackbars-toasts" onNotify={notify} />
        ) : (
          <motion.main
            key="buttons"
            className="shell"
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Layer 1 (0ms): Header Shell */}
            <motion.section className="comp-header" variants={PAGE_BACKDROP_VARIANTS}>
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
            </motion.section>

            {/* 2-Column Bento Studio: Layer 2 (+40ms) Containers -> Layer 3 (+80ms) Content */}
            <section className="studio-bento" aria-label="Interactive button workbench">
              {/* Left Column Container (+40ms) */}
              <motion.div className="sandbox-col" variants={PAGE_CONTAINER_VARIANTS}>
                <div
                  className="sandbox-stage"
                  style={{ '--vi-radius-default': `${radius === 9999 ? 26 : radius}px` } as CSSProperties}
                >
                  <motion.div className="manip-frame" variants={PAGE_CONTENT_VARIANTS}>
                    {/* Layer 1 (0ms): Dashed Manipulation Backdrop Ring */}
                    <AnimatePresence>
                      {showHandles && (
                        <motion.span
                          key="manip-ring"
                          aria-hidden="true"
                          className="manip-backdrop-ring"
                          variants={HANDLE_BACKDROP_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        />
                      )}
                    </AnimatePresence>

                    {/* Layer 2 (+40ms): Top-Left Radius Drag Handle */}
                    <AnimatePresence>
                      {showHandles && (
                        <motion.button
                          key="manip-radius"
                          type="button"
                          className="manip-radius-dot"
                          title="Drag diagonally to adjust corner radius"
                          aria-label="Drag to adjust corner radius"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          onPointerDown={onRadiusHandleDown}
                          onPointerMove={onRadiusHandleMove}
                          onPointerUp={onRadiusHandleUp}
                          onPointerCancel={onRadiusHandleUp}
                        >
                          <RadiusHandleIcon />
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Layer 2 (+40ms): Left Icon Slot Toggle */}
                    <AnimatePresence>
                      {showHandles && !iconOnly && (
                        <motion.button
                          key="manip-left-slot"
                          type="button"
                          className={`manip-slot-btn manip-slot-left${leadingIcon ? ' active' : ''}`}
                          onClick={() => setLeadingIcon((v) => !v)}
                          title="Toggle leading icon"
                          aria-label="Toggle leading icon"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            {leadingIcon ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
                          </svg>
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Live Button (220ms snappy ease-out layout morph) */}
                    <motion.div
                      layout
                      transition={VI_ENTER}
                      style={{ display: 'inline-flex', position: 'relative', zIndex: 1 }}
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

                    {/* Layer 2 (+40ms): Right Icon Slot Toggle */}
                    <AnimatePresence>
                      {showHandles && !iconOnly && (
                        <motion.button
                          key="manip-right-slot"
                          type="button"
                          className={`manip-slot-btn manip-slot-right${trailingIcon ? ' active' : ''}`}
                          onClick={() => setTrailingIcon((v) => !v)}
                          title="Toggle trailing icon"
                          aria-label="Toggle trailing icon"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            {trailingIcon ? <path d="M5 12h14" /> : <path d="M12 5v14M5 12h14" />}
                          </svg>
                        </motion.button>
                      )}
                    </AnimatePresence>

                    {/* Layer 2 (+40ms): Right Edge Size Drag Handle */}
                    <AnimatePresence>
                      {showHandles && (
                        <motion.div
                          key="manip-size"
                          className="manip-size-bar-wrap"
                          variants={HANDLE_CONTAINER_VARIANTS}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                        >
                          <button
                            type="button"
                            className="manip-size-bar"
                            title="Drag horizontally to resize (sm, md, lg, xl)"
                            aria-label="Drag to resize button"
                            onPointerDown={onSizeHandleDown}
                            onPointerMove={onSizeHandleMove}
                            onPointerUp={onSizeHandleUp}
                            onPointerCancel={onSizeHandleUp}
                          >
                            <SizeHandleContent size={iconOnly && size === 'xl' ? 'lg' : size} />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Layer 3 (+80ms): Top Style Cycle Handle */}
                    <AnimatePresence>
                      {showHandles && (
                        <div className="manip-top-bar-wrap">
                          <motion.div
                            key="manip-top"
                            className="manip-top-bar"
                            variants={HANDLE_CONTENT_VARIANTS}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                          >
                            <HandleCyclePill
                              prefix="Style"
                              label={STYLES.find((s) => s.value === variant)?.label ?? variant}
                              onClick={() => setVariant(cycleValue(STYLES.map((s) => s.value), variant))}
                            />
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>

                    {/* Layer 3 (+80ms): Bottom Micro Action Strip Content (Matches Options 1:1) */}
                    <AnimatePresence>
                      {showHandles && (
                        <div className="manip-bottom-bar-wrap">
                          <motion.div
                            key="manip-bottom"
                            className="manip-bottom-bar"
                            variants={HANDLE_CONTENT_VARIANTS}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                          >
                            <HandleTogglePill
                              label="Icon only"
                              icon="icon"
                              active={iconOnly}
                              onClick={() => setIconOnly((v) => !v)}
                            />
                            {!iconOnly && (
                              <HandleTogglePill
                                label="Swap"
                                icon="axis"
                                onClick={swapIconSide}
                                title="Swap leading and trailing icon"
                              />
                            )}
                            <HandleTogglePill
                              label="Loading"
                              icon="loader"
                              active={loading}
                              onClick={() => setLoading((v) => !v)}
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

                <motion.div className="controls-box" variants={PAGE_CONTENT_VARIANTS}>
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
                </motion.div>
              </motion.div>

              {/* Right Column Container (+40ms) -> Content (+80ms) */}
              <motion.div className="code-box" variants={PAGE_CONTAINER_VARIANTS}>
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

                <motion.div className="code-editor-shell" variants={PAGE_CONTENT_VARIANTS}>
                  <CodeScrollView code={code} />

                  <div className="code-editor-foot">
                    <motion.button
                      type="button"
                      className={`copy-anim-btn${copied ? ' is-copied' : ''}`}
                      onClick={copyCode}
                      whileTap={{ scale: 0.96, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
                      transition={{ duration: VI_DURATION_EXIT, ease: VI_EASE }}
                    >
                      {/* Layer 1 (0ms): Radial Emerald Fill Backdrop Sweep */}
                      <span className="copy-green-fill" aria-hidden="true" />

                      {/* Invisible Sizer Locks Exact Width (Zero Size Jump) */}
                      <span className="copy-sizer" aria-hidden="true">
                        <span className="copy-icon-box" />
                        <span>Copy {FRAMEWORKS.find((f) => f.value === fwTab)?.label}</span>
                      </span>

                      {/* Layer 3 (+80ms on copied entrance, 140ms on exit): Content Morph */}
                      <AnimatePresence initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            className="copy-anim-layer"
                            initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: 'blur(0px)',
                              transition: {
                                duration: VI_DURATION_ENTER,
                                delay: VI_STAGGER.content,
                                ease: VI_EASE
                              }
                            }}
                            exit={{
                              opacity: 0,
                              y: -6,
                              filter: 'blur(2px)',
                              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                            }}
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
                              initial={{ scale: 0.7, rotate: -16 }}
                              animate={{
                                scale: 1,
                                rotate: 0,
                                transition: {
                                  duration: VI_DURATION_ENTER,
                                  delay: VI_STAGGER.content,
                                  ease: VI_EASE
                                }
                              }}
                              exit={{
                                scale: 0.7,
                                rotate: 16,
                                transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                              }}
                            >
                              <motion.path
                                d="M5 13l4 4L19 7"
                                initial={{ pathLength: 0 }}
                                animate={{
                                  pathLength: 1,
                                  transition: {
                                    duration: VI_DURATION_ENTER,
                                    delay: VI_STAGGER.content,
                                    ease: VI_EASE
                                  }
                                }}
                              />
                            </motion.svg>
                            <span>Copied</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="idle"
                            className="copy-anim-layer"
                            initial={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              filter: 'blur(0px)',
                              transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
                            }}
                            exit={{
                              opacity: 0,
                              y: 6,
                              filter: 'blur(2px)',
                              transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
                            }}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <rect x="9" y="9" width="13" height="13" rx="2" />
                              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                            <span>Copy {FRAMEWORKS.find((f) => f.value === fwTab)?.label}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                </motion.div>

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
              </motion.div>
            </section>

            {/* Real UI Context Showcase */}
            <section>
              <motion.div className="section-head" variants={PAGE_BACKDROP_VARIANTS}>
                <h2>In Real Interfaces</h2>
              </motion.div>

              <div className="real-ui-grid">
                {/* 1. Desktop — Release Dialog Hierarchy */}
                <motion.div className="real-ui-card" variants={PAGE_CONTAINER_VARIANTS}>
                  <motion.div className="real-ui-surface" variants={PAGE_CONTENT_VARIANTS}>
                    <div className="real-ui-top">
                      <h3>Publish release v2.4</h3>
                      <p>Push branch main to production edge nodes.</p>
                    </div>
                    <div className="real-ui-actions">
                      <ViButton variant="ghost" size="md">Cancel</ViButton>
                      <ViButton variant="secondary" size="md">Save draft</ViButton>
                      <ViButton variant="primary" size="md">Publish</ViButton>
                    </div>
                  </motion.div>
                  <div className="real-ui-caption">
                    <span>Desktop hierarchy</span>
                    <span>Ghost, Secondary, Primary</span>
                  </div>
                </motion.div>

                {/* 2. Mobile — Floating Toolbar & Loading (44px Apple HIG lg Tap Targets) */}
                <motion.div className="real-ui-card" variants={PAGE_CONTAINER_VARIANTS}>
                  <motion.div className="real-ui-surface real-ui-canvas" variants={PAGE_CONTENT_VARIANTS}>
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
                      <ViButton variant="secondary" size="lg">Preview</ViButton>
                      <ViButton variant="primary" size="lg" loading>Syncing</ViButton>
                    </div>
                  </motion.div>
                  <div className="real-ui-caption">
                    <span>Mobile toolbar</span>
                    <span>44px Apple HIG, Secondary, Loading</span>
                  </div>
                </motion.div>
              </div>
            </section>
          </motion.main>
        )}
      </AnimatePresence>

      {/* 3. Footer */}
      <ComponentFooter
        figmaUrl={
          docPage === 'button-groups'
            ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=181-358'
            : docPage === 'inputs'
              ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=227-2'
              : docPage === 'checkboxes'
                ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=253-2'
                : docPage === 'toggles'
                  ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=260-1184'
                  : docPage === 'dropdowns'
                    ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=264-2'
                    : docPage === 'breadcrumbs'
                      ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=267-2'
                      : docPage === 'progress-sliders'
                        ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=281-2'
                        : docPage === 'tags-chips'
                          ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=287-2'
                          : docPage === 'tooltips'
                            ? 'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=293-436'
                            : docPage === 'avatars'
                              ? FIGMA_AVATARS_URL
                              : docPage === 'scroll-fields'
                                ? FIGMA_SCROLL_FIELDS_URL
                                : docPage === 'snackbars-toasts'
                                  ? FIGMA_SNACKBARS_TOASTS_URL
                                  : FIGMA_BUTTONS_URL
        }
        githubUrl={
          docPage === 'button-groups'
            ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/button-groups'
            : docPage === 'inputs'
              ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/inputs'
              : docPage === 'checkboxes'
                ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/selection'
                : docPage === 'toggles'
                  ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/toggles'
                  : docPage === 'dropdowns'
                    ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/dropdowns'
                    : docPage === 'breadcrumbs'
                      ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/breadcrumbs'
                      : docPage === 'progress-sliders'
                        ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/progress-sliders'
                        : docPage === 'tags-chips'
                          ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/tags-chips'
                          : docPage === 'tooltips'
                            ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/tooltips'
                            : docPage === 'avatars'
                              ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/avatars'
                              : docPage === 'scroll-fields'
                                ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/scroll-fields'
                                : docPage === 'snackbars-toasts'
                                  ? 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/snackbars-toasts'
                                  : GITHUB_URL
        }
      />

      {/* Staggered Toast Notification: Backdrop (0ms) -> Container (+40ms) -> Content (+80ms) */}
      <div className="toast-portal" aria-live="polite" aria-atomic="true">
        <AnimatePresence>
          {toast && (
            <motion.div key={toast} style={{ position: 'relative', display: 'inline-flex' }}>
              <motion.span
                aria-hidden="true"
                className="toast-backdrop"
                variants={TOAST_BACKDROP_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
              />
              <motion.div
                className="toast"
                role="status"
                variants={TOAST_CONTAINER_VARIANTS}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <motion.span
                  className="toast-content"
                  variants={TOAST_CONTENT_VARIANTS}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>{toast}</span>
                </motion.span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
