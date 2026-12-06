'use client';

/**
 * ============================================================================
 * Share Folder Modal (src/components/modals/ShareModal.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted globally inside `AppShell.tsx`.
 *   - Triggered by clicking the `Share` pill button in `FolderDashboard.tsx`.
 * ============================================================================
 */

import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

export function ShareModal() {
  const { isShareOpen, shareFolderId, closeShareModal, folders } =
    useWorkspace();
  const [copied, setCopied] = useState(false);

  if (!isShareOpen) return null;

  const folder = folders[shareFolderId];
  const shareUrl = `https://fieldnote.ops/folders/${shareFolderId}`;

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={closeShareModal}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E6E8EE] rounded-[20px] p-5 fn-shell-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-semibold text-[#151619]">
            Share {folder?.name ?? 'Folder'}
          </h2>
          <button
            type="button"
            onClick={closeShareModal}
            className="text-[#8B909A] hover:text-[#151619] p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[12.5px] text-[#7D828D] mb-4">
          Anyone in Ops workspace with folder access can inspect runs and
          workflow health.
        </p>

        <div className="flex items-center gap-2 bg-[#F5F6F8] border border-[#E5E7EC] rounded-xl p-1.5 pl-3">
          <span className="flex-1 text-[12px] text-[#494E59] truncate font-mono">
            {shareUrl}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 bg-[#151619] text-white text-[11.5px] font-medium px-3 py-1.5 rounded-lg cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#C8F64B]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
