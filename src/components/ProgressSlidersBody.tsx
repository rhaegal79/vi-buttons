import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ViProgress,
  ViSlider,
  type ProgressSize,
  type ProgressTone,
  type ProgressVariant,
  type SliderMode,
  type SliderSize,
  type SliderStyle
} from '../../packages/progress-sliders';
import { ViButton } from '../../packages/react/ViButton';
import { createViLayerVariants } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';
import {
  CODE_TABS,
  CopyCodeButton,
  FigmaLibraryButton,
  GitHubButton,
  HandleCyclePill,
  HandleStepperPill,
  HandleTogglePill,
  HandlesToggle,
  RADIUS_PRESETS,
  RadiusGlyph,
  RadiusHandleIcon,
  SizeHandleContent,
  cycleValue
} from './docShared';
import { buildProgressSliderSnippet, type PsComponentKind } from '../lib/progressSliderSnippets';
import type { FrameworkTab } from '../lib/snippets';

export const FIGMA_PROGRESS_SLIDERS_URL =
  'https://www.figma.com/design/bvsUSCCHjHugSou93igOWZ/TC-%7C--Design-System?node-id=281-2';
const GITHUB_PS_URL = 'https://github.com/rhaegal79/vi-design-system/tree/main/packages/progress-sliders';

const COMPONENT_KINDS: { value: PsComponentKind; label: string }[] = [
  { value: 'progress', label: 'Progress' },
  { value: 'slider', label: 'Slider' }
];

const PROGRESS_VARIANTS: { value: ProgressVariant; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'segmented', label: 'Segmented' },
  { value: 'ring', label: 'Ring' }
];

const PROGRESS_TONES: { value: ProgressTone; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'danger', label: 'Error' }
];

const SLIDER_STYLES: { value: SliderStyle; label: string }[] = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' }
];

const SLIDER_MODES: { value: SliderMode; label: string }[] = [
  { value: 'single', label: 'Single' },
  { value: 'range', label: 'Range' }
];

const SIZES: (ProgressSize & SliderSize)[] = ['sm', 'md', 'lg'];

const PAGE_BACKDROP = createViLayerVariants('backdrop', { y: 4 });
const PAGE_CONTAINER = createViLayerVariants('container', { y: 8 });
const PAGE_CONTENT = createViLayerVariants('content', { y: 6 });

const HANDLE_BACKDROP = createViLayerVariants('backdrop', { scale: 0.985 });
const HANDLE_CONTAINER = createViLayerVariants('container', { scale: 0.84 });
const HANDLE_CONTENT = createViLayerVariants('content', { y: 5, scale: 0.95 });

export function ProgressSlidersBody({ onNotify }: { onNotify: (msg: string) => void }) {
  const [component, setComponent] = useState<PsComponentKind>('progress');

  // Progress state
  const [progressVariant, setProgressVariant] = useState<ProgressVariant>('linear');
  const [progressTone, setProgressTone] = useState<ProgressTone>('default');
  const [progressValue, setProgressValue] = useState(64);
  const [indeterminate, setIndeterminate] = useState(false);

  // Slider state
  const [sliderStyle, setSliderStyle] = useState<SliderStyle>('filled');
  const [sliderMode, setSliderMode] = useState<SliderMode>('single');
  const [sliderValue, setSliderValue] = useState(64);
  const [sliderRange, setSliderRange] = useState<[number, number]>([24, 76]);
  const [showTicks, setShowTicks] = useState(false);
  const [disabled, setDisabled] = useState(false);

  // Shared
  const [size, setSize] = useState<ProgressSize>('md');
  const [radius, setRadius] = useState<number>(9999);
  const [showLabel, setShowLabel] = useState(true);
  const [showValue, setShowValue] = useState(true);
  const [showHandles, setShowHandles] = useState(false);
  const [codeTab, setCodeTab] = useState<FrameworkTab>('react');
  const [copied, setCopied] = useState(false);

  // Real Interfaces interactive state
  const [queueStep, setQueueStep] = useState(68);
  const [volume, setVolume] = useState(72);
  const [priceRange, setPriceRange] = useState<[number, number]>([20, 80]);

  const copyTimer = useRef<number | null>(null);
  const dragOrigin = useRef<{ x: number; y: number; startIdx: number } | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    []
  );

  const isProgress = component === 'progress';
  const isRing = isProgress && progressVariant === 'ring';

  const code = useMemo(
    () =>
      buildProgressSliderSnippet(codeTab, {
        component,
        progressVariant,
        progressSize: size,
        progressTone,
        progressValue,
        indeterminate,
        sliderMode,
        sliderStyle,
        sliderSize: size,
        sliderValue,
        sliderRange,
        showTicks,
        disabled,
        showLabel,
        showValue,
        radius
      }),
    [
      codeTab,
      component,
      progressVariant,
      size,
      progressTone,
      progressValue,
      indeterminate,
      sliderMode,
      sliderStyle,
      sliderValue,
      sliderRange,
      showTicks,
      disabled,
      showLabel,
      showValue,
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

  const stepProgress = (delta: number) => {
    setProgressValue((v) => Math.max(0, Math.min(100, v + delta)));
  };

  return (
    <motion.main className="shell" initial="hidden" animate="visible" exit="exit">
      {/* Compact Component Header */}
      <motion.section className="comp-header" variants={PAGE_BACKDROP}>
        <div className="comp-header-left">
          <span className="comp-breadcrumb">Components / Progress & Sliders</span>
          <h1 className="comp-title">Progress & Sliders</h1>
        </div>
        <FigmaLibraryButton href={FIGMA_PROGRESS_SLIDERS_URL} />
      </motion.section>

      {/* 2-Column Bento Studio */}
      <section className="studio-bento" aria-label="Interactive progress bar and slider workbench">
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
            <motion.div
              className={`manip-frame manip-frame--fluid${isRing ? '' : ' input-stage-frame'}`}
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

              <div className="input-stage-slot">
                {isProgress ? (
                  <ViProgress
                    variant={progressVariant}
                    size={size}
                    tone={progressTone}
                    value={progressValue}
                    indeterminate={indeterminate}
                    label={showLabel ? 'Syncing design tokens' : undefined}
                    showValue={showValue}
                  />
                ) : (
                  <ViSlider
                    mode={sliderMode}
                    variant={sliderStyle}
                    size={size}
                    value={sliderValue}
                    rangeValue={sliderRange}
                    onChange={setSliderValue}
                    onRangeChange={setSliderRange}
                    label={showLabel ? (sliderMode === 'range' ? 'Price range' : 'Opacity') : undefined}
                    showValue={showValue}
                    showTicks={showTicks}
                    disabled={disabled}
                    formatValue={(v) => (sliderMode === 'range' ? `$${v}` : `${v}%`)}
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
                      aria-label="Drag to resize component"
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
                        label={isProgress ? 'Progress' : 'Slider'}
                        onClick={() => setComponent(cycleValue(COMPONENT_KINDS.map((k) => k.value), component))}
                      />
                      {isProgress ? (
                        <>
                          <HandleCyclePill
                            prefix="Style"
                            label={PROGRESS_VARIANTS.find((v) => v.value === progressVariant)?.label ?? progressVariant}
                            onClick={() => setProgressVariant(cycleValue(PROGRESS_VARIANTS.map((v) => v.value), progressVariant))}
                          />
                          <HandleCyclePill
                            prefix="Tone"
                            label={PROGRESS_TONES.find((t) => t.value === progressTone)?.label ?? progressTone}
                            onClick={() => setProgressTone(cycleValue(PROGRESS_TONES.map((t) => t.value), progressTone))}
                          />
                        </>
                      ) : (
                        <>
                          <HandleCyclePill
                            prefix="Style"
                            label={SLIDER_STYLES.find((s) => s.value === sliderStyle)?.label ?? sliderStyle}
                            onClick={() => setSliderStyle(cycleValue(SLIDER_STYLES.map((s) => s.value), sliderStyle))}
                          />
                          <HandleCyclePill
                            prefix="Mode"
                            label={SLIDER_MODES.find((m) => m.value === sliderMode)?.label ?? sliderMode}
                            onClick={() => setSliderMode(cycleValue(SLIDER_MODES.map((m) => m.value), sliderMode))}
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
                      {isProgress && !indeterminate && (
                        <HandleStepperPill
                          label="Val"
                          value={progressValue}
                          min={0}
                          max={100}
                          onChange={(next) => stepProgress(next > progressValue ? 10 : -10)}
                        />
                      )}
                      <HandleTogglePill
                        label="Label"
                        icon="tag"
                        active={showLabel}
                        onClick={() => setShowLabel((v) => !v)}
                      />
                      <HandleTogglePill
                        label={isProgress ? 'Percent' : 'Value'}
                        dot
                        active={showValue}
                        disabled={isProgress && indeterminate}
                        onClick={() => setShowValue((v) => !v)}
                      />
                      {isProgress ? (
                        <HandleTogglePill
                          label="Loop"
                          icon="loader"
                          active={indeterminate}
                          onClick={() => setIndeterminate((v) => !v)}
                        />
                      ) : (
                        <>
                          <HandleTogglePill
                            label="Ticks"
                            icon="collapse"
                            active={showTicks}
                            onClick={() => setShowTicks((v) => !v)}
                          />
                          <HandleTogglePill
                            label="Disabled"
                            icon="ban"
                            active={disabled}
                            onClick={() => setDisabled((v) => !v)}
                          />
                        </>
                      )}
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
                id="ps-component"
                ariaLabel="Component type"
                fill
                className="style-tabs"
                options={COMPONENT_KINDS}
                value={component}
                onChange={setComponent}
              />
            </div>

            {isProgress ? (
              <>
                <div className="ctrl-row">
                  <span className="ctrl-label">Style</span>
                  <SegmentedControl
                    id="ps-prog-style"
                    ariaLabel="Progress style"
                    fill
                    className="style-tabs"
                    options={PROGRESS_VARIANTS}
                    value={progressVariant}
                    onChange={setProgressVariant}
                  />
                </div>
                <div className="ctrl-row">
                  <span className="ctrl-label">Tone</span>
                  <SegmentedControl
                    id="ps-prog-tone"
                    ariaLabel="Progress tone"
                    fill
                    className="style-tabs"
                    options={PROGRESS_TONES}
                    value={progressTone}
                    onChange={setProgressTone}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="ctrl-row">
                  <span className="ctrl-label">Style</span>
                  <SegmentedControl
                    id="ps-sl-style"
                    ariaLabel="Slider style"
                    fill
                    className="style-tabs"
                    options={SLIDER_STYLES}
                    value={sliderStyle}
                    onChange={setSliderStyle}
                  />
                </div>
                <div className="ctrl-row">
                  <span className="ctrl-label">Mode</span>
                  <SegmentedControl
                    id="ps-sl-mode"
                    ariaLabel="Slider mode"
                    fill
                    className="style-tabs"
                    options={SLIDER_MODES}
                    value={sliderMode}
                    onChange={setSliderMode}
                  />
                </div>
              </>
            )}

            <div className="ctrl-row">
              <span className="ctrl-label">Size</span>
              <SegmentedControl
                id="ps-size"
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
                id="ps-radius"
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
                  className={`toggle-chip${showLabel ? ' active' : ''}`}
                  onClick={() => setShowLabel((v) => !v)}
                >
                  Label
                </button>
                <button
                  type="button"
                  disabled={isProgress && indeterminate}
                  className={`toggle-chip${showValue && !(isProgress && indeterminate) ? ' active' : ''}`}
                  onClick={() => setShowValue((v) => !v)}
                >
                  {isProgress ? 'Percent' : 'Value'}
                </button>
                {isProgress ? (
                  <button
                    type="button"
                    className={`toggle-chip${indeterminate ? ' active' : ''}`}
                    onClick={() => setIndeterminate((v) => !v)}
                  >
                    Loop
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`toggle-chip${showTicks ? ' active' : ''}`}
                      onClick={() => setShowTicks((v) => !v)}
                    >
                      Ticks
                    </button>
                    <button
                      type="button"
                      className={`toggle-chip${disabled ? ' active' : ''}`}
                      onClick={() => setDisabled((v) => !v)}
                    >
                      Disabled
                    </button>
                  </>
                )}
              </div>
            </div>

            {isProgress && !indeterminate && (
              <div className="ctrl-row">
                <span className="ctrl-label">Value</span>
                <ViSlider
                  size="sm"
                  variant="filled"
                  value={progressValue}
                  onChange={setProgressValue}
                  showValue
                  formatValue={(v) => `${v}%`}
                  aria-label="Preview progress value"
                />
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Right Column: Live 6-Framework Code Panel + Copy + GitHub */}
        <motion.div className="code-box" variants={PAGE_CONTAINER}>
          <SegmentedControl
            id="ps-code-tabs"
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
          <GitHubButton href={GITHUB_PS_URL} />
        </motion.div>
      </section>

      {/* In Real Interfaces (2 Matched Cards: Desktop Sync Queue + Mobile Audio & Range Sheet) */}
      <section>
        <motion.div className="section-head" variants={PAGE_BACKDROP}>
          <h2>In Real Interfaces</h2>
        </motion.div>

        <div className="real-ui-grid">
          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViProgress
                variant="linear"
                size="md"
                value={queueStep}
                tone={queueStep >= 100 ? 'success' : 'default'}
                label={queueStep >= 100 ? 'Published to Figma' : 'Publishing design tokens'}
              />
              <ViProgress
                variant="segmented"
                size="sm"
                segments={5}
                value={Math.min(100, queueStep + 12)}
                tone={queueStep >= 88 ? 'success' : 'default'}
                label="Component checks"
              />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <ViProgress
                  variant="ring"
                  size="sm"
                  value={queueStep}
                  tone={queueStep >= 100 ? 'success' : 'default'}
                  label="Release status"
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <ViButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setQueueStep((v) => (v >= 100 ? 32 : Math.min(100, v + 20)))}
                  >
                    {queueStep >= 100 ? 'Reset' : 'Advance'}
                  </ViButton>
                  <ViButton
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setQueueStep(100);
                      onNotify('Sync complete');
                    }}
                  >
                    Finish
                  </ViButton>
                </div>
              </div>
            </motion.div>
            <div className="real-ui-caption">
              <span>Desktop release queue</span>
              <span>Linear, Segmented, Ring</span>
            </div>
          </motion.div>

          <motion.div className="real-ui-card" variants={PAGE_CONTAINER}>
            <motion.div className="real-ui-surface real-ui-form" variants={PAGE_CONTENT}>
              <ViSlider
                variant="filled"
                size="lg"
                value={volume}
                onChange={setVolume}
                label="Audio output"
                formatValue={(v) => `${v}%`}
              />
              <ViSlider
                mode="range"
                variant="outline"
                size="lg"
                min={0}
                max={100}
                step={5}
                rangeValue={priceRange}
                onRangeChange={setPriceRange}
                showTicks
                tickCount={5}
                label="Budget filter"
                formatValue={(v) => `$${v}`}
              />
            </motion.div>
            <div className="real-ui-caption">
              <span>Mobile control sheet</span>
              <span>Filled single, Outline range</span>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.main>
  );
}
