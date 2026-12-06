'use client';

/**
 * ============================================================================
 * Overview Route `/overview` (src/app/overview/page.tsx)
 * ============================================================================
 * ROUTING & STATE:
 *   - Reached from `Overview` in `WorkspaceSidebar` or `ActivityRail`.
 *   - Aggregates live counts across all folders from `useWorkspace()`.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import { Folder } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

export default function OverviewPage() {
  const { folders, totalWorkflowCount, pendingApprovalCount } = useWorkspace();

  return (
    <div className="flex flex-col gap-5">
      <header>
        <p className="text-[10px] font-semibold tracking-[0.08em] text-[#8E939E] uppercase">
          FIELDNOTE / WORKSPACE
        </p>
        <h1 className="text-[28px] font-bold text-[#151619] tracking-[-0.025em] leading-tight mt-0.5">
          Overview
        </h1>
        <p className="text-[12.5px] text-[#7D828D] mt-0.5">
          Ops workspace · {totalWorkflowCount} workflows · {pendingApprovalCount}{' '}
          pending approvals
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#EAECEF] rounded-[20px] p-5 fn-card-shadow">
          <p className="text-[11px] font-semibold text-[#8B909A] uppercase tracking-wider">
            Total workflows
          </p>
          <p className="text-2xl font-bold text-[#151619] mt-1 tabular-nums">
            {totalWorkflowCount}
          </p>
        </div>
        <div className="bg-white border border-[#EAECEF] rounded-[20px] p-5 fn-card-shadow">
          <p className="text-[11px] font-semibold text-[#8B909A] uppercase tracking-wider">
            Running live
          </p>
          <p className="text-2xl font-bold text-[#151619] mt-1 tabular-nums">
            12
          </p>
        </div>
        <div className="bg-white border border-[#EAECEF] rounded-[20px] p-5 fn-card-shadow">
          <p className="text-[11px] font-semibold text-[#8B909A] uppercase tracking-wider">
            Pending approvals
          </p>
          <p className="text-2xl font-bold text-[#151619] mt-1 tabular-nums">
            {pendingApprovalCount}
          </p>
        </div>
      </div>

      <section className="bg-white border border-[#EAECEF] rounded-[20px] p-5 fn-card-shadow">
        <h2 className="text-[14.5px] font-semibold text-[#151619] mb-3">
          Workspace folders
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {Object.values(folders).map((folder) => (
            <Link
              key={folder.id}
              href={`/folders/${folder.id}`}
              className="bg-[#FAFBFD] hover:bg-white border border-[#EAECEF] rounded-[16px] p-4 fn-subcard-shadow transition-all flex items-center justify-between"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[#151619]">
                <Folder className="w-4 h-4 text-[#5C616D]" />
                {folder.name}
              </span>
              <span className="w-5 h-5 rounded-full bg-[#C8F64B] text-[#151619] text-[10.5px] font-semibold flex items-center justify-center tabular-nums">
                {folder.workflows.length}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
