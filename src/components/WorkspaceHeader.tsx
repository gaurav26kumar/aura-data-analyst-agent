import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { isAuthConfigured } from "../lib/supabase";
import { ThemeToggle } from "./ThemeToggle";
import { WorkspaceIcon } from "./WorkspaceIcon";

interface Props { onToggle: () => void; sidebarExpanded: boolean; onFocusQuestion: () => void; datasetLoaded: boolean; }

export function WorkspaceHeader({ onToggle, sidebarExpanded, onFocusQuestion, datasetLoaded }: Props) {
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  return (
    <header className="workspace-header">
      <button className="workspace-icon-button" type="button" aria-label="Toggle workspace sidebar" aria-expanded={sidebarExpanded} aria-controls="workspace-dataset-sidebar" onClick={onToggle} title="Toggle sidebar"><WorkspaceIcon name="panel" width={20} height={20}/></button>
      <Link to="/" className="flex gap-2 items-center min-w-0 shrink-0" aria-label="Aura home">
        <img className="agent-mark" alt="" src="/favicon.svg" width="30" height="30"/>
        <span className="aura-name">Aura</span>
      </Link>
      <span className="text-[var(--color-border)] hidden sm:inline">/</span>
      <p className="text-sm text-[var(--color-text-muted)] truncate">Workspace</p>
      <div className="flex-1"/>
      <button type="button" className="focus-question workspace-small-button" onClick={onFocusQuestion} aria-keyshortcuts="Control+K Meta+K">
        {datasetLoaded ? "Focus question" : "Focus upload"} <kbd>Ctrl / ⌘ K</kbd>
      </button>
      <Link to="/" className="workspace-icon-button shrink-0" aria-label="Home" title="Home"><WorkspaceIcon name="home"/></Link>
      {isAuthConfigured && !loading && (user ? (
        <><Link to="/history" className="workspace-icon-button shrink-0" aria-label="Saved history" title="Saved history"><WorkspaceIcon name="history"/></Link><button onClick={signOut} className="workspace-small-button whitespace-nowrap">Sign out</button></>
      ) : <button onClick={signInWithGoogle} className="workspace-small-button whitespace-nowrap">Log in</button>)}
      <ThemeToggle/>
    </header>
  );
}
