import { AnimatePresence, motion } from 'framer-motion';
import { VI_EASE, VI_DURATION_ENTER, VI_DURATION_EXIT } from '../../packages/motion';
import { SegmentedControl } from './SegmentedControl';

export type DocPage = 'buttons' | 'button-groups' | 'inputs' | 'checkboxes' | 'toggles' | 'dropdowns' | 'breadcrumbs' | 'progress-sliders' | 'tags-chips' | 'tooltips' | 'avatars' | 'scroll-fields' | 'snackbars-toasts';

export interface ComponentHeaderProps {
  page: DocPage;
  onPageChange: (page: DocPage) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function ComponentHeader({ page, onPageChange, theme, onToggleTheme }: ComponentHeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a
          href="#buttons"
          className="brand"
          id="top"
          aria-label="Vi"
          onClick={(e) => {
            e.preventDefault();
            onPageChange('buttons');
          }}
        >
          <span className="brand-dot">Vi</span>
        </a>

        <SegmentedControl
          id="header-nav"
          role="tablist"
          ariaLabel="Component pages"
          className="header-nav-tabs"
          options={[
            { value: 'buttons', label: 'Buttons' },
            { value: 'button-groups', label: 'Button Groups' },
            { value: 'inputs', label: 'Inputs' },
            { value: 'checkboxes', label: 'Checkboxes' },
            { value: 'toggles', label: 'Toggles' },
            { value: 'dropdowns', label: 'Dropdowns' },
            { value: 'breadcrumbs', label: 'Breadcrumbs' },
            { value: 'progress-sliders', label: 'Progress & Sliders' },
            { value: 'tags-chips', label: 'Tags & Chips' },
            { value: 'tooltips', label: 'Tooltips' },
            { value: 'avatars', label: 'Avatars' },
            { value: 'scroll-fields', label: 'Scroll Fields' },
            { value: 'snackbars-toasts', label: 'Snackbars & Toasts' }
          ]}
          value={page}
          onChange={onPageChange}
        />

        <button
          type="button"
          className="icon-toggle"
          onClick={onToggleTheme}
          aria-label="Toggle Light and Dark mode"
          title="Toggle Light / Dark mode"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.svg
              key={theme}
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              initial={{ opacity: 0, rotate: -35, scale: 0.72 }}
              animate={{
                opacity: 1,
                rotate: 0,
                scale: 1,
                transition: { duration: VI_DURATION_ENTER, ease: VI_EASE }
              }}
              exit={{
                opacity: 0,
                rotate: 35,
                scale: 0.72,
                transition: { duration: VI_DURATION_EXIT, ease: VI_EASE }
              }}
            >
              {theme === 'dark' ? (
                <path d="M12 3v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
              ) : (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
              )}
            </motion.svg>
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}
