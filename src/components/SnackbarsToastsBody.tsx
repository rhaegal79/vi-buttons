import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViSnackbar,
  ViToast,
  ViToastStack,
  type FeedbackSize,
  type FeedbackStyle,
  type FeedbackTone,
  type ViToastItem
} from '../../packages/snackbars-toasts';
import { ViButton } from '../../packages/react/ViButton';
import { createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
  CodeScrollView,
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
import { buildSnackbarToastSnippet, type FeedbackKind } from '../lib/snackbarToastSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_SNACKBARS_TOASTS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=329-2';
const GITHUB_SNACKBARS_TOASTS_URL =
  'https://github.com/rhaegal79/vi-design-system/tree/main/packages/snackbars-toasts';

const KINDS: { value: FeedbackKind; label: string }[] = [
  { value: 'snackbar', label: 'Snackbar' },
  { value: 'toast', label: 'Toast' }
];

const STYLES: { value: FeedbackStyle; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const TONES: { value: FeedbackTone; label: string }[] = [
  { value: 'neutral', label: 'Neutral' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'danger', label: 'Danger' },
  { value: 'info', label: 'Info' }
];

const SIZES: FeedbackSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const COPY_BY_TONE: Record<FeedbackTone, { msg: string; title: string; desc: string; action: string }> = {
  neutral: {
    msg: 'Invite sent to arshamjaf79@gmail.com',
    title: 'Changes saved',
    desc: 'Updated tokens sent to arshamjaf79@gmail.com.',
    action: 'Undo'
  },
  success: {
    msg: 'Published to Figma library',
    title: 'Synced to Figma',
    desc: 'All semantic variables are live across files.',
    action: 'View'
  },
  warning: {
    msg: 'Connection unstable — retrying',
    title: 'Pending review',
    desc: 'Two components need contrast verification.',
    action: 'Retry'
  },
  danger: {
    msg: 'Failed to sync component tokens',
    title: 'Sync failed',
    desc: 'Check network access and try publishing again.',
    action: 'Retry'
  },
  info: {
    msg: 'New release ready to inspect',
    title: 'Library update',
    desc: 'Version 1.4 adds unified outline styles.',
    action: 'Details'
  }
};

const INITIAL_FEED: ViToastItem[] = [
  {
    id: 'seed-1',
    tone: 'success',
    variant: 'filled',
    title: 'Synced to Figma',
    description: 'Semantic tokens updated for arshamjaf79@gmail.com.',
    actionLabel: 'View',
    showProgress: true,
    durationMs: 6000
  },
  {
    id: 'seed-2',
    tone: 'neutral',
    variant: 'outline',
    title: 'Draft saved locally',
    description: 'Ready to publish when you finish reviewing.',
    actionLabel: 'Undo'
  }
];

interface MobileBarItem {
  id: string;
  tone: FeedbackTone;
  variant: FeedbackStyle;
  msg: string;
  action: string;
}

const INITIAL_MOBILE_BARS: MobileBarItem[] = [
  {
    id: 'bar-1',
    tone: 'neutral',
    variant: 'outline',
    msg: 'Invite sent to arshamjaf79@gmail.com',
    action: 'Undo'
  },
  {
    id: 'bar-2',
    tone: 'warning',
    variant: 'filled',
    msg: 'Offline — queued 3 edits',
    action: 'Retry'
  }
];

export function SnackbarsToastsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [kind, setKind] = useState<FeedbackKind>('snackbar');
  const [variant, setVariant] = useState<FeedbackStyle>('filled');
  const [tone, setTone] = useState<FeedbackTone>('neutral');
  const [size, setSize] = useState<FeedbackSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showIcon, setShowIcon] = useState(true);
  const [showAction, setShowAction] = useState(true);
  const [closable, setClosable] = useState(true);
  const [showDescription, setShowDescription] = useState(true);
  const [showProgress, setShowProgress] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Real Interfaces states
  const [feed, setFeed] = useState<ViToastItem[]>(INITIAL_FEED);
  const [mobileBars, setMobileBars] = useState<MobileBarItem[]>(INITIAL_MOBILE_BARS);

  const feedSeq = useRef(10);
  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isToast = kind === 'toast';
  const copy = COPY_BY_TONE[tone];

  const code = useMemo(
    () =>
      buildSnackbarToastSnippet(codeTab, {
        kind,
        variant,
        tone,
        size,
        radius,
        showIcon,
        showAction,
        closable,
        showDescription,
        showProgress
      }),
    [codeTab, kind, variant, tone, size, radius, showIcon, showAction, closable, showDescription, showProgress]
  );

  const codeLabel = CODE_TABS.find((t) => t.value === codeTab)?.label ?? '';

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    onNotify(`Copied ${codeLabel} code`);
  };

  const pushToast = (nextTone: 'success' | 'warning' | 'danger') => {
    const id = `live-${++feedSeq.current}`;
    const info = COPY_BY_TONE[nextTone];
    const item: ViToastItem = {
      id,
      tone: nextTone,
      variant: nextTone === 'warning' ? 'outline' : 'filled',
      title: info.title,
      description: info.desc,
      actionLabel: info.action,
      onAction: () => {
        onNotify(`${info.action} triggered`);
        setFeed((curr) => curr.filter((t) => t.id !== id));
      },
      showProgress: true,
      durationMs: 5500
    };
    setFeed((curr) => [item, ...curr].slice(0, 3));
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
          <span className="comp-breadcrumb">Components / Snackbars & Toasts</span>
          <h1 className="comp-title">Snackbars & Toasts</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_SNACKBARS_TOASTS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive snackbars and toasts workbench">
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
            <motion.div className="manip-frame manip-frame--fluid input-stage-frame" variants={PAGE_CONTENT}>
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

              <div className="input-stage-slot" style={{ display: 'flex', justifyContent: 'center' }}>
                <AnimatePresence mode="wait">
                  {dismissed ? (
                    <ViButton
                      key="restore"
                      variant="secondary"
                      size="sm"
                      onClick={() => setDismissed(false)}
                    >
                      Restore {isToast ? 'toast' : 'snackbar'}
                    </ViButton>
                  ) : isToast ? (
                    <ViToast
                      key={`toast-${tone}-${variant}`}
                      title={copy.title}
                      description={showDescription ? copy.desc : undefined}
                      variant={variant}
                      tone={tone}
                      size={size}
                      showIcon={showIcon}
                      actionLabel={showAction ? copy.action : undefined}
                      onAction={() => onNotify(`${copy.action} clicked`)}
                      closable={closable}
                      onClose={() => {
                        setDismissed(true);
                        onNotify('Toast dismissed');
                      }}
                      showProgress={showProgress}
                      durationMs={5500}
                    />
                  ) : (
                    <ViSnackbar
                      key={`sb-${tone}-${variant}`}
                      message={copy.msg}
                      variant={variant}
                      tone={tone}
                      size={size}
                      showIcon={showIcon}
                      actionLabel={showAction ? copy.action : undefined}
                      onAction={() => onNotify(`${copy.action} clicked`)}
                      closable={closable}
                      onClose={() => {
                        setDismissed(true);
                        onNotify('Snackbar dismissed');
                      }}
                    />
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
                        label={isToast ? 'Toast' : 'Snackbar'}
                        onClick={() => {
                          setDismissed(false);
                          setKind(cycleValue(KINDS.map((k) => k.value), kind));
                        }}
                      />
                      <HandleCyclePill
                        prefix="Style"
                        label={STYLES.find((s) => s.value === variant)?.label ?? variant}
                        onClick={() => setVariant(cycleValue(STYLES.map((s) => s.value), variant))}
                      />
                      <HandleCyclePill
                        prefix="Tone"
                        label={TONES.find((t) => t.value === tone)?.label ?? tone}
                        onClick={() => setTone(cycleValue(TONES.map((t) => t.value), tone))}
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
                      <HandleTogglePill label="Icon" icon="icon" active={showIcon} onClick={() => setShowIcon((v) => !v)} />
                      <HandleTogglePill label="Action" icon="tag" active={showAction} onClick={() => setShowAction((v) => !v)} />
                      <HandleTogglePill label="Close" icon="ban" active={closable} onClick={() => setClosable((v) => !v)} />
                      <HandleTogglePill
                        label="Desc"
                        icon="rows"
                        disabled={!isToast}
                        active={isToast && showDescription}
                        onClick={() => setShowDescription((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Progress"
                        dot
                        disabled={!isToast}
                        active={isToast && showProgress}
                        onClick={() => setShowProgress((v) => !v)}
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
                id="fb-kind"
                ariaLabel="Component type"
                fill
                className="style-tabs"
                options={KINDS}
                value={kind}
                onChange={(next) => {
                  setDismissed(false);
                  setKind(next);
                }}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="fb-style"
                ariaLabel="Feedback style"
                fill
                className="style-tabs"
                options={STYLES}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Tone</span>
              <SegmentedControl
                id="fb-tone"
                ariaLabel="Feedback tone"
                fill
                className="style-tabs"
                options={TONES}
                value={tone}
                onChange={(next) => {
                  setDismissed(false);
                  setTone(next);
                }}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Options</span>
              <div className="modifier-grid">
                <button
                  type="button"
                  className={`toggle-chip${showIcon ? ' active' : ''}`}
                  onClick={() => setShowIcon((v) => !v)}
                >
                  Icon
                </button>
                <button
                  type="button"
                  className={`toggle-chip${showAction ? ' active' : ''}`}
                  onClick={() => setShowAction((v) => !v)}
                >
                  Action
                </button>
                <button
                  type="button"
                  className={`toggle-chip${closable ? ' active' : ''}`}
                  onClick={() => setClosable((v) => !v)}
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={!isToast}
                  className={`toggle-chip${isToast && showDescription ? ' active' : ''}`}
                  onClick={() => setShowDescription((v) => !v)}
                >
                  Description
                </button>
                <button
                  type="button"
                  disabled={!isToast}
                  className={`toggle-chip${isToast && showProgress ? ' active' : ''}`}
                  onClick={() => setShowProgress((v) => !v)}
                >
                  Progress
                </button>
              </div>
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="fb-size"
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
                id="fb-radius"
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

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="fb-code-tabs"
            role="tablist"
            ariaLabel="Code format"
            fill
            className="code-tabs"
            options={CODE_TABS}
            value={codeTab}
            onChange={setCodeTab}
          />
          <motion.div className="code-editor-shell" variants={PAGE_CONTENT}>
            <CodeScrollView code={code} />
            <div className="code-editor-foot">
              <CopyCodeButton copied={copied} label={codeLabel} onCopy={copyCode} />
            </div>
          </motion.div>
          <GitHubButton href={GITHUB_SNACKBARS_TOASTS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Toast Feed + Mobile Action Snackbars) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <ViButton variant="secondary" size="sm" onClick={() => pushToast('success')}>
                  Saved
                </ViButton>
                <ViButton variant="secondary" size="sm" onClick={() => pushToast('warning')}>
                  Warning
                </ViButton>
                <ViButton variant="secondary" size="sm" onClick={() => pushToast('danger')}>
                  Error
                </ViButton>
                {feed.length === 0 && (
                  <ViButton variant="ghost" size="sm" onClick={() => setFeed(INITIAL_FEED)}>
                    Reset
                  </ViButton>
                )}
              </div>

              {feed.length > 0 ? (
                <ViToastStack
                  items={feed}
                  size="sm"
                  onDismiss={(id) => setFeed((curr) => curr.filter((t) => t.id !== id))}
                />
              ) : (
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Queue cleared. Trigger a notification above.
                </span>
              )}
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop toast feed</span>
              <span>Live stack, hover pauses progress</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {mobileBars.map((bar) => (
                    <ViSnackbar
                      key={bar.id}
                      message={bar.msg}
                      variant={bar.variant}
                      tone={bar.tone}
                      size="lg"
                      actionLabel={bar.action}
                      onAction={() => {
                        onNotify(`${bar.action} triggered`);
                        setMobileBars((curr) => curr.filter((b) => b.id !== bar.id));
                      }}
                      onClose={() => setMobileBars((curr) => curr.filter((b) => b.id !== bar.id))}
                    />
                  ))}
                </AnimatePresence>
                {mobileBars.length === 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>All snackbars dismissed.</span>
                    <ViButton variant="secondary" size="sm" onClick={() => setMobileBars(INITIAL_MOBILE_BARS)}>
                      Restore
                    </ViButton>
                  </div>
                )}
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile action snackbars</span>
              <span>44px Apple HIG, Undo and Retry</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
