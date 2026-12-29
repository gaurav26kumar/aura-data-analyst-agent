import { useRef } from "react";
import { PROVIDER_OPTIONS, type ProviderId } from "../lib/providers";
import { WorkspaceIcon } from "./WorkspaceIcon";

interface ProviderSelectorProps {
  value: ProviderId;
  onChange: (provider: ProviderId) => void;
  disabled?: boolean;
}

export function ProviderSelector({ value, onChange, disabled = false }: ProviderSelectorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = PROVIDER_OPTIONS.find((p) => p.id === value) ?? PROVIDER_OPTIONS[0];

  return (
    <>
      <button type="button" aria-label="Model" aria-haspopup="dialog" disabled={disabled}
        onClick={() => dialog.current?.showModal()} className="model-trigger">
        <span className="model-monogram">{selected.label.slice(0, 1)}</span>
        <span className="min-w-0"><strong className="font-medium text-xs">{selected.label}</strong><span className="text-[11px] text-[var(--color-text-muted)] ml-2 hidden sm:inline">{selected.model}</span></span>
        <WorkspaceIcon name="chevron" className="model-chevron" width={13} height={13}/>
      </button>
      <dialog ref={dialog} className="model-dialog" aria-label="Select model">
        <header><h2>Select model</h2><button type="button" className="workspace-icon-button" aria-label="Close model picker" onClick={() => dialog.current?.close()}><WorkspaceIcon name="close"/></button></header>
        <div role="group" aria-label="Available models" className="model-choices">
          {PROVIDER_OPTIONS.map((option) => (
            <button type="button" key={option.id} aria-pressed={option.id === value} disabled={disabled} className="model-option"
              onClick={() => { onChange(option.id); dialog.current?.close(); }}>
              <span className="model-monogram">{option.label.slice(0, 1)}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{option.label}</span><span className="block text-[11px] text-[var(--color-text-muted)] break-all">{option.model}</span></span>
              {option.id === value ? <WorkspaceIcon name="check" width={16} height={16} className="shrink-0 text-[var(--color-accent)]"/> : <span className="text-[10px] text-[var(--color-text-muted)]">{option.tag}</span>}
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
