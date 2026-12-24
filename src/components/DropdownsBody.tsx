import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViDropdown,
  type DropdownItem,
  type DropdownMode,
  type DropdownSize,
  type DropdownTriggerStyle
} from '../../packages/dropdowns';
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
  StrokeIcon,
  cycleValue
} from './docShared';
import { buildDropdownSnippet } from '../lib/dropdownSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_DROPDOWNS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=264-2';
const GITHUB_DROPDOWNS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/dropdowns';

const DROPDOWN_MODES: { value: DropdownMode; label: string }[] = [
  { value: 'menu', label: 'Menu' },
  { value: 'select', label: 'Select' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' }
];

const TRIGGER_STYLES: { value: DropdownTriggerStyle; label: string }[] = [
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' }
];

const SIZES: DropdownSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const USER_PATH = 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z';
const SETTINGS_PATH = 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z';
const FOLDER_PATH = 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z';
const COPY_PATH = 'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1';
const SHARE_PATH = 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13';
const TRASH_PATH = 'M3 6h18M8 6V4h8v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6';
const PLUS_PATH = 'M12 5v14M5 12h14';

export function DropdownsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [mode, setMode] = useState<DropdownMode>('menu');
  const [triggerStyle, setTriggerStyle] = useState<DropdownTriggerStyle>('outline');
  const [size, setSize] = useState<DropdownSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showLeading, setShowLeading] = useState(true);
  const [showSubmenu, setShowSubmenu] = useState(true);
  const [searchable, setSearchable] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Interactive sandbox selections
  const [selectVal, setSelectVal] = useState('pro');
  const [radioVal, setRadioVal] = useState('updated');
  const [checkVals, setCheckVals] = useState<string[]>(['published', 'review']);

  // Real Interfaces states
  const [desktopSort, setDesktopSort] = useState('updated');
  const [mobileStatus, setMobileStatus] = useState<string[]>(['published', 'review']);
  const [mobileDensity, setMobileDensity] = useState('comfortable');

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isMenu = mode === 'menu';
  const supportsLeading = mode === 'menu' || mode === 'select';

  const sandboxItems: DropdownItem[] = useMemo(() => {
    if (mode === 'menu') {
      return [
        {
          id: 'profile',
          label: 'Profile',
          sectionLabel: 'Workspace',
          sectionSubtitle: 'arshamjaf79@gmail.com',
          icon: showLeading ? <StrokeIcon path={USER_PATH} size={15} /> : undefined
        },
        {
          id: 'settings',
          label: 'Settings',
          icon: showLeading ? <StrokeIcon path={SETTINGS_PATH} size={15} /> : undefined
        },
        {
          id: 'move',
          label: 'Move to',
          icon: showLeading ? <StrokeIcon path={FOLDER_PATH} size={15} /> : undefined,
          children: showSubmenu
            ? [
                { id: 'tokens', label: 'Design Tokens', icon: <StrokeIcon path={FOLDER_PATH} size={15} /> },
                { id: 'components', label: 'Components', icon: <StrokeIcon path={FOLDER_PATH} size={15} /> },
                { id: 'icons', label: 'Icons', icon: <StrokeIcon path={FOLDER_PATH} size={15} /> },
                { id: 'new-folder', label: 'New folder', dividerBefore: true, icon: <StrokeIcon path={PLUS_PATH} size={15} /> }
              ]
            : undefined
        },
        {
          id: 'duplicate',
          label: 'Duplicate',
          icon: showLeading ? <StrokeIcon path={COPY_PATH} size={15} /> : undefined
        },
        {
          id: 'delete',
          label: 'Delete workspace',
          destructive: true,
          dividerBefore: true,
          icon: showLeading ? <StrokeIcon path={TRASH_PATH} size={15} /> : undefined
        }
      ];
    }
    if (mode === 'radio') {
      return [
        { id: 'updated', label: 'Recently updated', sectionLabel: 'Sort by' },
        { id: 'alpha', label: 'Alphabetical' },
        { id: 'created', label: 'Date created' },
        { id: 'used', label: 'Most used' }
      ];
    }
    if (mode === 'checkbox') {
      return [
        { id: 'published', label: 'Published', sectionLabel: 'Filter status' },
        { id: 'review', label: 'In review' },
        { id: 'draft', label: 'Draft' },
        { id: 'archived', label: 'Archived' }
      ];
    }
    return [
      { id: 'starter', label: 'Starter', dot: showLeading ? 'neutral' : undefined },
      { id: 'pro', label: 'Pro workspace', dot: showLeading ? 'success' : undefined },
      { id: 'team', label: 'Team', dot: showLeading ? 'warning' : undefined },
      { id: 'enterprise', label: 'Enterprise', avatarInitials: showLeading ? 'VI' : undefined }
    ];
  }, [mode, showLeading, showSubmenu]);

  const desktopActionItems: DropdownItem[] = useMemo(
    () => [
      { id: 'share', label: 'Share', icon: <StrokeIcon path={SHARE_PATH} size={15} /> },
      {
        id: 'move',
        label: 'Move to',
        icon: <StrokeIcon path={FOLDER_PATH} size={15} />,
        children: [
          { id: 'tokens', label: 'Design Tokens', icon: <StrokeIcon path={FOLDER_PATH} size={15} /> },
          { id: 'components', label: 'Components', icon: <StrokeIcon path={FOLDER_PATH} size={15} /> },
          { id: 'icons', label: 'Icons', icon: <StrokeIcon path={FOLDER_PATH} size={15} /> },
          { id: 'new-folder', label: 'New folder', dividerBefore: true, icon: <StrokeIcon path={PLUS_PATH} size={15} /> }
        ]
      },
      { id: 'duplicate', label: 'Duplicate', icon: <StrokeIcon path={COPY_PATH} size={15} /> },
      { id: 'delete', label: 'Delete workspace', destructive: true, dividerBefore: true, icon: <StrokeIcon path={TRASH_PATH} size={15} /> }
    ],
    []
  );

  const code = useMemo(
    () =>
      buildDropdownSnippet(codeTab, {
        mode,
        triggerStyle,
        size,
        radius,
        showLeading,
        showSubmenu,
        searchable,
        disabled
      }),
    [codeTab, mode, triggerStyle, size, radius, showLeading, showSubmenu, searchable, disabled]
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
          <span className="comp-breadcrumb">Components / Dropdowns</span>
          <h1 className="comp-title">Dropdowns</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_DROPDOWNS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive dropdown workbench">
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

              <motion.div layout transition={VI_ENTER} style={{ position: 'relative', zIndex: 2 }}>
                <ViDropdown
                  key={mode}
                  mode={mode}
                  triggerStyle={triggerStyle}
                  size={size}
                  label={mode === 'menu' ? 'Actions' : mode === 'checkbox' ? 'Filter status' : undefined}
                  placeholder={mode === 'radio' ? 'Sort by' : mode === 'checkbox' ? 'Filter status' : 'Select plan'}
                  items={sandboxItems}
                  value={mode === 'radio' ? radioVal : selectVal}
                  values={checkVals}
                  onChange={(val) => {
                    if (mode === 'radio') setRadioVal(val);
                    else setSelectVal(val);
                  }}
                  onMultiChange={setCheckVals}
                  onSelect={(id) => {
                    if (mode === 'menu') onNotify(`Selected ${id}`);
                  }}
                  searchable={searchable}
                  disabled={disabled}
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
                        prefix="Type"
                        label={DROPDOWN_MODES.find((m) => m.value === mode)?.label ?? mode}
                        onClick={() => setMode(cycleValue(DROPDOWN_MODES.map((m) => m.value), mode))}
                      />
                      <HandleCyclePill
                        prefix="Style"
                        label={TRIGGER_STYLES.find((s) => s.value === triggerStyle)?.label ?? triggerStyle}
                        onClick={() => setTriggerStyle(cycleValue(TRIGGER_STYLES.map((s) => s.value), triggerStyle))}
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
                      aria-label="Drag to resize dropdown"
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
                        label="Leading"
                        icon="icon"
                        disabled={!supportsLeading}
                        active={supportsLeading && showLeading}
                        onClick={() => setShowLeading((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Submenu"
                        icon="split"
                        disabled={!isMenu}
                        active={isMenu && showSubmenu}
                        onClick={() => setShowSubmenu((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Search"
                        icon="search"
                        active={searchable}
                        onClick={() => setSearchable((v) => !v)}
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
              <span className="ctrl-label">Type</span>
              <SegmentedControl
                id="dd-mode"
                ariaLabel="Dropdown type"
                fill
                className="style-tabs"
                options={DROPDOWN_MODES}
                value={mode}
                onChange={setMode}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="dd-style"
                ariaLabel="Trigger style"
                fill
                className="style-tabs"
                options={TRIGGER_STYLES}
                value={triggerStyle}
                onChange={setTriggerStyle}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="dd-size"
                ariaLabel="Dropdown size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="dd-radius"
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
                  disabled={!supportsLeading}
                  className={`toggle-chip${supportsLeading && showLeading ? ' active' : ''}`}
                  onClick={() => setShowLeading((v) => !v)}
                >
                  Leading
                </button>
                <button
                  type="button"
                  disabled={!isMenu}
                  className={`toggle-chip${isMenu && showSubmenu ? ' active' : ''}`}
                  onClick={() => setShowSubmenu((v) => !v)}
                >
                  Submenu
                </button>
                <button
                  type="button"
                  className={`toggle-chip${searchable ? ' active' : ''}`}
                  onClick={() => setSearchable((v) => !v)}
                >
                  Search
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
            id="dd-code-tabs"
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
          <GitHubButton href={GITHUB_DROPDOWNS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Workspace Menu + Mobile Filter Bar) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER} style={{ position: 'relative', zIndex: 12 }}>
            <motion.div className="real-ui-surface real-ui-form real-ui-surface--dropdown" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                <span className="vi-dd-avatar" style={{ width: 34, height: 34, fontSize: 12, margin: 0 }}>AJ</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-strong)' }}>Arsham</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>arshamjaf79@gmail.com</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <ViDropdown
                  mode="menu"
                  triggerStyle="outline"
                  size="md"
                  label="Actions"
                  items={desktopActionItems}
                  onSelect={(id) => onNotify(`Action: ${id}`)}
                />
                <ViDropdown
                  mode="radio"
                  triggerStyle="outline"
                  size="md"
                  placeholder="Sort by"
                  value={desktopSort}
                  onChange={setDesktopSort}
                  items={[
                    { id: 'updated', label: 'Recently updated', sectionLabel: 'Sort by' },
                    { id: 'alpha', label: 'Alphabetical' },
                    { id: 'created', label: 'Date created' }
                  ]}
                />
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop workspace menu</span>
              <span>Outline md, submenu and radio sort</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER} style={{ position: 'relative', zIndex: 10 }}>
            <motion.div className="real-ui-surface real-ui-form real-ui-surface--dropdown" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                <ViDropdown
                  mode="checkbox"
                  triggerStyle="filled"
                  size="lg"
                  label="Filter status"
                  searchable
                  values={mobileStatus}
                  onMultiChange={setMobileStatus}
                  items={[
                    { id: 'published', label: 'Published', sectionLabel: 'Status' },
                    { id: 'review', label: 'In review' },
                    { id: 'draft', label: 'Draft' },
                    { id: 'archived', label: 'Archived' }
                  ]}
                />
                <ViDropdown
                  mode="radio"
                  triggerStyle="filled"
                  size="lg"
                  placeholder="Density"
                  value={mobileDensity}
                  onChange={setMobileDensity}
                  items={[
                    { id: 'compact', label: 'Compact', sectionLabel: 'Row density' },
                    { id: 'comfortable', label: 'Comfortable' },
                    { id: 'spacious', label: 'Spacious' }
                  ]}
                />
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile filter controls</span>
              <span>Filled lg, checkbox search and radio</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
