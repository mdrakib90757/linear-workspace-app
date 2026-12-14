'use client';

/**
 * ============================================================================
 * Approvals Queue Route `/approvals` (src/app/approvals/page.tsx)
 * ============================================================================
 * ROUTING & STATE:
 *   - Reached from `Approvals` in `WorkspaceSidebar` or `ActivityRail`.
 *   - Calls `resolveApproval()` in `WorkspaceContext`, which live-updates the
 *     lime-green pending count badge (`3`) in `WorkspaceSidebar` and the dot
 *     indicator in `ActivityRail`.
 * ============================================================================
 */

import React from 'react';
import { Check, X } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

export default function ApprovalsPage() {
  const { approvals, pendingApprovalCount, resolveApproval } = useWorkspace();

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      <header className="shrink-0">
        <p className="text-[10px] font-semibold tracking-[0.08em] text-[#8E939E] uppercase">
          FIELDNOTE / WORKSPACE
        </p>
        <h1 className="text-[28px] font-bold text-[#151619] tracking-[-0.025em] leading-tight mt-0.5">
          Approvals
        </h1>
        <p className="text-[12.5px] text-[#7D828D] mt-0.5">
          {pendingApprovalCount} pending reviews · Ops workspace
        </p>
      </header>

      <section className="bg-white border border-[#EAECEF] rounded-[20px] p-5 fn-card-shadow flex-1 min-h-0 flex flex-col">
        <div className="divide-y divide-[#F1F2F5] flex-1 min-h-0 overflow-y-auto pr-1">
          {approvals.map((item) => (
          <div
            key={item.id}
            className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-semibold text-[#151619]">
                  {item.workflowName}
                </span>
                <span className="text-[11px] text-[#8B909A] bg-[#F4F5F7] px-2 py-0.5 rounded-full">
                  {item.folder}
                </span>
              </div>
              <p className="text-[12.5px] text-[#5C616D] mt-0.5">
                {item.summary}
              </p>
              <p className="text-[11px] text-[#8B909A] mt-0.5">
                Requested by {item.requestedBy} · {item.requestedAt}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {item.status === 'pending' ? (
                <>
                  <button
                    type="button"
                    onClick={() => resolveApproval(item.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#E4E6EB] text-[12px] font-medium text-[#5C616D] hover:bg-[#F5F6F8] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveApproval(item.id, 'approved')}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#151619] text-white text-[12px] font-medium hover:bg-[#25272C] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-[#C8F64B]" />
                    Approve
                  </button>
                </>
              ) : (
                <span
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium capitalize ${
                    item.status === 'approved'
                      ? 'bg-[#F3FCE8] text-[#4C7A14] border border-[#DCF2C2]'
                      : 'bg-[#FDF2F1] text-[#C83E31] border border-[#F7D9D5]'
                  }`}
                >
                  {item.status}
                </span>
              )}
            </div>
          </div>
        ))}
        </div>
      </section>
    </div>
  );
}
