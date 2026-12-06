'use client';

/**
 * ============================================================================
 * About This Folder Card (src/components/folder/AboutFolderCard.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered in the right column of `FolderDashboard.tsx`.
 * WHY USED:
 *   - Presents key reliability telemetry (`Runs this week`, `Success rate`,
 *     `Median run`, `Created`) and folder access control (`PEOPLE`).
 * STATE MANAGEMENT:
 *   - Clicking any person card cycles or selects their role (`Owner`, `Editor`,
 *     `Viewer`) via `updatePersonRole` from `WorkspaceContext`, demonstrating
 *     live interactive state updates.
 * ============================================================================
 */

import React from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { FolderStats, PersonItem, PersonRole } from '@/types/fieldnote';
import { useWorkspace } from '@/context/WorkspaceContext';

interface AboutFolderCardProps {
  folderId: string;
  stats: FolderStats;
  people: PersonItem[];
}

const ROLE_ORDER: PersonRole[] = ['Owner', 'Editor', 'Viewer'];

export function AboutFolderCard({
  folderId,
  stats,
  people,
}: AboutFolderCardProps) {
  const { updatePersonRole } = useWorkspace();

  const cycleRole = (person: PersonItem) => {
    const currentIndex = ROLE_ORDER.indexOf(person.role);
    const nextRole = ROLE_ORDER[(currentIndex + 1) % ROLE_ORDER.length];
    updatePersonRole(folderId, person.id, nextRole);
  };

  return (
    <aside className="bg-white border border-[#EAECEF] rounded-[20px] px-5 py-4 fn-card-shadow flex flex-col h-full">
      <h2 className="text-[14.5px] font-semibold text-[#151619] tracking-[-0.01em] mb-4">
        About this folder
      </h2>

      {/* Key-Value Telemetry List */}
      <dl className="flex flex-col gap-3 text-[12.5px]">
        <div className="flex items-center justify-between">
          <dt className="text-[#8B909A]">Runs this week</dt>
          <dd className="font-semibold text-[#151619] tabular-nums">
            {stats.runsThisWeek}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#8B909A]">Success rate</dt>
          <dd className="font-semibold text-[#151619] tabular-nums">
            {stats.successRate}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#8B909A]">Median run</dt>
          <dd className="font-semibold text-[#151619] tabular-nums">
            {stats.medianRun}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-[#8B909A]">Created</dt>
          <dd className="font-semibold text-[#151619]">{stats.created}</dd>
        </div>
      </dl>

      <div className="h-px bg-[#F0F1F4] my-4" />

      {/* PEOPLE Section */}
      <p className="text-[10px] font-semibold tracking-[0.07em] text-[#969BA5] uppercase mb-2.5">
        People
      </p>

      <div className="flex flex-col gap-2.5">
        {people.map((person) => (
          <button
            key={person.id}
            type="button"
            onClick={() => cycleRole(person)}
            title="Click to cycle permission role (Owner / Editor / Viewer)"
            className="w-full text-left bg-[#FAFBFD] hover:bg-white border border-[#EAECEF] hover:border-[#DCDFE6] rounded-[14px] px-3 py-2.5 flex items-center justify-between fn-subcard-shadow transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#ECEEF2] text-[#494E59] text-[10.5px] font-semibold flex items-center justify-center shrink-0">
                {person.initials}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[12.5px] font-semibold text-[#151619] leading-tight truncate">
                  {person.name}
                </span>
                <span className="text-[11px] text-[#8B909A] leading-tight mt-0.5 truncate">
                  {person.role} · {person.team}
                </span>
              </div>
            </div>
            <ChevronsUpDown className="w-3.5 h-3.5 text-[#989DA7] shrink-0" />
          </button>
        ))}
      </div>
    </aside>
  );
}
