import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViAvatar,
  ViAvatarGroup,
  type AvatarSize,
  type AvatarStatus,
  type AvatarVariant,
  type ViAvatarGroupItem
} from '../../packages/avatars';
import { ViButton } from '../../packages/react/ViButton';
import { createViLayerVariants } from '../../packages/motion';
import arshamProfile from '../assets/avatars/arsham-profile.jpg';
import arshamStudio from '../assets/avatars/arsham-studio.jpg';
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
import { buildAvatarSnippet, type AvatarMode } from '../lib/avatarSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_AVATARS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=305-2';
const GITHUB_AVATARS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/avatars';

const AV_MODES: { value: AvatarMode; label: string }[] = [
  { value: 'photo', label: 'Photo' },
  { value: 'initials', label: 'Initials' },
  { value: 'icon', label: 'Icon' },
  { value: 'group', label: 'Group' }
];

const AV_VARIANTS: { value: AvatarVariant; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const AV_SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const AV_STATUSES: AvatarStatus[] = ['none', 'online', 'away', 'busy', 'offline'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const STATUS_LABEL: Record<AvatarStatus, string> = {
  none: 'Off',
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline'
};

export function AvatarsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [mode, setMode] = useState<AvatarMode>('photo');
  const [variant, setVariant] = useState<AvatarVariant>('filled');
  const [size, setSize] = useState<AvatarSize>('lg');
  const [radius, setRadius] = useState<number>(9999);
  const [status, setStatus] = useState<AvatarStatus>('online');
  const [ring, setRing] = useState(false);
  const [monoPhoto, setMonoPhoto] = useState(false);
  const [showOverflow, setShowOverflow] = useState(true);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  const [cardStudio, setCardStudio] = useState(false);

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
      buildAvatarSnippet(codeTab, {
        mode,
        variant,
        size,
        radius,
        status,
        ring,
        monoPhoto,
        showOverflow
      }),
    [codeTab, mode, variant, size, radius, status, ring, monoPhoto, showOverflow]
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
    dragOrigin.current = { x: e.clientX, y: e.clientY, startIdx: AV_SIZES.indexOf(size) };
  };
  const onSizeMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragOrigin.current) return;
    const step = Math.round((e.clientX - dragOrigin.current.x) / 24);
    const next = AV_SIZES[Math.max(0, Math.min(AV_SIZES.length - 1, dragOrigin.current.startIdx + step))];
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

  const activePhoto = monoPhoto ? arshamStudio : arshamProfile;
  const secondaryPhoto = monoPhoto ? arshamProfile : arshamStudio;
  const visualRadius = radius === 9999 ? '9999px' : `${radius}px`;

  const groupItems: ViAvatarGroupItem[] = useMemo(
    () => [
      { id: '1', src: activePhoto, name: 'Arsham Jaf', status: status === 'none' ? undefined : status },
      { id: '2', src: secondaryPhoto, name: 'Arsham Studio' },
      { id: '3', initials: 'AJ', name: 'Arsham J.' },
      { id: '4', initials: 'VI', name: 'Vi System' },
      ...(showOverflow
        ? [
            { id: '5', initials: 'DS', name: 'Design Systems' },
            { id: '6', initials: 'UI', name: 'UI Kit' },
            { id: '7', initials: 'TC', name: 'TC System' },
            { id: '8', initials: 'OK', name: 'QA' }
          ]
        : [])
    ],
    [activePhoto, secondaryPhoto, status, showOverflow]
  );

  const collabItems: ViAvatarGroupItem[] = useMemo(
    () => [
      { id: 'c1', src: arshamProfile, name: 'Arsham Jaf', status: 'online' },
      { id: 'c2', src: arshamStudio, name: 'Arsham Studio' },
      { id: 'c3', initials: 'AJ', name: 'Arsham J.' },
      { id: 'c4', initials: 'VI', name: 'Vi System' },
      { id: 'c5', initials: 'DS', name: 'Design Systems' },
      { id: 'c6', initials: 'UI', name: 'UI Kit' },
      { id: 'c7', initials: 'TC', name: 'TC System' },
      { id: 'c8', initials: 'QA', name: 'QA' }
    ],
    []
  );

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Avatars</span>
          <h1 className="comp-title">Avatars</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_AVATARS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive avatar workbench">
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
            <motion.div className="manip-frame" style={{ padding: '18px 26px' }} variants={PAGE_CONTENT}>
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

              <div style={{ display: 'inline-flex', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                {mode === 'group' ? (
                  <ViAvatarGroup
                    items={groupItems}
                    max={4}
                    size={size}
                    variant={variant}
                    ring={ring}
                    onItemClick={(item) => onNotify(`Selected ${item.name ?? item.initials}`)}
                  />
                ) : (
                  <ViAvatar
                    src={mode === 'photo' ? activePhoto : undefined}
                    name="Arsham Jaf"
                    initials={mode === 'initials' ? 'AJ' : undefined}
                    variant={variant}
                    size={size}
                    status={status}
                    ring={ring}
                  />
                )}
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
                      aria-label="Drag to resize avatar"
                      title="Drag horizontally to resize (xs, sm, md, lg, xl)"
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
                        label={AV_MODES.find((m) => m.value === mode)?.label ?? mode}
                        onClick={() => setMode(cycleValue(AV_MODES.map((m) => m.value), mode))}
                      />
                      <HandleCyclePill
                        prefix="Style"
                        label={AV_VARIANTS.find((v) => v.value === variant)?.label ?? variant}
                        onClick={() => setVariant(cycleValue(AV_VARIANTS.map((v) => v.value), variant))}
                      />
                      <HandleCyclePill
                        prefix="Status"
                        label={STATUS_LABEL[status]}
                        onClick={() => setStatus(cycleValue(AV_STATUSES, status))}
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
                        label="Ring"
                        dot
                        active={ring}
                        onClick={() => setRing((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Studio B&W"
                        icon="icon"
                        active={monoPhoto}
                        onClick={() => setMonoPhoto((v) => !v)}
                      />
                      <HandleTogglePill
                        label="Overflow"
                        icon="rows"
                        active={showOverflow}
                        onClick={() => setShowOverflow((v) => !v)}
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
                id="av-type"
                ariaLabel="Avatar type"
                fill
                className="style-tabs"
                options={AV_MODES}
                value={mode}
                onChange={setMode}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="av-style"
                ariaLabel="Avatar style"
                fill
                className="style-tabs"
                options={AV_VARIANTS}
                value={variant}
                onChange={setVariant}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="av-size"
                ariaLabel="Avatar size"
                fill
                options={AV_SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="av-radius"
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
                  className={`toggle-chip${status !== 'none' ? ' active' : ''}`}
                  onClick={() => setStatus((s) => (s === 'none' ? 'online' : 'none'))}
                >
                  Status
                </button>
                <button
                  type="button"
                  className={`toggle-chip${ring ? ' active' : ''}`}
                  onClick={() => setRing((v) => !v)}
                >
                  Ring
                </button>
                <button
                  type="button"
                  className={`toggle-chip${monoPhoto ? ' active' : ''}`}
                  onClick={() => setMonoPhoto((v) => !v)}
                >
                  Studio B&W
                </button>
                <button
                  type="button"
                  disabled={mode !== 'group'}
                  className={`toggle-chip${mode === 'group' && showOverflow ? ' active' : ''}`}
                  onClick={() => setShowOverflow((v) => !v)}
                >
                  Overflow
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="av-code-tabs"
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
          <GitHubButton href={GITHUB_AVATARS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Profile Identity + Collaborator Stack) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                  <ViAvatar
                    src={cardStudio ? arshamStudio : arshamProfile}
                    name="Arsham Jaf"
                    size="lg"
                    status="online"
                    ring
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                    <span style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--text-strong)' }}>
                      Arsham Jaf
                    </span>
                    <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      arshamjaf79@gmail.com
                    </span>
                  </div>
                </div>
                <ViButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setCardStudio((v) => !v)}
                >
                  {cardStudio ? 'Color' : 'Studio'}
                </ViButton>
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Profile identity card</span>
              <span>lg photo, online dot, concentric ring</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-canvas" variants={PAGE_CONTENT}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, width: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-strong)' }}>
                    Design Systems Team
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    8 active contributors
                  </span>
                </div>
                <ViAvatarGroup
                  items={collabItems}
                  max={4}
                  size="md"
                  onItemClick={(item) => onNotify(`Viewing ${item.name ?? item.initials}`)}
                />
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Collaborator stack</span>
              <span>Hover to fan out with cutout rings</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
