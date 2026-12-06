'use client';

/**
 * ============================================================================
 * New Workflow Modal (src/components/modals/NewWorkflowModal.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted globally inside `AppShell.tsx`.
 *   - Triggered by `+ New workflow` in `FolderDashboard.tsx`, `+` in
 *     `WorkspaceSidebar.tsx`, or `+` in `ActivityRail.tsx`.
 * STATE MANAGEMENT:
 *   - Submits directly to `addWorkflow()` in `WorkspaceContext.tsx`, which
 *     prepends the new workflow to the chosen folder and logs an Activity item.
 *   - Uses custom rounded `RoundedSelect` popups instead of native `<select>`
 *     so both the trigger field and the dropdown popup menu share Fieldnote's
 *     rounded corners (`rounded-[14px]`) and soft bottom elevation shadow.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { WorkflowIconType } from '@/types/fieldnote';

interface SelectOption {
  value: string;
  label: string;
}

const ICON_OPTIONS: SelectOption[] = [
  { value: 'document', label: 'Document' },
  { value: 'refresh', label: 'Sync / Refresh' },
  { value: 'download', label: 'Export' },
  { value: 'card', label: 'Card / Expense' },
];

export function NewWorkflowModal() {
  const {
    isNewWorkflowOpen,
    newWorkflowDefaultFolder,
    closeNewWorkflowModal,
    folders,
    addWorkflow,
  } = useWorkspace();

  const [name, setName] = useState('');
  const [source, setSource] = useState('stripe');
  const [target, setTarget] = useState('netsuite');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [iconType, setIconType] = useState<WorkflowIconType>('document');

  if (!isNewWorkflowOpen) return null;

  const folderId = selectedFolderId ?? newWorkflowDefaultFolder;
  const folderOptions: SelectOption[] = Object.values(folders).map((f) => ({
    value: f.id,
    label: f.name,
  }));

  const handleClose = () => {
    setSelectedFolderId(null);
    closeNewWorkflowModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addWorkflow({ name, source, target, folderId, iconType });
    setName('');
    setSelectedFolderId(null);
    closeNewWorkflowModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E6E8EE] rounded-[20px] p-5 fn-shell-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[15px] font-semibold text-[#151619]">
            New workflow
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="text-[#8B909A] hover:text-[#151619] p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-[#7D828D] uppercase tracking-wider mb-1">
              Workflow name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Daily revenue close"
              className="w-full rounded-xl border border-[#E2E4E9] px-3 py-2 text-[13px] text-[#151619] outline-none focus:border-[#151619]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#7D828D] uppercase tracking-wider mb-1">
                Source
              </label>
              <input
                type="text"
                required
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full rounded-xl border border-[#E2E4E9] px-3 py-2 text-[13px] text-[#151619] outline-none focus:border-[#151619]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#7D828D] uppercase tracking-wider mb-1">
                Target
              </label>
              <input
                type="text"
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="w-full rounded-xl border border-[#E2E4E9] px-3 py-2 text-[13px] text-[#151619] outline-none focus:border-[#151619]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#7D828D] uppercase tracking-wider mb-1">
                Folder
              </label>
              <RoundedSelect
                value={folderId}
                options={folderOptions}
                onChange={(val) => setSelectedFolderId(val)}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#7D828D] uppercase tracking-wider mb-1">
                Icon
              </label>
              <RoundedSelect
                value={iconType}
                options={ICON_OPTIONS}
                onChange={(val) => setIconType(val as WorkflowIconType)}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 rounded-full border border-[#E4E6EB] text-[12.5px] font-medium text-[#494E59] hover:bg-[#F5F6F8] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#151619] text-white text-[12.5px] font-medium hover:bg-[#25272C] cursor-pointer"
            >
              Create workflow
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Custom rounded dropdown component so the popup menu itself has matching
 * rounded corners (`rounded-[14px]`), soft card shadow, and Fieldnote styling.
 */
function RoundedSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`w-full flex items-center justify-between rounded-xl border px-3 py-2 text-[13px] text-[#151619] bg-white outline-none transition-colors cursor-pointer ${
          open ? 'border-[#151619]' : 'border-[#E2E4E9] hover:border-[#CFD3DB]'
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#7D828D] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 bg-white border border-[#E4E6EB] rounded-[14px] p-1.5 fn-card-shadow max-h-56 overflow-y-auto flex flex-col gap-0.5"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[10px] text-[12.5px] text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#151619] text-white font-medium'
                      : 'text-[#3B3F48] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#C8F64B] shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
