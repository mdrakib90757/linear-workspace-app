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
    <div className="min-h-screen w-full bg-[#E7E8EC] p-3 md:p-4 flex justify-center">
      <div className="w-full max-w-[1400px] flex gap-3 items-stretch">
        {/* Column 1: Narrow Telemetry & Quick-Switch Rail */}
        <Suspense fallback={<div className="hidden md:block w-[48px] shrink-0" />}>
          <ActivityRail />
        </Suspense>

        {/* Column 2: Workspace Sidebar */}
        <Suspense
          fallback={
            <div className="w-[224px] shrink-0 bg-[#F8F9FB] rounded-[24px] border border-[#E7E9EE]" />
          }
        >
          <WorkspaceSidebar />
        </Suspense>

        {/* Column 3: Main Content Container */}
        <main className="flex-1 min-w-0 bg-[#F6F7F9] border border-[#E7E9EE] rounded-[26px] p-5 md:p-6 fn-shell-shadow overflow-x-hidden">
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
