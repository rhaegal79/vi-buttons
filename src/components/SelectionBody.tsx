import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViCheckbox,
  ViRadio,
  ViRadioGroup,
  type SelectionCardStyle,
  type SelectionSize
} from '../../packages/selection';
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
import { buildSelectionSnippet, type SelectionKind } from '../lib/selectionSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_SELECTION_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=253-2';
const GITHUB_SELECTION_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/selection';

const SELECTION_KINDS: { value: SelectionKind; label: string }[] = [
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox-card', label: 'Card (Multi)' },
  { value: 'radio-card', label: 'Card (Single)' }
];

const CARD_STYLES: { value: SelectionCardStyle; label: string }[] = [
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' }
];

const SIZES: SelectionSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const NOTIF_ITEMS = [
  { id: 'releases', label: 'Release notes', desc: 'Component updates and changelog highlights.' },
  { id: 'security', label: 'Security alerts', desc: 'Dependency advisories and token updates.' },
  { id: 'digest', label: 'Weekly digest', desc: 'Summary of activity across libraries.' }
];

export function SelectionBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [kind, setKind] = useState<SelectionKind>('checkbox');
  const [cardStyle, setCardStyle] = useState<SelectionCardStyle>('outline');
  const [size, setSize] = useState<SelectionSize>('md');
  const [radius, setRadius] = useState<number>(8);
  const [showDescription, setShowDescription] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
  const [horizontal, setHorizontal] = useState(false);
  const [error, setError] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Interactive sandbox states
  const [cbChecked, setCbChecked] = useState(true);
  const [radioVal, setRadioVal] = useState('pro');

  // Real Interfaces states
  const [notifs, setNotifs] = useState<Record<string, boolean>>({
    releases: true,
    security: true,
    digest: false
  });
  const [plan, setPlan] = useState('pro');

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isCard = kind === 'checkbox-card' || kind === 'radio-card';
  const isRadio = kind === 'radio' || kind === 'radio-card';

  const code = useMemo(
    () =>
      buildSelectionSnippet(codeTab, {
        kind,
        cardStyle,
        size,
        radius,
        showDescription,
        indeterminate,
        horizontal,
        error,
        disabled
      }),
    [codeTab, kind, cardStyle, size, radius, showDescription, indeterminate, horizontal, error, disabled]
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
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: idx < 0 ? 1 : idx };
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

  // Parent "Select all" calculation for Real Interfaces Card 1
  const selectedCount = NOTIF_ITEMS.filter((i) => notifs[i.id]).length;
  const allChecked = selectedCount === NOTIF_ITEMS.length;
  const someChecked = selectedCount > 0 && !allChecked;

  const toggleAll = (checked: boolean) => {
    setNotifs({ releases: checked, security: checked, digest: checked });
  };

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Checkboxes & Radios</span>
          <h1 className="comp-title">Checkboxes & Radios</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_SELECTION_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive checkbox and radio workbench">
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
              className={`manip-frame manip-frame--fluid${isCard ? ' input-stage-frame' : ''}`}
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

              <motion.div layout transition={VI_ENTER} className="input-stage-slot">
                {kind === 'checkbox' && (
                  <ViCheckbox
                    size={size}
                    checked={cbChecked}
                    indeterminate={indeterminate}
                    onChange={(next) => {
                      setIndeterminate(false);
                      setCbChecked(next);
                    }}
                    label="Enable design tokens"
                    description={showDescription ? 'Sync color and spacing tokens across platforms.' : undefined}
                    error={error}
                    errorText="Please select an option to continue."
                    disabled={disabled}
                  />
                )}

                {kind === 'radio' && (
                  <ViRadioGroup
                    ariaLabel="Plan choice"
                    size={size}
                    orientation={horizontal ? 'horizontal' : 'vertical'}
                    value={radioVal}
                    onChange={setRadioVal}
                    error={error}
                    errorText="Please choose an option to continue."
                    disabled={disabled}
                  >
                    <ViRadio
                      value="starter"
                      label="Starter"
                      description={showDescription ? 'Core components and tokens.' : undefined}
                    />
                    <ViRadio
                      value="pro"
                      label="Pro workspace"
                      description={showDescription ? 'Live Figma sync and shared libraries.' : undefined}
                    />
                  </ViRadioGroup>
                )}

                {kind === 'checkbox-card' && (
                  <ViCheckbox
                    variant="card"
                    cardStyle={cardStyle}
                    size={size}
                    checked={cbChecked}
                    onChange={setCbChecked}
                    label="Pro workspace"
                    description={showDescription ? 'Unlimited tokens, live sync, and shared libraries.' : undefined}
                    error={error}
                    errorText="Selection required to continue."
                    disabled={disabled}
                  />
                )}

                {kind === 'radio-card' && (
                  <ViRadioGroup
                    ariaLabel="Workspace plan"
                    variant="card"
                    cardStyle={cardStyle}
                    size={size}
                    value={radioVal}
                    onChange={setRadioVal}
                    error={error}
                    disabled={disabled}
                  >
                    <ViRadio
                      value="starter"
                      label="Starter"
                      description={showDescription ? 'Core tokens for personal work.' : undefined}
                    />
                    <ViRadio
                      value="pro"
                      label="Pro workspace"
                      description={showDescription ? 'Unlimited tokens and shared libraries.' : undefined}
                    />
                  </ViRadioGroup>
                )}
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
                      aria-label="Drag to resize control"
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
                        label={SELECTION_KINDS.find((k) => k.value === kind)?.label ?? kind}
                        onClick={() => {
                          const next = cycleValue(SELECTION_KINDS.map((k) => k.value), kind);
                          setKind(next);
                          if (next !== 'checkbox') setIndeterminate(false);
                        }}
                      />
                      <HandleCyclePill
                        prefix="Style"
                        disabled={!isCard}
                        label={CARD_STYLES.find((s) => s.value === cardStyle)?.label ?? cardStyle}
                        onClick={() => setCardStyle(cycleValue(CARD_STYLES.map((s) => s.value), cardStyle))}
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
                        label="Description"
                        icon="tag"
                        active={showDescription}
                        onClick={() => setShowDescription((v) => !v)}
                      />
                      {kind === 'checkbox' ? (
                        <HandleTogglePill
                          label="Mixed"
                          icon="mixed"
                          active={indeterminate}
                          onClick={() => setIndeterminate((v) => !v)}
                        />
                      ) : kind === 'radio' ? (
                        <HandleTogglePill
                          label={horizontal ? 'Row' : 'Stack'}
                          icon="rows"
                          active={horizontal}
                          onClick={() => setHorizontal((v) => !v)}
                        />
                      ) : (
                        <HandleTogglePill label="Mixed" icon="mixed" disabled onClick={() => {}} />
                      )}
                      <HandleTogglePill
                        label="Error"
                        tone="danger"
                        dot
                        active={error}
                        onClick={() => setError((v) => !v)}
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
                id="sel-kind"
                ariaLabel="Selection type"
                fill
                className="style-tabs"
                options={SELECTION_KINDS}
                value={kind}
                onChange={(next) => {
                  setKind(next);
                  if (next !== 'checkbox') setIndeterminate(false);
                }}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="sel-style"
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
                id="sel-size"
                ariaLabel="Control size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="sel-radius"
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
                  className={`toggle-chip${showDescription ? ' active' : ''}`}
                  onClick={() => setShowDescription((v) => !v)}
                >
                  Description
                </button>
                {kind === 'checkbox' ? (
                  <button
                    type="button"
                    className={`toggle-chip${indeterminate ? ' active' : ''}`}
                    onClick={() => setIndeterminate((v) => !v)}
                  >
                    Mixed
                  </button>
                ) : kind === 'radio' ? (
                  <button
                    type="button"
                    className={`toggle-chip${horizontal ? ' active' : ''}`}
                    onClick={() => setHorizontal((v) => !v)}
                  >
                    Row
                  </button>
                ) : (
                  <button type="button" className="toggle-chip" disabled>
                    Mixed
                  </button>
                )}
                <button
                  type="button"
                  className={`toggle-chip${error ? ' active' : ''}`}
                  onClick={() => setError((v) => !v)}
                >
                  Error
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
            id="sel-code-tabs"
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
          <GitHubButton href={GITHUB_SELECTION_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Notification Settings + Mobile Plan Selector) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViCheckbox
                size="md"
                checked={allChecked}
                indeterminate={someChecked}
                onChange={toggleAll}
                label="All notifications"
                description="Select or clear every email alert."
              />
              <div style={{ paddingLeft: 26, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {NOTIF_ITEMS.map((item) => (
                  <ViCheckbox
                    key={item.id}
                    size="sm"
                    checked={Boolean(notifs[item.id])}
                    onChange={(next) => setNotifs((curr) => ({ ...curr, [item.id]: next }))}
                    label={item.label}
                    description={item.desc}
                  />
                ))}
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop notification settings</span>
              <span>Indeterminate parent, nested list</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViRadioGroup
                ariaLabel="Mobile plan selector"
                variant="card"
                cardStyle="filled"
                size="lg"
                value={plan}
                onChange={setPlan}
              >
                <ViRadio value="starter" label="Starter" description="Core components and tokens." />
                <ViRadio value="pro" label="Pro workspace" description="Live Figma sync and shared libraries." />
                <ViRadio value="team" label="Team" description="Unlimited editors and review controls." />
              </ViRadioGroup>
              <span className="vi-field__hint" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Billing receipts sent to arshamjaf79@gmail.com
              </span>
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile plan selector</span>
              <span>Option cards, Filled, 20px radius</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
