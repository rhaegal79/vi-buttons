import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViBreadcrumbs,
  type BreadcrumbItem,
  type BreadcrumbSeparator,
  type BreadcrumbSize,
  type BreadcrumbVariant
} from '../../packages/breadcrumbs';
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
import { buildBreadcrumbsSnippet } from '../lib/breadcrumbsSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_BREADCRUMBS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=267-2';
const GITHUB_BREADCRUMBS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/breadcrumbs';

const BC_VARIANTS: { value: BreadcrumbVariant; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'subtle', label: 'Subtle' },
  { value: 'contained', label: 'Contained' }
];

const BC_SEPS: { value: BreadcrumbSeparator; label: string }[] = [
  { value: 'chevron', label: 'Chevron' },
  { value: 'slash', label: 'Slash' }
];

const SIZES: BreadcrumbSize[] = ['sm', 'md', 'lg'];

const SANDBOX_ITEMS: BreadcrumbItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'components', label: 'Components' },
  { id: 'breadcrumbs', label: 'Breadcrumbs' }
];

const SANDBOX_COLLAPSED_ITEMS: BreadcrumbItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'system', label: 'Design System' },
  { id: 'components', label: 'Components' },
  { id: 'breadcrumbs', label: 'Breadcrumbs' }
];

const FULL_REPO_PATH: BreadcrumbItem[] = [
  { id: 'owner', label: 'arshamjaf79@gmail.com' },
  { id: 'repo', label: 'vi-design-system' },
  { id: 'pkg', label: 'packages' },
  { id: 'dir', label: 'breadcrumbs' },
  { id: 'file', label: 'ViBreadcrumbs.tsx' }
];

const MOBILE_SETTINGS_PATH: BreadcrumbItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'account', label: 'Account' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'permissions', label: 'Permissions' },
  { id: 'security', label: 'Security' }
];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

export function BreadcrumbsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [variant, setVariant] = useState<BreadcrumbVariant>('subtle');
  const [separator, setSeparator] = useState<BreadcrumbSeparator>('chevron');
  const [size, setSize] = useState<BreadcrumbSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showHomeIcon, setShowHomeIcon] = useState(true);
  const [homeIconOnly, setHomeIconOnly] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Real Interfaces interactive trim depth & draggable sandbox active crumb
  const [activeSandboxId, setActiveSandboxId] = useState('breadcrumbs');
  const [repoDepth, setRepoDepth] = useState(FULL_REPO_PATH.length);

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
      buildBreadcrumbsSnippet(codeTab, {
        variant,
        separator,
        size,
        radius,
        showHomeIcon,
        homeIconOnly,
        collapsed
      }),
    [codeTab, variant, separator, size, radius, showHomeIcon, homeIconOnly, collapsed]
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
  const activeRepoItems = FULL_REPO_PATH.slice(0, repoDepth);

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Breadcrumbs</span>
          <h1 className="comp-title">Breadcrumbs</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_BREADCRUMBS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive breadcrumbs workbench">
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
            <motion.div className="manip-frame manip-frame--fluid" variants={PAGE_CONTENT}>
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

              <motion.div layout transition={VI_ENTER} style={{ position: 'relative', zIndex: 2 }}>
                <ViBreadcrumbs
                  items={collapsed ? SANDBOX_COLLAPSED_ITEMS : SANDBOX_ITEMS}
                  variant={variant}
                  separator={separator}
                  size={size}
                  showHomeIcon={showHomeIcon}
                  homeIconOnly={homeIconOnly}
                  maxItems={collapsed ? 2 : undefined}
                  activeId={activeSandboxId}
                  onNavigate={(item) => {
                    setActiveSandboxId(item.id);
                    onNotify(`Navigated to ${item.label}`);
                  }}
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
                        label={BC_VARIANTS.find((v) => v.value === variant)?.label ?? variant}
                        onClick={() => setVariant(cycleValue(BC_VARIANTS.map((v) => v.value), variant))}
                      />
                      <HandleCyclePill
                        prefix="Sep"
                        label={separator === 'slash' ? '/ Slash' : '› Chevron'}
                        onClick={() => setSeparator(cycleValue(BC_SEPS.map((s) => s.value), separator))}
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
                      aria-label="Drag to resize breadcrumbs"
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
                        label="Home"
                        icon="home"
                        disabled={homeIconOnly}
                        active={showHomeIcon || homeIconOnly}
                        onClick={() => setShowHomeIcon((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Icon root"
                        icon="icon"
                        active={homeIconOnly}
                        onClick={() => setHomeIconOnly((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Collapse"
                        icon="collapse"
                        active={collapsed}
                        onClick={() => setCollapsed((v) => !v)}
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
                id="bc-style"
                ariaLabel="Breadcrumb style"
                fill
                className="style-tabs"
                options={BC_VARIANTS}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Separator</span>
              <SegmentedControl
                id="bc-sep"
                ariaLabel="Separator type"
                fill
                className="style-tabs"
                options={BC_SEPS}
                value={separator}
                onChange={setSeparator}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="bc-size"
                ariaLabel="Breadcrumb size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="bc-radius"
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
                  disabled={homeIconOnly}
                  className={`toggle-chip${(showHomeIcon || homeIconOnly) ? ' active' : ''}`}
                  onClick={() => setShowHomeIcon((v) => !v)}
                >
                  Home Icon
                </button>
                <button
                  type="button"
                  className={`toggle-chip${homeIconOnly ? ' active' : ''}`}
                  onClick={() => setHomeIconOnly((v) => !v)}
                >
                  Icon Root
                </button>
                <button
                  type="button"
                  className={`toggle-chip${collapsed ? ' active' : ''}`}
                  onClick={() => setCollapsed((v) => !v)}
                >
                  Collapse
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="bc-code-tabs"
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
          <GitHubButton href={GITHUB_BREADCRUMBS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Repository Path + Mobile Settings Header) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER} style={{ position: 'relative', zIndex: 12 }}>
            <motion.div className="real-ui-surface real-ui-form real-ui-surface--dropdown" variants={PAGE_CONTENT}>
              <ViBreadcrumbs
                variant="contained"
                separator="slash"
                size="md"
                showHomeIcon={false}
                maxItems={3}
                items={activeRepoItems}
                onNavigate={(item, idx) => {
                  setRepoDepth(idx + 1);
                  onNotify(`Opened ${item.label}`);
                }}
              />
              {repoDepth < FULL_REPO_PATH.length && (
                <div>
                  <button
                    type="button"
                    className="handles-pill-btn"
                    onClick={() => setRepoDepth(FULL_REPO_PATH.length)}
                  >
                    Reset path
                  </button>
                </div>
              )}
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop repository path</span>
              <span>Contained md, interactive slash trail</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER} style={{ position: 'relative', zIndex: 10 }}>
            <motion.div className="real-ui-surface real-ui-form real-ui-surface--dropdown" variants={PAGE_CONTENT}>
              <ViBreadcrumbs
                variant="subtle"
                separator="chevron"
                size="lg"
                showHomeIcon
                homeIconOnly
                maxItems={2}
                items={MOBILE_SETTINGS_PATH}
                onNavigate={(item) => onNotify(`Opened ${item.label}`)}
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile settings header</span>
              <span>Subtle lg, collapsed overflow menu</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
