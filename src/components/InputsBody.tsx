import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViInput,
  ViOtpInput,
  ViTextarea,
  type InputSize,
  type InputStatus,
  type InputStyle
} from '../../packages/inputs';
import { ViButton } from '../../packages/react/ViButton';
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
import { buildInputSnippet, type InputKind } from '../lib/inputSnippets';
import type { FrameworkTab } from '../lib/snippets';

const FIGMA_INPUTS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=227-2';
const GITHUB_INPUTS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/inputs';

const INPUT_KINDS: { value: InputKind; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'search', label: 'Search' },
  { value: 'password', label: 'Password' },
  { value: 'otp', label: 'OTP' },
  { value: 'textarea', label: 'Textarea' }
];

const STYLES: { value: InputStyle; label: string }[] = [
  { value: 'outline', label: 'Outline' },
  { value: 'filled', label: 'Filled' }
];

const SIZES: InputSize[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

const MAIL_PATH = 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2Zm18 2-10 7L2 6';
const SEARCH_PATH = 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.35-4.35';
const LOCK_PATH = 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z';

export function InputsBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [kind, setKind] = useState<InputKind>('text');
  const [variant, setVariant] = useState<InputStyle>('outline');
  const [size, setSize] = useState<InputSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showLabel, setShowLabel] = useState(true);
  const [showIcon, setShowIcon] = useState(true);
  const [otpMasked, setOtpMasked] = useState(false);
  const [status, setStatus] = useState<InputStatus>('default');
  const [disabled, setDisabled] = useState(false);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Interactive values so users can type, clear, and toggle password visibility live
  const [sandboxVal, setSandboxVal] = useState('');
  const [otpVal, setOtpVal] = useState('482');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [mobileOtp, setMobileOtp] = useState('4829');

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isTextarea = kind === 'textarea';
  const isOtp = kind === 'otp';

  const code = useMemo(
    () =>
      buildInputSnippet(codeTab, {
        kind,
        variant,
        size,
        status,
        showLabel,
        showIcon,
        masked: otpMasked,
        disabled,
        radius
      }),
    [codeTab, kind, variant, size, status, showLabel, showIcon, otpMasked, disabled, radius]
  );

  const codeLabel = CODE_TABS.find((t) => t.value === codeTab)?.label ?? '';

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    onNotify(`Copied ${codeLabel} code`);
  };

  const toggleStatus = (next: 'error' | 'success') => {
    setStatus((curr) => (curr === next ? 'default' : next));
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
  const iconSize = size === 'sm' ? 14 : 16;
  const leadPath = kind === 'search' ? SEARCH_PATH : kind === 'password' ? LOCK_PATH : MAIL_PATH;

  const meta = {
    text: {
      label: 'Email address',
      placeholder: 'arshamjaf79@gmail.com',
      error: 'Please enter a valid email address.',
      success: 'Email looks good.'
    },
    search: {
      label: 'Search',
      placeholder: 'Search components...',
      error: 'No matching component found.',
      success: 'Results are up to date.'
    },
    password: {
      label: 'Password',
      placeholder: 'Enter password',
      error: 'Password must be at least 8 characters.',
      success: 'Strong password.'
    },
    otp: {
      label: 'Verification code',
      placeholder: '000000',
      error: 'Invalid verification code.',
      success: 'Code verified.'
    },
    textarea: {
      label: 'Release notes',
      placeholder: 'Write a short note about this release...',
      error: 'Message must be at least 12 characters long.',
      success: 'Ready to publish.'
    }
  }[kind];

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Inputs</span>
          <h1 className="comp-title">Inputs</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_INPUTS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive input workbench">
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
              className={`manip-frame manip-frame--fluid input-stage-frame${isOtp ? ' input-stage-frame--otp' : ''}`}
              variants={PAGE_CONTENT}
            >
              {/* Layer 1 (0ms): Dashed Manipulation Ring */}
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

              {/* Layer 2 (+40ms): Top-Left Radius Drag Dot */}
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
                {isOtp ? (
                  <ViOtpInput
                    length={6}
                    variant={variant}
                    size={size}
                    status={status}
                    masked={otpMasked}
                    maskToggle
                    onMaskedChange={setOtpMasked}
                    label={showLabel ? meta.label : undefined}
                    errorText={status === 'error' ? meta.error : undefined}
                    successText={status === 'success' ? meta.success : undefined}
                    value={otpVal}
                    onChange={setOtpVal}
                    disabled={disabled}
                  />
                ) : isTextarea ? (
                  <ViTextarea
                    variant={variant}
                    size={size}
                    status={status}
                    label={showLabel ? meta.label : undefined}
                    placeholder={meta.placeholder}
                    errorText={status === 'error' ? meta.error : undefined}
                    successText={status === 'success' ? meta.success : undefined}
                    value={sandboxVal}
                    onChange={(e) => setSandboxVal(e.target.value)}
                    showCount
                    maxLength={180}
                    rows={3}
                    disabled={disabled}
                  />
                ) : (
                  <ViInput
                    type={kind}
                    variant={variant}
                    size={size}
                    status={status}
                    label={showLabel ? meta.label : undefined}
                    placeholder={meta.placeholder}
                    leadingIcon={showIcon ? <StrokeIcon size={iconSize} path={leadPath} /> : undefined}
                    clearable={kind === 'search'}
                    onClear={() => setSandboxVal('')}
                    passwordToggle={kind === 'password'}
                    errorText={status === 'error' ? meta.error : undefined}
                    successText={status === 'success' ? meta.success : undefined}
                    value={sandboxVal}
                    onChange={(e) => setSandboxVal(e.target.value)}
                    disabled={disabled}
                  />
                )}
              </motion.div>

              {/* Layer 2 (+40ms): Right Edge Size Drag Bar */}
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
                      aria-label="Drag to resize input"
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

              {/* Layer 3 (+80ms): Top Type & Style Cycle Handles */}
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
                        label={INPUT_KINDS.find((k) => k.value === kind)?.label ?? kind}
                        onClick={() => {
                          const next = cycleValue(INPUT_KINDS.map((k) => k.value), kind);
                          setKind(next);
                          if (next !== 'otp') setSandboxVal('');
                        }}
                      />
                      <HandleCyclePill
                        prefix="Style"
                        label={STYLES.find((s) => s.value === variant)?.label ?? variant}
                        onClick={() => setVariant(cycleValue(STYLES.map((s) => s.value), variant))}
                      />
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Layer 3 (+80ms): Bottom Micro Pills (Matches Options 1:1) */}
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
                        label="Label"
                        icon="tag"
                        active={showLabel}
                        onClick={() => setShowLabel((v) => !v)}
                      />
                      {isOtp ? (
                        <HandleTogglePill
                          label="Mask"
                          icon="eyeOff"
                          active={otpMasked}
                          onClick={() => setOtpMasked((v) => !v)}
                        />
                      ) : (
                        <HandleTogglePill
                          label="Icon"
                          icon="icon"
                          disabled={isTextarea}
                          active={!isTextarea && showIcon}
                          onClick={() => setShowIcon((v) => !v)}
                        />
                      )}
                      <HandleTogglePill
                        label="Error"
                        tone="danger"
                        dot
                        active={status === 'error'}
                        onClick={() => toggleStatus('error')}
                      />
                      <HandleTogglePill
                        label="Success"
                        tone="success"
                        dot
                        active={status === 'success'}
                        onClick={() => toggleStatus('success')}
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
                id="input-kind"
                ariaLabel="Input type"
                fill
                className="style-tabs"
                options={INPUT_KINDS}
                value={kind}
                onChange={(next) => {
                  setKind(next);
                  if (next !== 'otp') setSandboxVal('');
                }}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Style</span>
              <SegmentedControl
                id="input-style"
                ariaLabel="Input style"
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
                id="input-size"
                ariaLabel="Input size"
                fill
                options={SIZES.map((s) => ({ value: s, label: s }))}
                value={size}
                onChange={setSize}
              />
            </div>

            <div className="ctrl-row">
              <span className="ctrl-label">Radius</span>
              <SegmentedControl
                id="input-radius"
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
                <button type="button" className={`toggle-chip${showLabel ? ' active' : ''}`} onClick={() => setShowLabel((v) => !v)}>
                  Label
                </button>
                {isOtp ? (
                  <button
                    type="button"
                    className={`toggle-chip${otpMasked ? ' active' : ''}`}
                    onClick={() => setOtpMasked((v) => !v)}
                  >
                    Mask
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isTextarea}
                    className={`toggle-chip${!isTextarea && showIcon ? ' active' : ''}`}
                    onClick={() => setShowIcon((v) => !v)}
                  >
                    Icon
                  </button>
                )}
                <button type="button" className={`toggle-chip${status === 'error' ? ' active' : ''}`} onClick={() => toggleStatus('error')}>
                  Error
                </button>
                <button type="button" className={`toggle-chip${status === 'success' ? ' active' : ''}`} onClick={() => toggleStatus('success')}>
                  Success
                </button>
                <button type="button" className={`toggle-chip${disabled ? ' active' : ''}`} onClick={() => setDisabled((v) => !v)}>
                  Disabled
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="input-code-tabs"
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
          <GitHubButton href={GITHUB_INPUTS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Sign-In + Mobile Search) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViInput
                type="email"
                variant="outline"
                size="md"
                label="Email"
                placeholder="arshamjaf79@gmail.com"
                leadingIcon={<StrokeIcon size={15} path={MAIL_PATH} />}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
              <ViInput
                type="password"
                variant="outline"
                size="md"
                label="Password"
                placeholder="Enter password"
                leadingIcon={<StrokeIcon size={15} path={LOCK_PATH} />}
                passwordToggle
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
              <div className="real-ui-actions">
                <ViButton variant="primary" size="md">
                  Continue
                </ViButton>
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop sign-in</span>
              <span>Outline, Email, Password</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-canvas real-ui-search-wrap" variants={PAGE_CONTENT}>
              <ViOtpInput
                variant="filled"
                size="lg"
                length={6}
                maskToggle
                label="Verify your email"
                status={mobileOtp.length === 6 ? 'success' : 'default'}
                successText="Code verified"
                helperText="Enter the 6-digit code sent to your device"
                value={mobileOtp}
                onChange={setMobileOtp}
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile verification</span>
              <span>44px Apple HIG, OTP, 6 digits</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
