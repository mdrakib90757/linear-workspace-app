'use client';

/**
 * ============================================================================
 * Workflows Directory Route `/workflows` (src/app/workflows/page.tsx)
 * ============================================================================
 * ROUTING & STATE:
 *   - Reached from `Workflows` in `WorkspaceSidebar`, `Open in Workflows →` in
 *     `WorkflowsCard`, or `ActivityRail`.
 *   - Aggregates workflows across every folder from `WorkspaceContext` and
 *     reuses `<WorkflowsCard />` for visual consistency.
 * ============================================================================
 */

import React from 'react';
import { Plus } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { WorkflowsCard } from '@/components/folder/WorkflowsCard';

export default function WorkflowsPage() {
  const { folders, openNewWorkflowModal } = useWorkspace();
  const allWorkflows = Object.values(folders).flatMap((f) => f.workflows);

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      <header className="flex items-end justify-between gap-4 shrink-0">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.08em] text-[#8E939E] uppercase">
            FIELDNOTE / WORKSPACE
          </p>
          <h1 className="text-[28px] font-bold text-[#151619] tracking-[-0.025em] leading-tight mt-0.5">
            Workflows
          </h1>
          <p className="text-[12.5px] text-[#7D828D] mt-0.5">
            {allWorkflows.length} active automations across all folders
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewWorkflowModal('finance')}
          className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[12.5px] font-medium px-4 py-2 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
          <span>New workflow</span>
        </button>
      </header>

      <WorkflowsCard workflows={allWorkflows} />
    </div>
  );
}
