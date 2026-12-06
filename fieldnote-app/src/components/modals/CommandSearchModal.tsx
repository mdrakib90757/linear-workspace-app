'use client';

/**
 * ============================================================================
 * Command Search Modal (src/components/modals/CommandSearchModal.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted globally inside `AppShell.tsx`.
 *   - Triggered by clicking `Search ⌘K` in `WorkspaceSidebar.tsx`, the Plug/
 *     Sparkle buttons in `ActivityRail.tsx`, or pressing `Cmd+K` / `Ctrl+K`.
 * ROUTING:
 *   - Uses Next.js `useRouter().push()` to navigate directly to selected
 *     folders (`/folders/[id]`) or `/workflows`.
 * ============================================================================
 */

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Folder, Search, Waypoints, X } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

export function CommandSearchModal() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen, folders } = useWorkspace();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const folderMatches = Object.values(folders).filter(
      (f) => !q || f.name.toLowerCase().includes(q)
    );
    const workflowMatches = Object.values(folders)
      .flatMap((f) => f.workflows)
      .filter(
        (w) =>
          !q ||
          w.name.toLowerCase().includes(q) ||
          w.source.toLowerCase().includes(q) ||
          w.target.toLowerCase().includes(q)
      );
    return { folderMatches, workflowMatches };
  }, [folders, query]);

  if (!isSearchOpen) return null;

  const navigateTo = (href: string) => {
    setSearchOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] flex items-start justify-center pt-24 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-lg bg-white border border-[#E6E8EE] rounded-[20px] fn-shell-shadow overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[#F0F1F4]">
          <Search className="w-4 h-4 text-[#8B909A]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search folders, workflows, or integrations..."
            className="flex-1 text-[13.5px] text-[#151619] placeholder:text-[#989DA7] outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="text-[#8B909A] hover:text-[#151619] p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-3">
          {results.folderMatches.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-[#989DA7] uppercase px-2.5 py-1">
                Folders
              </p>
              {results.folderMatches.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => navigateTo(`/folders/${folder.id}`)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#F5F6F8] text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#151619]">
                    <Folder className="w-3.5 h-3.5 text-[#6E737F]" />
                    {folder.name}
                  </span>
                  <span className="text-[11px] text-[#8B909A]">
                    {folder.workflows.length} workflows
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.workflowMatches.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-[#989DA7] uppercase px-2.5 py-1">
                Workflows
              </p>
              {results.workflowMatches.map((wf) => (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => navigateTo(`/folders/${wf.folderId}`)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#F5F6F8] text-left transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 text-[13px] font-medium text-[#151619]">
                    <Waypoints className="w-3.5 h-3.5 text-[#6E737F]" />
                    {wf.name}
                  </span>
                  <span className="text-[11px] text-[#8B909A]">
                    {wf.source} → {wf.target}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.folderMatches.length === 0 &&
            results.workflowMatches.length === 0 && (
              <p className="text-center text-[12.5px] text-[#8B909A] py-8">
                No matching folders or workflows found.
              </p>
            )}
        </div>
      </div>
    </div>
  );
}
