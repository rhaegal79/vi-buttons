import { AnimatePresence, motion } from 'framer-motion';
import { VI_DURATION_ENTER, VI_DURATION_EXIT, VI_EASE, VI_STAGGER } from '../../packages/motion';
import type { FrameworkTab } from '../lib/snippets';

export const CODE_TABS: { value: FrameworkTab; label: string }[] = [
  { value: 'react', label: 'React' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'angular', label: 'Angular' },
  { value: 'vanilla', label: 'HTML / CSS' },
  { value: 'tailwind', label: 'Tailwind' },
  { value: 'framer', label: 'Framer' }
];

export const RADIUS_PRESETS = [
  { label: 'Sharp (0px)', value: 0 },
  { label: 'Default (8px)', value: 8 },
  { label: 'Soft (12px)', value: 12 },
  { label: 'Pill (Full)', value: 9999 }
];

export function RadiusGlyph({ value }: { value: number }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true
  };
  if (value === 0) return <svg {...common}><path d="M4 16V4h12" /></svg>;
  if (value === 8) return <svg {...common}><path d="M4 16V8a4 4 0 0 1 4-4h8" /></svg>;
  if (value === 12) return <svg {...common}><path d="M4 16v-3a9 9 0 0 1 9-9h3" /></svg>;
  return <svg {...common}><rect x="3" y="6" width="14" height="8" rx="4" /></svg>;
}

export const StrokeIcon = ({ path, size = 14 }: { path: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>
);

export const CircleGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8" />
  </svg>
);

export function FigmaLibraryButton({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="btn-figma-arrow hero-figma-btn">
      <span className="btn-figma-fill" aria-hidden="true" />
      <span className="btn-figma-label">Open Figma Library</span>
      <span className="btn-figma-circle" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14m-7-7 7 7-7 7" />
        </svg>
      </span>
    </a>
  );
}

export function GitHubButton({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="vi-btn vi-btn--secondary vi-btn--lg code-github-btn">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
      <span>View on GitHub</span>
    </a>
  );
}

/** Floating copy pill: emerald backdrop sweep (0ms) then content morph (+80ms), 220ms enter / 140ms exit */
export function CopyCodeButton({ copied, label, onCopy }: { copied: boolean; label: string; onCopy: () => void }) {
  const enter = (delay = 0) => ({ duration: VI_DURATION_ENTER, delay, ease: VI_EASE });
  const exit = { duration: VI_DURATION_EXIT, ease: VI_EASE };

  return (
    <motion.button
      type="button"
      className={`copy-anim-btn${copied ? ' is-copied' : ''}`}
      onClick={onCopy}
      whileTap={{ scale: 0.96, transition: enter() }}
      transition={exit}
    >
      <span className="copy-green-fill" aria-hidden="true" />
      <span className="copy-sizer" aria-hidden="true">
        <span className="copy-icon-box" />
        <span>Copy {label}</span>
      </span>
      <AnimatePresence initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            className="copy-anim-layer"
            initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: enter(VI_STAGGER.content) }}
            exit={{ opacity: 0, y: -6, filter: 'blur(2px)', transition: exit }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <motion.path
                d="M5 13l4 4L19 7"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1, transition: enter(VI_STAGGER.content) }}
              />
            </svg>
            <span>Copied</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            className="copy-anim-layer"
            initial={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: enter() }}
            exit={{ opacity: 0, y: 6, filter: 'blur(2px)', transition: exit }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Copy {label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function RadiusHandleIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 16v-3a9 9 0 0 1 9-9h3" />
    </svg>
  );
}

export function SizeHandleContent({ size }: { size: string }) {
  return (
    <>
      <svg className="manip-size-chev manip-size-chev--l" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7.5 2.5 4 6l3.5 3.5" />
      </svg>
      <span className="manip-size-label">{size}</span>
      <svg className="manip-size-chev manip-size-chev--r" width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.5 2.5 8 6l-3.5 3.5" />
      </svg>
    </>
  );
}

export function HandlesToggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div className="sandbox-stage-foot">
      <button
        type="button"
        aria-pressed={active}
        className={`handles-pill-btn${active ? ' active' : ''}`}
        onClick={onToggle}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        </svg>
        <span>Handles</span>
      </button>
    </div>
  );
}
