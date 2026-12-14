'use client';

/**
 * ============================================================================
 * Workspace Navigation Sidebar (src/components/layout/WorkspaceSidebar.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered inside `AppShell.tsx` as the second column on all routes.
 * WHY USED:
 *   - Houses workspace identity (`Fieldnote / Ops workspace`), global `⌘K`
 *     search trigger, primary route navigation (`WORKSPACE`), live execution
 *     counters (`LIVE`), hierarchical folder tree (`FOLDERS`), and active
 *     operator profile (`Dana Kim`).
 * ROUTING & STATE:
 *   - Uses Next.js `usePathname()` to determine which route or folder is active.
 *   - `/` maps to `finance` as the default active folder so the root URL
 *     renders the Finance workspace identically to `/folders/finance`.
 *   - Reads `totalWorkflowCount`, `pendingApprovalCount`, and modal triggers
 *     from `useWorkspace()`.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CheckCircle2,
  ChevronsUpDown,
  Clock,
  Folder,
  LayoutGrid,
  Plus,
  Search,
  Waypoints,
} from 'lucide-react';
import { SIDEBAR_FOLDERS } from '@/data/mockWorkspace';
import { useWorkspace } from '@/context/WorkspaceContext';

export function WorkspaceSidebar() {
  const pathname = usePathname();
  const {
    totalWorkflowCount,
    pendingApprovalCount,
    setSearchOpen,
    openNewWorkflowModal,
  } = useWorkspace();

  // Determine active folder ID from URL (`/folders/[folderId]`, defaulting `/` -> `finance`)
  const activeFolderId =
    pathname === '/'
      ? null
      : pathname.startsWith('/folders/')
        ? pathname.replace('/folders/', '')
        : null;

  return (
    <aside
      aria-label="Workspace navigation"
      className="w-[272px] shrink-0 bg-[#F1F2F4] border border-[#E8EAEE] rounded-[26px] p-4 flex flex-col justify-between fn-shell-shadow select-none"
    >
      <div className="flex flex-col gap-6">
        {/* Workspace Header Switcher */}
        <Link
          href="/folders/finance"
          className="flex items-center justify-between px-1 py-0.5 rounded-xl hover:bg-black/[0.03] transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[12px] bg-[#151619] text-white flex items-center justify-center font-semibold text-[15px] shadow-sm">
              F
            </div>
            <div className="flex flex-col">
              <span className="text-[14.5px] font-bold text-[#141518] leading-tight tracking-[-0.01em]">
                Fieldnote
              </span>
              <span className="text-[11.5px] font-medium text-[#737884] leading-tight mt-0.5">
                Ops workspace
              </span>
            </div>
          </div>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[#8E939E]" />
        </Link>

        {/* Global Search Trigger (⌘K) */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="w-full flex items-center justify-between bg-[#E9EAEE] hover:bg-[#E2E4E9] transition-colors rounded-[12px] px-3 py-2 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 text-[13px] font-medium text-[#737884]">
            <Search className="w-3.5 h-3.5 text-[#737884] shrink-0" strokeWidth={2} />
            <span>Search</span>
          </span>
          <kbd className="inline-flex items-center justify-center gap-[1px] h-[22px] min-w-[30px] px-1.5 rounded-[7px] bg-white border border-[#DFE2E8] shadow-[0_1px_2px_rgba(17,24,39,0.05)] text-[10.5px] font-semibold text-[#6C717D] leading-none shrink-0">
            <span>⌘</span>
            <span>K</span>
          </kbd>
        </button>

        {/* WORKSPACE Section */}
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.07em] text-[#8B909A] uppercase px-2 mb-2">
            Workspace
          </p>
          <nav className="flex flex-col gap-2.5">
            <SidebarNavLink
              href="/overview"
              active={pathname === '/' || pathname === '/overview'}
              icon={<LayoutGrid className="w-[15px] h-[15px]" strokeWidth={1.85} />}
              label="Overview"
            />
            <SidebarNavLink
              href="/workflows"
              active={pathname === '/workflows'}
              icon={<Waypoints className="w-[15px] h-[15px]" strokeWidth={1.85} />}
              label="Workflows"
              rightSlot={
                <span className="text-[11.5px] font-medium text-[#8B909A] tabular-nums">
                  {totalWorkflowCount}
                </span>
              }
            />
            <SidebarNavLink
              href="/approvals"
              active={pathname === '/approvals'}
              icon={<CheckCircle2 className="w-[15px] h-[15px]" strokeWidth={1.85} />}
              label="Approvals"
              rightSlot={
                pendingApprovalCount > 0 ? (
                  <span className="w-[19px] h-[19px] rounded-full bg-[#C8F64B] text-[#151619] text-[10.5px] font-semibold flex items-center justify-center tabular-nums">
                    {pendingApprovalCount}
                  </span>
                ) : null
              }
            />
            <SidebarNavLink
              href="/runs"
              active={pathname === '/runs'}
              icon={<Clock className="w-[15px] h-[15px]" strokeWidth={1.85} />}
              label="Run history"
            />
          </nav>
        </div>

        {/* LIVE Section */}
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.07em] text-[#8B909A] uppercase px-2 mb-2">
            Live
          </p>
          <div className="flex flex-col gap-1.5">
            <Link
              href="/runs"
              className="flex items-center justify-between px-2 py-2 rounded-[10px] hover:bg-black/[0.03] transition-colors"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[#1F2127]">
                <span className="w-2.5 h-2.5 rounded-full border-[2.5px] border-[#9CE02E] bg-[#ECFBCE] inline-block" />
                <span>Running</span>
              </span>
              <span className="text-[12px] font-semibold text-[#7A808C] tabular-nums">
                12
              </span>
            </Link>

            <Link
              href="/runs"
              className="flex items-center justify-between px-2 py-2 rounded-[10px] hover:bg-black/[0.03] transition-colors"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[#1F2127]">
                <span className="w-[9px] h-[9px] rotate-45 border-[1.6px] border-[#3B3F48] rounded-[1px] inline-block mx-[3px]" />
                <span>Queued</span>
              </span>
              <span className="text-[12px] font-semibold text-[#7A808C] tabular-nums">
                41
              </span>
            </Link>

            <Link
              href="/runs"
              className="flex items-center justify-between px-2 py-2 rounded-[10px] hover:bg-black/[0.03] transition-colors"
            >
              <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[#1F2127]">
                <span className="w-2 h-2 rounded-full bg-[#E24A3B] inline-block ml-[1px] mr-[1px]" />
                <span>Failed today</span>
              </span>
              <span className="text-[12px] font-semibold text-[#7A808C] tabular-nums">
                2
              </span>
            </Link>
          </div>
        </div>

        {/* FOLDERS Tree Section */}
        <div>
          <div className="flex items-center justify-between px-2 mb-2">
            <p className="text-[10.5px] font-bold tracking-[0.07em] text-[#8B909A] uppercase">
              Folders
            </p>
            <button
              type="button"
              onClick={() => openNewWorkflowModal(activeFolderId || 'finance')}
              title="New workflow in folder"
              className="text-[#8B909A] hover:text-[#151619] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {SIDEBAR_FOLDERS.map((folder) => {
              const isParentActive = activeFolderId === folder.id;
              const isChildActive = folder.children?.some(
                (child) => child.id === activeFolderId
              );
              const showChildren =
                folder.children && folder.children.length > 0;

              return (
                <div key={folder.id} className="flex flex-col">
                  <Link
                    href={`/folders/${folder.id}`}
                    className={`flex items-center justify-between px-2.5 py-2.5 rounded-xl transition-all ${
                      isParentActive
                        ? 'bg-white border border-[#E6E8EE] fn-subcard-shadow text-[#151619] font-semibold'
                        : isChildActive
                          ? 'bg-white/70 border border-[#ECEEF2] text-[#151619] font-medium'
                          : 'text-[#3B3F48] hover:bg-black/[0.03]'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-[13px]">
                      <Folder
                        className={`w-3.5 h-3.5 ${
                          isParentActive ? 'text-[#141518]' : 'text-[#5C616D]'
                        }`}
                        strokeWidth={2}
                      />
                      <span className={isParentActive ? 'font-bold' : 'font-semibold'}>
                        {folder.name}
                      </span>
                    </span>
                    <span className="text-[12px] font-semibold text-[#7A808C] tabular-nums">
                      {folder.count}
                    </span>
                  </Link>

                  {/* Nested Subfolder Tree */}
                  {showChildren && (
                    <div className="ml-4 pl-3 mt-1 mb-1 border-l border-[#E2E4E9] flex flex-col gap-1">
                      {folder.children!.map((child) => {
                        const childActive = activeFolderId === child.id;
                        return (
                          <Link
                            key={child.id}
                            href={`/folders/${child.id}`}
                            className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-[12.5px] transition-colors ${
                              childActive
                                ? 'bg-white border border-[#E6E8EE] fn-subcard-shadow text-[#141518] font-bold'
                                : 'text-[#262930] font-semibold hover:bg-black/[0.03]'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <Folder
                                className="w-3 h-3 text-[#7D828D] shrink-0"
                                strokeWidth={1.75}
                              />
                              <span className="truncate">{child.name}</span>
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              {child.hasAlert && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E24A3B]" />
                              )}
                              <span className="text-[11px] text-[#8B909A] tabular-nums">
                                {child.count}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom User Card */}
      <div className="mt-4 pt-1">
        <div className="bg-white border border-[#E7E9EE] rounded-[15px] px-3 py-2.5 flex items-center justify-between fn-subcard-shadow">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#ECEEF2] text-[#494E59] text-[11px] font-semibold flex items-center justify-center">
              DK
            </div>
            <div className="flex flex-col">
              <span className="text-[13px] font-bold text-[#141518] leading-tight">
                Dana Kim
              </span>
              <span className="text-[11px] font-medium text-[#737884] leading-tight mt-0.5">
                Ops lead
              </span>
            </div>
          </div>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[#989DA7]" />
        </div>
      </div>
    </aside>
  );
}

interface SidebarNavLinkProps {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  label: string;
  rightSlot?: React.ReactNode;
}

function SidebarNavLink({
  href,
  active,
  icon,
  label,
  rightSlot,
}: SidebarNavLinkProps) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-between px-2.5 py-2.5 rounded-[11px] text-[13px] transition-colors ${
        active
          ? 'bg-white border border-[#E6E8EE] fn-subcard-shadow text-[#141518] font-bold'
          : 'text-[#1F2127] font-semibold hover:bg-black/[0.03]'
      }`}
    >
      <span className="flex items-center gap-2.5">
        <span className={active ? 'text-[#141518]' : 'text-[#5C616D]'}>
          {icon}
        </span>
        <span>{label}</span>
      </span>
      {rightSlot}
    </Link>
  );
}
