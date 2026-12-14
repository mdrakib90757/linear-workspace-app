'use client';

/**
 * ============================================================================
 * Application Shell (src/components/layout/AppShell.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted inside `src/app/layout.tsx` wrapping `{children}`.
 * WHY USED:
 *   - Provides the persistent 3-column Fieldnote desktop frame (`ActivityRail`,
 *     `WorkspaceSidebar`, `#F6F7F9` main container) with fixed viewport framing
 *     so lists scroll cleanly inside their cards.
 *   - When on `/login` (or signed out), renders the centered SSO Auth flow
 *     without the workspace chrome.
 *   - Also mounts global modals and the live `ToastViewport`.
 * ============================================================================
 */

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { ActivityRail } from './ActivityRail';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { CommandSearchModal } from '@/components/modals/CommandSearchModal';
import { NewWorkflowModal } from '@/components/modals/NewWorkflowModal';
import { ShareModal } from '@/components/modals/ShareModal';
import { useWorkspace } from '@/context/WorkspaceContext';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#E7E8EC]" />}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toasts } = useWorkspace();
  const isLoginRoute = pathname === '/login';

  if (isLoginRoute) {
    return (
      <div className="relative min-h-screen w-full bg-[#E7E8EC] flex items-center justify-center p-4 overflow-hidden">
        {children}
        <ToastViewport toasts={toasts} />
      </div>
    );
  }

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
      <ToastViewport toasts={toasts} />
    </div>
  );
}

function ToastViewport({
  toasts,
}: {
  toasts: { id: number; message: string; tone: 'success' | 'info' | 'warning' }[];
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="fn-toast-in pointer-events-auto flex items-center gap-2.5 bg-[#151619] text-white text-[12.5px] font-semibold px-4 py-2.5 rounded-full fn-dark-rail-shadow border border-white/10"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#C8F64B] shrink-0" />
          )}
          {toast.tone === 'info' && (
            <Info className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          )}
          {toast.tone === 'warning' && (
            <AlertTriangle className="w-4 h-4 text-[#E85A34] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
