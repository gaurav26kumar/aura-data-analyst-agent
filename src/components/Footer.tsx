import { WorkspaceIcon } from "./WorkspaceIcon";

const GITHUB_URL = "https://github.com/gaurav26kumar/ai-data-analyst-redesign";

interface FooterProps {
  onBackToTop: () => void;
}

export function Footer({ onBackToTop }: FooterProps) {
  return (
    <footer className="landing-footer w-full max-w-6xl flex flex-col items-center gap-4 py-10 text-center">
      <p className="text-sm text-[var(--color-text-muted)]">
        Aura by <a href="https://github.com/gaurav26kumar" className="font-medium hover:underline">Gaurav Kumar</a> · <a href={GITHUB_URL + "/blob/main/LICENSE"} className="hover:underline">MIT</a>
      </p>
      <div className="flex items-center gap-4">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
        >
          GitHub
        </a>
        <span className="text-[var(--color-border)]">·</span>
        <button
          onClick={onBackToTop}
          className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors"
        >
          Back to top <WorkspaceIcon name="send" width={13} height={13} className="inline-block align-middle"/>
        </button>
      </div>
      <p className="text-xs text-[var(--color-text-muted)]">
        © {new Date().getFullYear()} · Files are processed locally; AI requests can include selected data context.
      </p>
    </footer>
  );
}
