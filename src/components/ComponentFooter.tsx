export interface ComponentFooterProps {
  figmaUrl: string;
  githubUrl: string;
}

export function ComponentFooter({ figmaUrl, githubUrl }: ComponentFooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <span className="brand-dot brand-dot--sm">Vi</span>
          <span className="site-footer-note">Vi Design System</span>
        </div>

        <nav className="site-footer-links" aria-label="Footer navigation">
          <a href={figmaUrl} target="_blank" rel="noreferrer">Figma</a>
          <a href={githubUrl} target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://itsarsham.com" target="_blank" rel="noreferrer">itsarsham.com</a>
        </nav>
      </div>
    </footer>
  );
}
