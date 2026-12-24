import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ButtonGroup,
  ToggleButtonGroup,
  MultiSelectButtonGroup,
  PaginationGroup,
  VI_DURATION_ENTER,
  VI_DURATION_EXIT,
  VI_EASE,
  VI_ENTER,
  VI_STAGGER,
  createViLayerVariants,
  type ButtonGroupOrientation,
  type ButtonGroupSize,
  type ButtonGroupVariant
} from '../../packages/button-groups';
import { SegmentedControl } from './SegmentedControl';
import {
  HandleCyclePill,
  HandleStepperPill,
  HandleTogglePill,
  RadiusHandleIcon,
  SizeHandleContent,
  cycleValue
} from './docShared';
import { buildGroupSnippet, type GroupType } from '../lib/groupSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_GROUPS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=181-358';
const GITHUB_GROUPS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/button-groups';

const GROUP_TYPES: { value: GroupType; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'toggle', label: 'Toggle' },
  { value: 'multi', label: 'Multi-Select' },
  { value: 'pagination', label: 'Pagination' }
];

const SIZES: ButtonGroupSize[] = ['sm', 'md', 'lg', 'xl'];

const VARIANTS: { value: ButtonGroupVariant; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'floating', label: 'Floating' }
];

const RADIUS_PRESETS = [
  { label: 'Sharp (0px)', value: 0 },
  { label: 'Default (8px)', value: 8 },
  { label: 'Soft (12px)', value: 12 },
  { label: 'Pill (Full)', value: 9999 }
];

const CODE_TABS: { value: FrameworkTab; label: string }[] = [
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

const Icon = ({ path, size = 15 }: { path: string; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={path} />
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
        <path d="M4 16v-3a9 9 0 0 1 9-9h3" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="14" height="8" rx="4" />
    </svg>
  );
};

export interface ButtonGroupsBodyProps {
  onNotify: (msg: string) => void;
}

export function ButtonGroupsBody({ onNotify }: ButtonGroupsBodyProps) {
  const [groupType, setGroupType] = useState<GroupType>('standard');
  const [size, setSize] = useState<ButtonGroupSize>('md');
  const [variant, setVariant] = useState<ButtonGroupVariant>('primary');
  const [orientation, setOrientation] = useState<ButtonGroupOrientation>('horizontal');
  const [showIcons, setShowIcons] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [radius, setRadius] = useState<number>(8);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Interactive sandbox states
  const [toggleValue, setToggleValue] = useState<'list' | 'grid' | 'board'>('list');
  const [multiValues, setMultiValues] = useState<string[]>(['bold', 'italic']);
  const [page, setPage] = useState(2);
  const [totalPages, setTotalPages] = useState(12);

  // Real-interface showcase interactive states
  const [alignVal, setAlignVal] = useState<'left' | 'center' | 'right'>('left');
  const [formatVals, setFormatVals] = useState<string[]>(['bold']);
  const [demoPage, setDemoPage] = useState(3);

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  const code = useMemo(
    () =>
      buildGroupSnippet(codeTab, {
        groupType,
        size,
        variant,
        orientation,
        showIcons,
        disabled,
        radius,
        page,
        totalPages,
        toggleValue,
        multiValues
      }),
    [codeTab, groupType, size, variant, orientation, showIcons, disabled, radius, page, totalPages, toggleValue, multiValues]
  );

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    onNotify(`Copied ${CODE_TABS.find((t) => t.value === codeTab)?.label} code`);
  };

  // Drag handles for Size & Radius
  const onSizeHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: SIZES.indexOf(size) };
  };
  const onSizeHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const step = Math.round((e.clientX - dragOrigin.current.x) / 28);
    const nextIdx = Math.max(0, Math.min(SIZES.length - 1, dragOrigin.current.startIdx + step));
    if (SIZES[nextIdx] !== size) setSize(SIZES[nextIdx]);
  };
  const onDragEnd = () => {
    dragOrigin.current = null;
  };

  const onRadiusHandleDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const idx = RADIUS_PRESETS.findIndex((r) => r.value === radius);
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: idx < 0 ? 1 : idx };
  };
  const onRadiusHandleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const delta = (e.clientX - dragOrigin.current.x) + (e.clientY - dragOrigin.current.y);
    const step = Math.round(delta / 22);
    const nextIdx = Math.max(0, Math.min(RADIUS_PRESETS.length - 1, dragOrigin.current.startIdx + step));
    if (RADIUS_PRESETS[nextIdx].value !== radius) setRadius(RADIUS_PRESETS[nextIdx].value);
  };

  const icSize = size === 'sm' ? 14 : size === 'md' ? 15 : size === 'lg' ? 17 : 18;
  const visualRadius = radius === 9999 ? 24 : radius;

  return (
    <motion.main
      className="shell"
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Layer 1 (0ms): Compact Component-First Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP_VARIANTS}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Button Groups</span>
          <h1 className="comp-title">Button Groups</h1>
        </div>
        <a
          href={FIGMA_GROUPS_URL}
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
      <section className="studio-bento" aria-label="Interactive button group workbench">
        {/* Left Column Container (+40ms) */}
        <motion.div className="sandbox-col" variants={PAGE_CONTAINER_VARIANTS}>
          <div
            className="sandbox-stage"
            style={
              {
                '--vi-radius-default': `${visualRadius}px`,
                '--radius-default': `${visualRadius}px`
              } as CSSProperties
            }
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
                    title="Drag diagonally to adjust outer radius"
                    aria-label="Drag to adjust outer radius"
                    variants={HANDLE_CONTAINER_VARIANTS}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onPointerDown={onRadiusHandleDown}
                    onPointerMove={onRadiusHandleMove}
                    onPointerUp={onDragEnd}
                    onPointerCancel={onDragEnd}
                  >
                    <RadiusHandleIcon />
                  </motion.button>
                )}
              </AnimatePresence>

              <motion.div
                layout
                transition={VI_ENTER}
                style={{ display: 'inline-flex', position: 'relative', zIndex: 1 }}
              >
                {groupType === 'standard' && (
                  <ButtonGroup
                    orientation={orientation}
                    size={size}
                    variant={variant}
                    items={[
                      {
                        id: 'edit',
                        label: 'Edit',
                        leadingIcon: showIcons ? <Icon size={icSize} path="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" /> : undefined,
                        disabled
                      },
                      {
                        id: 'duplicate',
                        label: 'Duplicate',
                        leadingIcon: showIcons ? <Icon size={icSize} path="M8 8h12v12H8zM4 16V4h12" /> : undefined,
                        disabled
                      },
                      {
                        id: 'delete',
                        label: 'Delete',
                        leadingIcon: showIcons ? <Icon size={icSize} path="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /> : undefined,
                        disabled
                      }
                    ]}
                  />
                )}

                {groupType === 'toggle' && (
                  <ToggleButtonGroup
                    size={size}
                    variant={variant}
                    value={toggleValue}
                    onChange={setToggleValue}
                    layoutId="sandbox-toggle-group"
                    options={[
                      {
                        value: 'list',
                        label: 'List',
                        icon: showIcons ? <Icon size={icSize} path="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /> : undefined,
                        disabled
                      },
                      {
                        value: 'grid',
                        label: 'Grid',
                        icon: showIcons ? <Icon size={icSize} path="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /> : undefined,
                        disabled
                      },
                      {
                        value: 'board',
                        label: 'Board',
                        icon: showIcons ? <Icon size={icSize} path="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v12h-4z" /> : undefined,
                        disabled
                      }
                    ]}
                  />
                )}

                {groupType === 'multi' && (
                  <MultiSelectButtonGroup
                    size={size}
                    variant={variant}
                    values={multiValues}
                    onChange={setMultiValues}
                    options={[
                      {
                        value: 'bold',
                        label: showIcons ? undefined : 'Bold',
                        ariaLabel: 'Bold',
                        icon: showIcons ? <Icon size={icSize} path="M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z" /> : undefined,
                        disabled
                      },
                      {
                        value: 'italic',
                        label: showIcons ? undefined : 'Italic',
                        ariaLabel: 'Italic',
                        icon: showIcons ? <Icon size={icSize} path="M19 4h-9M14 20H5M15 4 9 20" /> : undefined,
                        disabled
                      },
                      {
                        value: 'underline',
                        label: showIcons ? undefined : 'Underline',
                        ariaLabel: 'Underline',
                        icon: showIcons ? <Icon size={icSize} path="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" /> : undefined,
                        disabled
                      }
                    ]}
                  />
                )}

                {groupType === 'pagination' && (
                  <PaginationGroup
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    size={size}
                    variant={variant}
                    disabled={disabled}
                  />
                )}
              </motion.div>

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
                      aria-label="Drag to resize group"
                      onPointerDown={onSizeHandleDown}
                      onPointerMove={onSizeHandleMove}
                      onPointerUp={onDragEnd}
                      onPointerCancel={onDragEnd}
                    >
                      <SizeHandleContent size={size} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Layer 3 (+80ms): Top Type & Style Cycle Handles */}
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
                        prefix="Type"
                        label={GROUP_TYPES.find((t) => t.value === groupType)?.label ?? groupType}
                        onClick={() => setGroupType(cycleValue(GROUP_TYPES.map((t) => t.value), groupType))}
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
                      {groupType === 'standard' && (
                        <HandleTogglePill
                          label={orientation === 'vertical' ? 'Vertical' : 'Horizontal'}
                          icon="axis"
                          active={orientation === 'vertical'}
                          onClick={() => setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'))}
                          title="Switch between horizontal and vertical"
                        />
                      )}
                      {groupType === 'pagination' ? (
                        <HandleStepperPill
                          label="Pages"
                          value={totalPages}
                          min={5}
                          max={24}
                          onChange={(next) => {
                            setTotalPages(next);
                            if (page > next) setPage(next);
                          }}
                        />
                      ) : (
                        <HandleTogglePill
                          label="Icons"
                          icon="icon"
                          active={showIcons}
                          onClick={() => setShowIcons((v) => !v)}
                        />
                      )}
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

          {/* Layer 3 (+80ms): Interactive Controls */}
          <motion.div className="controls-box" variants={PAGE_CONTENT_VARIANTS}>
            <div className="ctrl-row">
              <span className="ctrl-label">Type</span>
              <SegmentedControl
                id="bg-type"
                ariaLabel="Button group type"
                fill
                options={GROUP_TYPES}
                value={groupType}
                onChange={setGroupType}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="bg-variant"
                ariaLabel="Button group style"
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
                id="bg-size"
                ariaLabel="Button group size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="bg-radius"
                ariaLabel="Outer group radius"
                fill
                options={RADIUS_PRESETS.map((r) => ({
                  value: String(r.value),
                  label: <RadiusGlyph value={r.value} />,
                  ariaLabel: r.label,
                  title: r.label
                }))}
                value={String(radius)}
                onChange={(v) => setRadius(Number(v))}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Options</span>
              <div className="group-options-grid">
                {groupType === 'standard' && (
                  <button
                    type="button"
                    className={`toggle-chip${orientation === 'vertical' ? ' active' : ''}`}
                    onClick={() => setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'))}
                  >
                    {orientation === 'vertical' ? 'Vertical' : 'Horizontal'}
                  </button>
                )}
                {groupType !== 'pagination' && (
                  <button
                    type="button"
                    className={`toggle-chip${showIcons ? ' active' : ''}`}
                    onClick={() => setShowIcons((v) => !v)}
                  >
                    Icons
                  </button>
                )}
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

        {/* Right Column Container (+40ms) -> Content (+80ms) */}
        <motion.div className="code-box" variants={PAGE_CONTAINER_VARIANTS}>
          <SegmentedControl
            id="group-code-tabs"
            role="tablist"
            ariaLabel="Code format"
            fill
            className="code-tabs fw-tabs"
            options={CODE_TABS}
            value={codeTab}
            onChange={setCodeTab}
          />

          <motion.div className="code-editor-shell" variants={PAGE_CONTENT_VARIANTS}>
            <pre className="code-pre">
              <code>{code}</code>
            </pre>

            <div className="code-editor-foot">
              <motion.button
                type="button"
                className={`copy-anim-btn${copied ? ' is-copied' : ''}`}
                onClick={copyCode}
                whileTap={{ scale: 0.96, transition: { duration: VI_DURATION_ENTER, ease: VI_EASE } }}
                transition={{ duration: VI_DURATION_EXIT, ease: VI_EASE }}
              >
                {/* Layer 1 (0ms): Radial Emerald Fill Backdrop */}
                <span className="copy-green-fill" aria-hidden="true" />
                <span className="copy-sizer" aria-hidden="true">
                  <span className="copy-icon-box" />
                  <span>Copy {CODE_TABS.find((t) => t.value === codeTab)?.label}</span>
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
                      <span>Copy {CODE_TABS.find((t) => t.value === codeTab)?.label}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </motion.div>

          <a
            href={GITHUB_GROUPS_URL}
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

      {/* In Real Interfaces (2 Matched Cards: Desktop Editor + Mobile Pagination) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP_VARIANTS}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER_VARIANTS}>
            <motion.div className="real-ui-surface real-ui-canvas" variants={PAGE_CONTENT_VARIANTS}>
              <div className="real-ui-editor-bar">
                <ToggleButtonGroup
                  size="sm"
                  value={alignVal}
                  onChange={setAlignVal}
                  layoutId="demo-align-toggle"
                  options={[
                    { value: 'left', ariaLabel: 'Align left', icon: <Icon size={14} path="M3 6h18M3 12h12M3 18h15" /> },
                    { value: 'center', ariaLabel: 'Align center', icon: <Icon size={14} path="M3 6h18M6 12h12M4 18h16" /> },
                    { value: 'right', ariaLabel: 'Align right', icon: <Icon size={14} path="M3 6h18M9 12h12M6 18h15" /> }
                  ]}
                />
                <MultiSelectButtonGroup
                  size="sm"
                  values={formatVals}
                  onChange={setFormatVals}
                  options={[
                    { value: 'bold', ariaLabel: 'Bold', icon: <Icon size={14} path="M6 4h8a4 4 0 0 1 0 8H6zM6 12h9a4 4 0 0 1 0 8H6z" /> },
                    { value: 'italic', ariaLabel: 'Italic', icon: <Icon size={14} path="M19 4h-9M14 20H5M15 4 9 20" /> },
                    { value: 'underline', ariaLabel: 'Underline', icon: <Icon size={14} path="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" /> }
                  ]}
                />
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop editor</span>
              <span>Toggle, Multi-Select</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER_VARIANTS}>
            <motion.div className="real-ui-surface real-ui-canvas" variants={PAGE_CONTENT_VARIANTS}>
              <PaginationGroup
                page={demoPage}
                totalPages={12}
                onPageChange={setDemoPage}
                size="lg"
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile pagination</span>
              <span>44px Apple HIG (lg)</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
