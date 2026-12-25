import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViChip,
  ViChipGroup,
  ViTag,
  type ChipGroupMode,
  type ChipVariant,
  type TagSize,
  type TagTone,
  type TagVariant
} from '../../packages/tags-chips';
import { ViButton } from '../../packages/react/ViButton';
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
import { buildTagChipSnippet, type TcComponentKind } from '../lib/tagChipSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_TAGS_CHIPS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=287-2';
const GITHUB_TC_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/tags-chips';

const COMPONENT_KINDS: { value: TcComponentKind; label: string }[] = [
  { value: 'tag', label: 'Tag' },
  { value: 'chip', label: 'Chip' }
];

const TAG_VARIANTS: { value: TagVariant; label: string }[] = [
  { value: 'soft', label: 'Soft' },
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const TAG_TONES: { value: TagTone; label: string }[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'danger', label: 'Danger' }
];

const CHIP_VARIANTS: { value: ChipVariant; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const CHIP_MODES: { value: ChipGroupMode; label: string }[] = [
  { value: 'multi', label: 'Multi' },
  { value: 'single', label: 'Single' }
];

const SIZES: TagSize[] = ['sm', 'md', 'lg'];

const TAG_PATH = 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82ZM7 7h.01';
const FILTER_PATH = 'M22 3H2l8 9.46V19l4 2v-8.54L22 3z';

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const INITIAL_FILTER_OPTIONS = [
  { id: 'components', label: 'Components', count: 14 },
  { id: 'tokens', label: 'Tokens', count: 8 },
  { id: 'figma', label: 'Figma', count: 9 },
  { id: 'a11y', label: 'A11y', count: 5 }
];

const PRIORITY_OPTIONS = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
  { id: 'urgent', label: 'Urgent' }
];

const INITIAL_RECIPIENTS = ['arshamjaf79@gmail.com', 'design@itsarsham.com'];

export function TagsChipsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [component, setComponent] = useState<TcComponentKind>('tag');

  // Tag state
  const [tagVariant, setTagVariant] = useState<TagVariant>('soft');
  const [tagTone, setTagTone] = useState<TagTone>('neutral');
  const [showDot, setShowDot] = useState(true);

  // Chip state
  const [chipVariant, setChipVariant] = useState<ChipVariant>('filled');
  const [chipMode, setChipMode] = useState<ChipGroupMode>('multi');
  const [chipSelected, setChipSelected] = useState(true);
  const [showCount, setShowCount] = useState(true);

  // Shared
  const [size, setSize] = useState<TagSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showIcon, setShowIcon] = useState(false);
  const [removable, setRemovable] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [sandboxDismissed, setSandboxDismissed] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Real Interfaces states
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['components', 'tokens']);
  const [priority, setPriority] = useState<string>('high');
  const [recipients, setRecipients] = useState<string[]>(INITIAL_RECIPIENTS);

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isTag = component === 'tag';
  const iconPx = size === 'sm' ? 12 : size === 'lg' ? 14 : 13;

  const code = useMemo(
    () =>
      buildTagChipSnippet(codeTab, {
        component,
        tagVariant,
        tagTone,
        tagSize: size,
        showDot,
        chipVariant,
        chipMode,
        chipSize: size,
        selected: chipSelected,
        showCount,
        showIcon,
        removable,
        disabled,
        radius
      }),
    [
      codeTab,
      component,
      tagVariant,
      tagTone,
      size,
      showDot,
      chipVariant,
      chipMode,
      chipSelected,
      showCount,
      showIcon,
      removable,
      disabled,
      radius
    ]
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
          <span className="comp-breadcrumb">Components / Tags & Chips</span>
          <h1 className="comp-title">Tags & Chips</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_TAGS_CHIPS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive tags and chips workbench">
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

              <div style={{ display: 'inline-flex', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                <AnimatePresence mode="wait">
                  {sandboxDismissed ? (
                    <ViButton
                      key="restore"
                      variant="secondary"
                      size="sm"
                      onClick={() => setSandboxDismissed(false)}
                    >
                      Restore {isTag ? 'tag' : 'chip'}
                    </ViButton>
                  ) : isTag ? (
                    <ViTag
                      key="live-tag"
                      variant={tagVariant}
                      size={size}
                      tone={tagTone}
                      dot={showDot}
                      leadingIcon={showIcon ? <StrokeIcon size={iconPx} path={TAG_PATH} /> : undefined}
                      removable={removable}
                      onRemove={() => {
                        setSandboxDismissed(true);
                        onNotify('Tag removed');
                      }}
                      disabled={disabled}
                    >
                      Design System
                    </ViTag>
                  ) : (
                    <ViChip
                      key="live-chip"
                      variant={chipVariant}
                      size={size}
                      selected={chipSelected}
                      onSelectedChange={setChipSelected}
                      leadingIcon={showIcon ? <StrokeIcon size={iconPx} path={FILTER_PATH} /> : undefined}
                      count={showCount ? 12 : undefined}
                      removable={removable}
                      onRemove={() => {
                        setSandboxDismissed(true);
                        onNotify('Chip removed');
                      }}
                      disabled={disabled}
                    >
                      Components
                    </ViChip>
                  )}
                </AnimatePresence>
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
                      aria-label="Drag to resize"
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
                        prefix="Type"
                        label={isTag ? 'Tag' : 'Chip'}
                        onClick={() => {
                          setSandboxDismissed(false);
                          setComponent(cycleValue(COMPONENT_KINDS.map((k) => k.value), component));
                        }}
                      />
                      {isTag ? (
                        <>
                          <HandleCyclePill
                            prefix="Style"
                            label={TAG_VARIANTS.find((v) => v.value === tagVariant)?.label ?? tagVariant}
                            onClick={() => setTagVariant(cycleValue(TAG_VARIANTS.map((v) => v.value), tagVariant))}
                          />
                          <HandleCyclePill
                            prefix="Tone"
                            label={TAG_TONES.find((t) => t.value === tagTone)?.label ?? tagTone}
                            onClick={() => setTagTone(cycleValue(TAG_TONES.map((t) => t.value), tagTone))}
                          />
                        </>
                      ) : (
                        <>
                          <HandleCyclePill
                            prefix="Style"
                            label={CHIP_VARIANTS.find((v) => v.value === chipVariant)?.label ?? chipVariant}
                            onClick={() => setChipVariant(cycleValue(CHIP_VARIANTS.map((v) => v.value), chipVariant))}
                          />
                          <HandleCyclePill
                            prefix="Mode"
                            label={CHIP_MODES.find((m) => m.value === chipMode)?.label ?? chipMode}
                            onClick={() => setChipMode(cycleValue(CHIP_MODES.map((m) => m.value), chipMode))}
                          />
                        </>
                      )}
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
                        label="Icon"
                        icon="icon"
                        active={showIcon}
                        onClick={() => setShowIcon((v) => !v)}
                      />
                      {isTag ? (
                        <HandleTogglePill
                          label="Dot"
                          dot
                          active={showDot}
                          onClick={() => setShowDot((v) => !v)}
                        />
                      ) : (
                        <HandleTogglePill
                          label="Count"
                          icon="tag"
                          active={showCount}
                          onClick={() => setShowCount((v) => !v)}
                        />
                      )}
                      <HandleTogglePill
                        label="Remove"
                        icon="mixed"
                        active={removable}
                        onClick={() => {
                          setSandboxDismissed(false);
                          setRemovable((v) => !v);
                        }}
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
                id="tc-component"
                ariaLabel="Component type"
                fill
                className="style-tabs"
                options={COMPONENT_KINDS}
                value={component}
                onChange={(next) => {
                  setSandboxDismissed(false);
                  setComponent(next);
                }}
              />
            </div>

            {isTag ? (
              <>
                <div className="ctrl-row">
                  <span className="ctrl-label">Style</span>
                  <SegmentedControl
                    id="tc-tag-style"
                    ariaLabel="Tag style"
                    fill
                    className="style-tabs"
                    options={TAG_VARIANTS}
                    value={tagVariant}
                    onChange={setTagVariant}
                  />
                </div>
                <div className="ctrl-row">
                  <span className="ctrl-label">Tone</span>
                  <SegmentedControl
                    id="tc-tag-tone"
                    ariaLabel="Tag tone"
                    fill
                    className="style-tabs"
                    options={TAG_TONES}
                    value={tagTone}
                    onChange={setTagTone}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="ctrl-row">
                  <span className="ctrl-label">Style</span>
                  <SegmentedControl
                    id="tc-chip-style"
                    ariaLabel="Chip style"
                    fill
                    className="style-tabs"
                    options={CHIP_VARIANTS}
                    value={chipVariant}
                    onChange={setChipVariant}
                  />
                </div>
                <div className="ctrl-row">
                  <span className="ctrl-label">Mode</span>
                  <SegmentedControl
                    id="tc-chip-mode"
                    ariaLabel="Chip selection mode"
                    fill
                    className="style-tabs"
                    options={CHIP_MODES}
                    value={chipMode}
                    onChange={setChipMode}
                  />
                </div>
              </>
            )}

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="tc-size"
                ariaLabel="Size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="tc-radius"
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
                  className={`toggle-chip${showIcon ? ' active' : ''}`}
                  onClick={() => setShowIcon((v) => !v)}
                >
                  Icon
                </button>
                {isTag ? (
                  <button
                    type="button"
                    className={`toggle-chip${showDot ? ' active' : ''}`}
                    onClick={() => setShowDot((v) => !v)}
                  >
                    Dot
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`toggle-chip${showCount ? ' active' : ''}`}
                    onClick={() => setShowCount((v) => !v)}
                  >
                    Count
                  </button>
                )}
                <button
                  type="button"
                  className={`toggle-chip${removable ? ' active' : ''}`}
                  onClick={() => {
                    setSandboxDismissed(false);
                    setRemovable((v) => !v);
                  }}
                >
                  Remove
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
            id="tc-code-tabs"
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
          <GitHubButton href={GITHUB_TC_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Filter Bar + Mobile Recipients & Priority) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViChipGroup
                mode="multi"
                variant="filled"
                size="md"
                options={INITIAL_FILTER_OPTIONS}
                value={selectedFilters}
                onChange={(next) => setSelectedFilters(Array.isArray(next) ? next : [])}
                aria-label="Issue filters"
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, minHeight: 28 }}>
                <AnimatePresence>
                  {selectedFilters.length > 0 ? (
                    selectedFilters.map((id) => {
                      const opt = INITIAL_FILTER_OPTIONS.find((o) => o.id === id);
                      if (!opt) return null;
                      return (
                        <ViTag
                          key={id}
                          variant="soft"
                          size="sm"
                          tone="neutral"
                          dot
                          removable
                          onRemove={() => setSelectedFilters((curr) => curr.filter((x) => x !== id))}
                        >
                          {opt.label}
                        </ViTag>
                      );
                    })
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No active filters selected.</span>
                  )}
                </AnimatePresence>
                {selectedFilters.length > 0 && (
                  <button
                    type="button"
                    className="handles-pill-btn"
                    onClick={() => setSelectedFilters([])}
                  >
                    Clear all
                  </button>
                )}
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop filter toolbar</span>
              <span>Multi-select chips, removable tags</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <AnimatePresence>
                  {recipients.map((email) => (
                    <ViTag
                      key={email}
                      variant="outline"
                      size="md"
                      tone="neutral"
                      removable
                      onRemove={() => setRecipients((curr) => curr.filter((e) => e !== email))}
                    >
                      {email}
                    </ViTag>
                  ))}
                </AnimatePresence>
                {recipients.length < INITIAL_RECIPIENTS.length && (
                  <button
                    type="button"
                    className="handles-pill-btn"
                    onClick={() => setRecipients(INITIAL_RECIPIENTS)}
                  >
                    Reset
                  </button>
                )}
              </div>
              <ViChipGroup
                mode="single"
                variant="outline"
                size="lg"
                showCheck={false}
                options={PRIORITY_OPTIONS}
                value={priority}
                onChange={(next) => typeof next === 'string' && setPriority(next)}
                aria-label="Priority level"
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile share sheet</span>
              <span>Removable tags, Outline choice chips</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
