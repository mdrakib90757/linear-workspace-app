'use client';

/**
 * ============================================================================
 * Application Shell (src/components/layout/AppShell.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted inside `src/app/layout.tsx` wrapping `{children}`.
 * WHY USED:
 *   - Provides the persistent 3-column Fieldnote desktop frame:
 *       1. `ActivityRail` (leftmost 3-pill utility/telemetry rail)
 *       2. `WorkspaceSidebar` (workspace navigation & folder tree)
 *       3. Main rounded `#F6F7F9` content surface where Next.js App Router
 *          pages (`children`) render without unmounting the chrome.
 *   - Also mounts global modals (`CommandSearchModal`, `NewWorkflowModal`,
 *     `ShareModal`) once at the shell level.
 * ============================================================================
 */

import React, { Suspense } from 'react';
import { ActivityRail } from './ActivityRail';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { CommandSearchModal } from '@/components/modals/CommandSearchModal';
import { NewWorkflowModal } from '@/components/modals/NewWorkflowModal';
import { ShareModal } from '@/components/modals/ShareModal';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden w-full bg-[#E7E8EC] p-3 md:p-5 flex">
      <div className="w-full flex gap-3 items-stretch min-h-0">
        {/* Column 1: Narrow Telemetry & Quick-Switch Rail */}
        <Suspense fallback={<div className="hidden md:block w-[72px] shrink-0" />}>
          <ActivityRail />
        </Suspense>

        {/* Column 2: Workspace Sidebar */}
        <Suspense
          fallback={
            <div className="w-[272px] shrink-0 bg-[#F1F2F4] rounded-[26px] border border-[#E8EAEE]" />
          }
        >
          <WorkspaceSidebar />
        </Suspense>

        {/* Column 3: Main Content Container (fixed frame; lists scroll inside their cards) */}
        <main className="flex-1 min-w-0 min-h-0 bg-[#F6F7F9] border border-[#E7E9EE] rounded-[28px] p-5 md:p-6 fn-shell-shadow overflow-hidden flex flex-col">
          <Suspense fallback={null}>{children}</Suspense>
        </main>
      </div>

      {/* Global Interactive Modals */}
      <CommandSearchModal />
      <NewWorkflowModal />
      <ShareModal />
    </div>
  );
}
