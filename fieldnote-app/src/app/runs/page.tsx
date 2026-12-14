'use client';

/**
 * ============================================================================
 * Run History Route `/runs` (src/app/runs/page.tsx)
 * ============================================================================
 * ROUTING & STATE:
 *   - Reached from `Run history` or `LIVE` status links in `WorkspaceSidebar`
 *     and `ActivityRail`.
 *   - Consolidates activity run logs across all folders in `WorkspaceContext`.
 * ============================================================================
 */

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { ActivityCard } from '@/components/folder/ActivityCard';

export default function RunsPage() {
  const { folders } = useWorkspace();
  const allActivities = Object.values(folders).flatMap((f) => f.activities);

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      <header className="shrink-0">
        <p className="text-[10px] font-semibold tracking-[0.08em] text-[#8E939E] uppercase">
          FIELDNOTE / WORKSPACE
        </p>
        <h1 className="text-[28px] font-bold text-[#151619] tracking-[-0.025em] leading-tight mt-0.5">
          Run history
        </h1>
        <p className="text-[12.5px] text-[#7D828D] mt-0.5">
          12 running · 41 queued · 2 failed today
        </p>
      </header>

      <ActivityCard activities={allActivities} />
    </div>
  );
}
