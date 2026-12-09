'use client';

/**
 * ============================================================================
 * Leftmost Activity & Telemetry Rail (src/components/layout/ActivityRail.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered inside `AppShell.tsx` as the far-left vertical column on every page.
 * WHY USED:
 *   - Mirrors the 3-pill hardware-console aesthetic of Fieldnote:
 *       1. Dark quick-action & route switcher pill (with lime-green active bar)
 *       2. 24H global run telemetry sparkline pill
 *       3. Vertical `FIELDNOTE · OPS CONSOLE` brand pill + settings trigger
 * ROUTING:
 *   - Uses Next.js `<Link>` + `usePathname()` to highlight and navigate between
 *     `/overview`, `/workflows`, `/approvals`, `/runs`, and `/folders/finance`.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Clock,
  Folder,
  LayoutGrid,
  Plug,
  SlidersHorizontal,
  Sparkles,
  Waypoints,
} from 'lucide-react';
import { RAIL_24H_TICKS } from '@/data/mockWorkspace';
import { useWorkspace } from '@/context/WorkspaceContext';

export function ActivityRail() {
  const pathname = usePathname();
  const { pendingApprovalCount, openNewWorkflowModal, setSearchOpen } =
    useWorkspace();

  const isOverview = pathname === '/overview' || pathname === '/';
  const isWorkflows = pathname === '/workflows';
  const isApprovals = pathname === '/approvals';
  const isRuns = pathname === '/runs';
  const isFolders = pathname.startsWith('/folders');

  return (
    <aside
      aria-label="Console utility rail"
      className="hidden md:flex flex-col items-center gap-2.5 w-[72px] shrink-0 select-none"
    >
      {/* 1. Top Dark Navigation Pill */}
      <div className="w-full bg-[#151619] rounded-[26px] py-4 px-2 flex flex-col items-center gap-2.5 fn-dark-rail-shadow border border-white/5">
        {/* Top quick-create button */}
        <button
          type="button"
          onClick={() => openNewWorkflowModal('finance')}
          title="Quick create workflow"
          className="w-9 h-9 rounded-full bg-[#24262B] hover:bg-[#2F3239] text-[#A2A7B2] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <span className="text-base leading-none font-light">+</span>
        </button>

        <div className="w-6 h-px bg-white/10 my-1" />

        {/* Overview */}
        <RailIconLink
          href="/overview"
          active={isOverview}
          label="Overview"
          icon={<LayoutGrid className="w-4 h-4" strokeWidth={1.75} />}
        />

        {/* Workflows / Active Folder Console indicator */}
        <RailIconLink
          href="/workflows"
          active={isWorkflows || isFolders}
          label="Workflows"
          icon={<Waypoints className="w-4 h-4" strokeWidth={1.75} />}
        />

        {/* Approvals with live lime notification dot */}
        <RailIconLink
          href="/approvals"
          active={isApprovals}
          label="Approvals"
          badgeDot={pendingApprovalCount > 0}
          icon={
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="8" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          }
        />

        {/* Run history */}
        <RailIconLink
          href="/runs"
          active={isRuns}
          label="Run history"
          icon={<Clock className="w-4 h-4" strokeWidth={1.75} />}
        />

        {/* Folders */}
        <RailIconLink
          href="/folders/finance"
          active={false}
          label="Folders"
          icon={<Folder className="w-4 h-4" strokeWidth={1.75} />}
        />

        {/* Integrations / Command Search */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          title="Search integrations & commands (⌘K)"
          className="w-10 h-10 rounded-[13px] text-[#7D828E] hover:text-white hover:bg-[#23252A] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Plug className="w-[17px] h-[17px]" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          title="Fieldnote AI Assistant / Quick Command"
          className="w-10 h-10 rounded-[13px] text-[#7D828E] hover:text-[#B7F32B] hover:bg-[#23252A] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* 2. Middle 24H Telemetry Sparkline Pill */}
      <div
        title="24-hour workspace execution telemetry"
        className="w-full bg-[#F8F9FB] border border-[#E7E9EE] rounded-[26px] py-4 px-2 flex flex-col items-center gap-2.5 fn-shell-shadow"
      >
        <span className="text-[9.5px] font-semibold tracking-wider text-[#8B909A]">
          24H
        </span>
        <div className="flex flex-col items-center gap-[3px]">
          {RAIL_24H_TICKS.map((tick, idx) => {
            const colorClass =
              tick === 'success'
                ? 'bg-[#1D1F23]'
                : tick === 'slow'
                  ? 'bg-[#E85A34]'
                  : 'bg-[#D6D9E0]';
            return (
              <span
                key={idx}
                className={`block w-[14px] h-[2.5px] rounded-full ${colorClass}`}
              />
            );
          })}
        </div>
      </div>

      {/* 3. Bottom Rotated Brand Pill + Dark Settings Button */}
      <div className="w-full flex-1 min-h-[190px] bg-[#F8F9FB] border border-[#E7E9EE] rounded-[26px] p-2 flex flex-col items-center justify-between fn-shell-shadow">
        <div className="flex-1 flex items-center justify-center overflow-hidden py-3">
          <span className="-rotate-90 whitespace-nowrap text-[9.5px] font-medium tracking-[0.24em] text-[#8E939E] uppercase">
            FIELDNOTE · OPS CONSOLE
          </span>
        </div>

        <Link
          href="/overview"
          title="Console settings & overview"
          className="w-10 h-10 rounded-[15px] bg-[#16171A] hover:bg-[#26282E] text-white flex items-center justify-center transition-colors"
        >
          <SlidersHorizontal className="w-[17px] h-[17px]" strokeWidth={1.75} />
        </Link>
      </div>
    </aside>
  );
}

interface RailIconLinkProps {
  href: string;
  active: boolean;
  label: string;
  icon: React.ReactNode;
  badgeDot?: boolean;
}

function RailIconLink({
  href,
  active,
  label,
  icon,
  badgeDot,
}: RailIconLinkProps) {
  return (
    <Link
      href={href}
      title={label}
      className={`relative w-10 h-10 rounded-[13px] flex items-center justify-center transition-colors ${
        active
          ? 'bg-[#292B31] text-white'
          : 'text-[#848994] hover:text-white hover:bg-[#23252A]'
      }`}
    >
      {/* Lime-green active indicator bar on the left edge */}
      {active && (
        <span className="absolute -left-[7px] top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[#B7F32B]" />
      )}
      {icon}
      {badgeDot && (
        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#B7F32B]" />
      )}
    </Link>
  );
}
