'use client';

/**
 * ============================================================================
 * Overview — Ops Console landing page (src/app/overview/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered at `/` (via `src/app/page.tsx`) and `/overview`.
 * WHY USED:
 *   - Recreates the Fieldnote "Overview" surface: today's run telemetry,
 *     the 24-hour dot-matrix execution chart, the workflow health table,
 *     and the pending approvals queue ("Needs you").
 * NOTES:
 *   - Client component because the range/view toggles and approval actions
 *     are interactive. Shared approval state comes from `useWorkspace()`.
 * ============================================================================
 */

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  CircleDot,
  Clock3,
  Download,
  FileText,
  KeyRound,
  Pause,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

type RangeKey = 'today' | '7d' | '30d';
type ChartDot = 'done' | 'failed' | 'slow' | 'future';
type BarState = 'done' | 'idle' | 'failed' | 'accent';

const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
];

export default function OverviewPage() {
  const {
    approvals,
    pendingApprovalCount,
    openNewWorkflowModal,
    resolveApproval,
  } = useWorkspace();

  const pending = approvals.filter((item) => item.status === 'pending');
  const [range, setRange] = useState<RangeKey>('today');
  const [view, setView] = useState<'grid' | 'list' | 'chart'>('grid');

  return (
    <div className="flex flex-col gap-7">
      {/* ------------------------------------------------------------------ */}
      {/* Page header                                                        */}
      {/* ------------------------------------------------------------------ */}
      <header className="flex items-end justify-between gap-6">
        <div>
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#9297A1]">
            FIELDNOTE / OVERVIEW
          </p>
          <h1 className="mt-1.5 text-[54px] font-medium leading-[0.95] tracking-[-0.045em] text-[#151619]">
            Overview
          </h1>
          <p className="mt-2.5 text-[13px] text-[#7D828D]">
            Wednesday, 18 November · 11:02
          </p>
        </div>

        <div className="flex items-center gap-3 pb-1">
          {/* Range segmented control */}
          <div className="hidden h-10 items-center rounded-full border border-[#E7E9EE] bg-[#FAFBFC] p-1 sm:flex">
            {RANGES.map((item) => {
              const active = item.key === range;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setRange(item.key)}
                  className={`h-8 rounded-full px-3.5 text-[12.5px] font-medium transition-colors ${
                    active
                      ? 'border border-[#E7E9EE] bg-white text-[#151619] fn-subcard-shadow'
                      : 'text-[#7A7F89] hover:text-[#151619]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Notifications */}
          <button
            type="button"
            title="Notifications"
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E9EE] bg-white text-[#3F444D] fn-subcard-shadow"
          >
            <Bell className="h-4 w-4" strokeWidth={1.7} />
            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#F0532D] ring-2 ring-white" />
          </button>

          {/* Primary action */}
          <button
            type="button"
            onClick={() => openNewWorkflowModal('finance')}
            className="flex h-10 items-center gap-2 rounded-full bg-[#151619] px-5 text-[13px] font-medium text-white fn-subcard-shadow"
          >
            <span className="text-[17px] font-light leading-none">+</span>
            New workflow
          </button>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* Runs today                                                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="rounded-[26px] border border-[#ECEDF0] bg-white p-6 fn-card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <h2 className="text-[15px] font-semibold text-[#151619]">Runs today</h2>
            <ul className="flex items-center gap-5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#969BA5]">
              <LegendItem marker="solid" label="Done" />
              <LegendItem marker="ring" label="Scheduled" />
              <LegendItem marker="failed" label="Failed" />
              <LegendItem marker="queued" label="Queued" />
            </ul>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-full border border-[#E9EAEE] bg-[#F3F4F6] p-1">
              <ViewButton active={view === 'grid'} onClick={() => setView('grid')} title="Grid view">
                <GridIcon />
              </ViewButton>
              <ViewButton active={view === 'list'} onClick={() => setView('list')} title="List view">
                <ListIcon />
              </ViewButton>
              <ViewButton active={view === 'chart'} onClick={() => setView('chart')} title="Chart view">
                <ChartIcon />
              </ViewButton>
            </div>

            <Link
              href="/runs"
              className="flex h-10 items-center gap-2 rounded-full border border-[#E3E5EA] bg-white px-4 text-[11.5px] font-medium text-[#33373F] fn-subcard-shadow"
            >
              Open run log <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* Left metrics column */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="text-[120px] font-light leading-[0.8] tracking-[-0.07em] text-[#151619] tabular-nums">
                340
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#ECFBC2] px-2 py-1 text-[10.5px] font-semibold text-[#3C4A13]">
                  ↑ 20.4%
                </span>
                <span className="text-[11px] text-[#707680]">vs last Wednesday</span>
              </div>
              <p className="mt-2 text-[11.5px] leading-[1.45] text-[#707680]">
                runs since midnight, 61 more
                <br />
                scheduled before 24:00
              </p>
            </div>

            <dl className="mt-5 space-y-3.5">
              <MetricRow label="Success rate" value="99.4%" />
              <MetricRow label="Median run" value="4.1 s" />
              <MetricRow label="Peak" value="09:00" />
            </dl>
          </div>

          {/* Chart */}
          <RunChart />
        </div>

        {/* Alert strip */}
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[16px] bg-[#F4F5F7] px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#151619] text-[15px] leading-none text-[#C8F64B]">
            ✦
          </span>
          <p className="min-w-[220px] flex-1 text-[12px] leading-[1.45] text-[#5A5F69]">
            <span className="font-semibold text-[#151619]">
              Invoice recon is 3.1× slower since 09:40.
            </span>{' '}
            41 runs are queued behind Stripe webhook retries.
          </p>
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-full bg-[#151619] px-4 text-[11.5px] font-medium text-white"
          >
            <Pause className="h-3 w-3 fill-current" /> Pause retries · 15 min
          </button>
          <Link
            href="/runs"
            className="flex h-10 items-center gap-2 rounded-full border border-[#E3E5EA] bg-white px-4 text-[11.5px] font-medium text-[#33373F] fn-subcard-shadow"
          >
            Trace <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Workflows + Needs you                                              */}
      {/* ------------------------------------------------------------------ */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <WorkflowsCard />
        <NeedsYouCard
          pending={pending}
          pendingCount={pendingApprovalCount}
          onApprove={(id) => resolveApproval(id, 'approved')}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Runs card pieces                                                           */
/* -------------------------------------------------------------------------- */

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] border-t border-[#F0F1F4] pt-3">
      <dt className="text-[11px] text-[#707580]">{label}</dt>
      <dd className="text-[11px] font-semibold text-[#151619] tabular-nums">{value}</dd>
    </div>
  );
}

function LegendItem({ marker, label }: { marker: 'solid' | 'ring' | 'failed' | 'queued'; label: string }) {
  if (marker === 'queued') {
    return (
      <li className="flex items-center gap-1.5 whitespace-nowrap">
        <span
          className="inline-block h-[7px] w-[7px] rounded-full border border-[#17181B]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #17181B 0 1px, transparent 1px 3px)',
          }}
        />
        {label}
      </li>
    );
  }

  const shape =
    marker === 'solid'
      ? 'bg-[#17181B]'
      : marker === 'failed'
        ? 'bg-[#E4572E]'
        : 'border border-[#9EA3AE] bg-transparent';

  return (
    <li className="flex items-center gap-1.5 whitespace-nowrap">
      <span className={`inline-block h-[7px] w-[7px] rounded-full ${shape}`} />
      {label}
    </li>
  );
}

function ViewButton({
  active,
  onClick,
  title,
  children,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors ${
        active
          ? 'border border-[#E7E9EE] bg-white text-[#151619] fn-subcard-shadow'
          : 'text-[#8B909A] hover:text-[#151619]'
      }`}
    >
      {children}
    </button>
  );
}

function GridIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="8.5" y="1" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="1" y="8.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="8.5" y="8.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1" y="2" width="3" height="1.6" rx="0.8" fill="currentColor" />
      <rect x="1" y="6.2" width="3" height="1.6" rx="0.8" fill="currentColor" />
      <rect x="1" y="10.4" width="3" height="1.6" rx="0.8" fill="currentColor" />
      <rect x="5.5" y="2.2" width="7.5" height="1.2" rx="0.6" fill="currentColor" />
      <rect x="5.5" y="6.4" width="7.5" height="1.2" rx="0.6" fill="currentColor" />
      <rect x="5.5" y="10.6" width="7.5" height="1.2" rx="0.6" fill="currentColor" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="7.5" width="2.4" height="5" rx="0.8" fill="currentColor" />
      <rect x="5.8" y="4" width="2.4" height="8.5" rx="0.8" fill="currentColor" />
      <rect x="10.1" y="1.5" width="2.4" height="11" rx="0.8" fill="currentColor" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* 24-hour dot-matrix chart                                                   */
/* -------------------------------------------------------------------------- */

const done = (count: number, opts: { failedAt?: number; slowAt?: number } = {}): ChartDot[] =>
  Array.from({ length: count }, (_, index): ChartDot =>
    index === opts.failedAt ? 'failed' : index === opts.slowAt ? 'slow' : 'done'
  );

const future = (count: number): ChartDot[] =>
  Array.from({ length: count }, (): ChartDot => 'future');

const CHART_COLUMNS: { at: number; dots: ChartDot[] }[] = [
  { at: 0.4, dots: done(2) },
  { at: 0.9, dots: done(2) },
  { at: 1.4, dots: done(1) },
  { at: 1.9, dots: done(1) },
  { at: 2.4, dots: done(2) },
  { at: 2.8, dots: done(14) },
  { at: 3.2, dots: done(10) },
  { at: 3.6, dots: done(6) },
  { at: 4.0, dots: done(4) },
  { at: 4.4, dots: done(4) },
  { at: 4.8, dots: done(5) },
  { at: 5.2, dots: done(6) },
  { at: 5.6, dots: done(5) },
  { at: 6.0, dots: done(6) },
  { at: 6.4, dots: done(7) },
  { at: 6.8, dots: done(9) },
  { at: 7.2, dots: done(11) },
  { at: 7.6, dots: done(13) },
  { at: 8.0, dots: done(15) },
  { at: 8.4, dots: done(17) },
  { at: 8.8, dots: done(18, { failedAt: 13 }) },
  { at: 9.2, dots: done(20, { failedAt: 9 }) },
  { at: 9.6, dots: done(19) },
  { at: 10.0, dots: done(17) },
  { at: 10.4, dots: done(14, { slowAt: 9 }) },
  { at: 10.8, dots: done(9, { slowAt: 6 }) },
  { at: 11.0, dots: done(4) },
  { at: 12.0, dots: future(2) },
  { at: 13.1, dots: future(1) },
  { at: 14.2, dots: future(2) },
  { at: 15.2, dots: future(1) },
  { at: 16.3, dots: future(2) },
  { at: 17.4, dots: future(1) },
  { at: 18.4, dots: future(3) },
  { at: 19.5, dots: future(2) },
  { at: 20.6, dots: future(1) },
  { at: 21.6, dots: future(2) },
  { at: 22.7, dots: future(1) },
  { at: 23.4, dots: future(2) },
  { at: 23.8, dots: future(1) },
];

const HOUR_TICKS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

function RunChart() {
  const now = 11 + 2 / 60;
  const slow = 9 + 40 / 60;

  return (
    <div className="relative flex min-h-[330px] flex-col">
      <div
        className="relative flex-1 rounded-[18px] border border-[#F0F1F4] bg-[#FCFCFD]"
        style={{
          backgroundImage: 'radial-gradient(circle, #E4E6EA 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}
      >
        {/* Baseline */}
        <div className="absolute inset-x-3 bottom-[34px] border-t border-[#E9EBEF]" />

        {/* Slow marker (09:40) */}
        <div
          className="absolute bottom-[34px] top-7 border-l border-dashed border-[#E59C88]"
          style={{ left: `${(slow / 24) * 100}%` }}
        >
          <span className="absolute -top-4 left-0 -translate-x-[62%] whitespace-nowrap rounded-full border border-[#F3D7CE] bg-[#FFF5F1] px-2 py-1 text-[8px] font-semibold tracking-[0.05em] text-[#C64A30]">
            <span className="mr-1">●</span>09:40 · 3.1× SLOWER
          </span>
        </div>

        {/* Now marker (11:02) */}
        <div
          className="absolute bottom-[34px] top-3 z-10 border-l-[1.5px] border-[#17181B]"
          style={{ left: `${(now / 24) * 100}%` }}
        >
          <span className="absolute -top-3 left-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#17181B] px-2.5 py-1 text-[8px] font-semibold tracking-[0.08em] text-white">
            NOW 11:02
          </span>
          <span className="absolute -bottom-[3px] left-0 h-[6px] w-[6px] -translate-x-1/2 rounded-full bg-[#17181B]" />
        </div>

        {/* Dot columns */}
        <div className="absolute inset-x-2 bottom-[38px] top-12">
          {CHART_COLUMNS.map((column, index) => (
            <div
              key={index}
              className="absolute bottom-0 flex -translate-x-1/2 flex-col-reverse items-center gap-[5px]"
              style={{ left: `${(column.at / 24) * 100}%` }}
            >
              {column.dots.map((dot, dotIndex) => (
                <span
                  key={dotIndex}
                  className={`block h-[6px] w-[6px] rounded-full ${
                    dot === 'done'
                      ? 'bg-[#17181B]'
                      : dot === 'failed'
                        ? 'bg-[#E4572E]'
                        : dot === 'slow'
                          ? 'bg-[#B9BDC5]'
                          : 'border border-[#AEB3BC] bg-transparent'
                  }`}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Hour axis */}
        <div className="absolute inset-x-2 bottom-1.5 h-3">
          {HOUR_TICKS.map((hour) => (
            <span
              key={hour}
              className="absolute text-[8.5px] text-[#A2A6AF]"
              style={{
                left: `${(hour / 24) * 100}%`,
                transform:
                  hour === 0
                    ? 'none'
                    : hour === 24
                      ? 'translateX(-100%)'
                      : 'translateX(-50%)',
              }}
            >
              {String(hour).padStart(2, '0')}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Workflows card                                                             */
/* -------------------------------------------------------------------------- */

function doneBars(count: number): BarState[] {
  return Array.from({ length: count }, (): BarState => 'done');
}

function idleBars(count: number): BarState[] {
  return Array.from({ length: count }, (): BarState => 'idle');
}

function accentBars(count: number): BarState[] {
  return Array.from({ length: count }, (): BarState => 'accent');
}

const WORKFLOW_ROWS: {
  name: string;
  path: string;
  icon: 'document' | 'people' | 'key' | 'refresh' | 'download';
  bars: BarState[];
  status: 'slow' | 'healthy' | 'waiting' | 'scheduled';
}[] = [
  {
    name: 'Invoice reconciliation',
    path: 'stripe → netsuite',
    icon: 'document',
    bars: [...doneBars(18), ...idleBars(6)],
    status: 'slow',
  },
  {
    name: 'Employee onboarding',
    path: 'rippling → okta, slack',
    icon: 'people',
    bars: doneBars(24),
    status: 'healthy',
  },
  {
    name: 'Quarterly access review',
    path: 'cron · quarterly → okta',
    icon: 'key',
    bars: [...doneBars(20), ...accentBars(4)],
    status: 'waiting',
  },
  {
    name: 'Vendor renewals',
    path: 'hubspot → gmail',
    icon: 'refresh',
    bars: doneBars(24).map((bar, index) => (index === 10 ? 'failed' : bar)),
    status: 'healthy',
  },
  {
    name: 'Payroll export',
    path: 'cron · 11:05 → adp',
    icon: 'download',
    bars: doneBars(24),
    status: 'scheduled',
  },
];

function WorkflowsCard() {
  return (
    <section className="rounded-[26px] border border-[#ECEDF0] bg-white p-6 fn-card-shadow">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#151619]">Workflows</h2>
        <Link
          href="/workflows"
          className="flex h-10 items-center gap-2 rounded-full border border-[#E3E5EA] bg-white px-4 text-[11.5px] font-medium text-[#33373F] fn-subcard-shadow"
        >
          All 24 <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="-mx-1 mt-4 flex items-center gap-6 border-b border-[#F0F1F4] px-1">
        <Tab label="Active" count={18} active />
        <Tab label="Paused" count={4} />
        <Tab label="Drafts" count={2} />
      </div>

      {/* Table header */}
      <div className="grid grid-cols-[minmax(0,1fr)_156px_124px] items-center gap-4 pb-2 pt-4 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-[#A1A5AE]">
        <span>WORKFLOW</span>
        <span>LAST 24 RUNS</span>
        <span className="text-right">STATUS</span>
      </div>

      {/* Rows */}
      <div>
        {WORKFLOW_ROWS.map((row) => (
          <div
            key={row.name}
            className="grid grid-cols-[minmax(0,1fr)_156px_124px] items-center gap-4 border-t border-[#F0F1F4] py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#E9EBEF] bg-[#F4F5F7] text-[#606570]">
                <WorkflowIcon type={row.icon} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-[#151619]">
                  {row.name}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-[#8C919C]">
                  {row.path}
                </p>
              </div>
            </div>

            <RunBars bars={row.bars} />

            <div className="flex justify-end">
              <StatusChip status={row.status} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Tab({ label, count, active = false }: { label: string; count: number; active?: boolean }) {
  return (
    <button
      type="button"
      className={`-mb-px flex items-center gap-1.5 border-b-2 pb-3.5 text-[12px] transition-colors ${
        active
          ? 'border-[#151619] font-semibold text-[#151619]'
          : 'border-transparent font-medium text-[#8B909A] hover:text-[#151619]'
      }`}
    >
      {label}
      <span className={`text-[11px] tabular-nums ${active ? 'font-semibold text-[#151619]' : 'text-[#A1A5AE]'}`}>
        {count}
      </span>
    </button>
  );
}

function WorkflowIcon({ type }: { type: 'document' | 'people' | 'key' | 'refresh' | 'download' }) {
  if (type === 'document') return <FileText className="h-[15px] w-[15px]" strokeWidth={1.8} />;
  if (type === 'people') return <Users className="h-[15px] w-[15px]" strokeWidth={1.8} />;
  if (type === 'key') return <KeyRound className="h-[15px] w-[15px]" strokeWidth={1.8} />;
  if (type === 'refresh') return <RefreshCw className="h-[15px] w-[15px]" strokeWidth={1.8} />;
  return <Download className="h-[15px] w-[15px]" strokeWidth={1.8} />;
}

function RunBars({ bars }: { bars: BarState[] }) {
  return (
    <div className="flex h-[15px] items-center gap-[2.5px]">
      {bars.map((bar, index) => {
        if (bar === 'idle') {
          return (
            <span
              key={index}
              className="h-[15px] w-[3.5px] rounded-full opacity-80"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, #C3C7CF 0 2px, transparent 2px 4px)',
              }}
            />
          );
        }

        return (
          <span
            key={index}
            className={`h-[15px] w-[3.5px] rounded-full ${
              bar === 'failed'
                ? 'bg-[#E4572E]'
                : bar === 'accent'
                  ? 'bg-[#C8F64B]'
                  : 'bg-[#17181B]'
            }`}
          />
        );
      })}
    </div>
  );
}

function StatusChip({ status }: { status: 'slow' | 'healthy' | 'waiting' | 'scheduled' }) {
  if (status === 'slow') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D9D2] bg-[#FFF3F0] px-2.5 py-1.5 text-[10px] font-medium text-[#C6482F]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E4572E]" />
        Slow · 3.1×
      </span>
    );
  }

  if (status === 'healthy') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDF2C8] bg-[#F1FBE6] px-2.5 py-1.5 text-[10px] font-medium text-[#5D8A1E]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#8FD42B]" />
        Healthy
      </span>
    );
  }

  if (status === 'waiting') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#D9F97E] px-2.5 py-1.5 text-[10px] font-semibold text-[#33400F]">
        Waiting on you
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E7EB] bg-[#F3F4F6] px-2.5 py-1.5 text-[10px] font-medium text-[#6C707A]">
      <Clock3 className="h-2.5 w-2.5" /> Next 11:05
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Needs you card                                                             */
/* -------------------------------------------------------------------------- */

const APPROVAL_PRESENTATION: Record<
  string,
  { code: string; title: string; detail: string; wait: string }
> = {
  'apr-1': {
    code: 'AR-214',
    title: 'Okta admin for Leo Park',
    detail: 'Access review · asked by Tomás Rivera',
    wait: '12m',
  },
  'apr-2': {
    code: 'RF-089',
    title: 'Refund $7,420 to Northwind',
    detail: 'Invoice recon · over the $5,000 auto-limit',
    wait: '34m',
  },
  'apr-3': {
    code: 'VD-031',
    title: 'Remove 3 stale vendors',
    detail: 'Vendor renewals · no activity for 18 months',
    wait: '1h',
  },
};

function NeedsYouCard({
  pending,
  pendingCount,
  onApprove,
}: {
  pending: { id: string; workflowName: string; summary: string; requestedAt: string; status: string }[];
  pendingCount: number;
  onApprove: (id: string) => void;
}) {
  return (
    <section className="flex flex-col rounded-[26px] border border-[#ECEDF0] bg-white p-6 fn-card-shadow">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-semibold text-[#151619]">Needs you</h2>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#D9F97E] text-[10.5px] font-semibold text-[#25272B]">
            {pendingCount}
          </span>
        </div>
        <Link
          href="/approvals"
          className="flex h-10 items-center gap-2 rounded-full border border-[#E3E5EA] bg-white px-4 text-[11.5px] font-medium text-[#33373F] fn-subcard-shadow"
        >
          Open queue <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="mt-4 flex flex-1 flex-col gap-3">
        {pending.slice(0, 3).map((item, index) => {
          const meta = APPROVAL_PRESENTATION[item.id] ?? {
            code: item.id.toUpperCase(),
            title: item.workflowName,
            detail: item.summary,
            wait: item.requestedAt,
          };

          return (
            <ApprovalCard
              key={item.id}
              code={meta.code}
              title={meta.title}
              detail={meta.detail}
              wait={meta.wait}
              showActions={index === 0}
              striped={index === 2}
              onApprove={() => onApprove(item.id)}
            />
          );
        })}
      </div>

      <p className="mt-4 text-center text-[10px] text-[#A0A4AC]">
        Avg wait 14 min · ⌘⏎ approve · Esc decline
      </p>
    </section>
  );
}

function ApprovalCard({
  code,
  title,
  detail,
  wait,
  showActions,
  striped,
  onApprove,
}: {
  code: string;
  title: string;
  detail: string;
  wait: string;
  showActions: boolean;
  striped: boolean;
  onApprove: () => void;
}) {
  return (
    <div
      className={`rounded-[16px] border px-4 py-4 ${
        showActions ? 'min-h-[156px]' : 'min-h-[90px]'
      } ${
        showActions
          ? 'border-[#ECEEF2] bg-white fn-subcard-shadow'
          : 'border-[#EFF0F3] bg-[#F6F6F7]'
      }`}
      style={
        striped
          ? {
              backgroundImage:
                'repeating-linear-gradient(135deg, rgba(21,22,25,0.045) 0px, rgba(21,22,25,0.045) 1px, transparent 1px, transparent 7px)',
            }
          : undefined
      }
    >
      <div className="flex items-center gap-2">
        <DragHandle />
        <span className="flex items-center gap-1.5 text-[9.5px] text-[#8C919C]">
          <CircleDot className="h-2.5 w-2.5" strokeWidth={2} />
          {code}
        </span>
        <span className="ml-auto text-[9.5px] text-[#9AA0A9]">{wait}</span>
      </div>

      <p className="mt-3 text-[13px] font-semibold leading-tight text-[#25272B]">
        {title}
      </p>
      <p className="mt-2 truncate text-[10px] text-[#8C919C]">{detail}</p>

      {showActions && (
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onApprove}
            className="flex h-8 items-center gap-1.5 rounded-full bg-[#151619] px-3 text-[10.5px] font-medium text-white"
          >
            Approve
            <kbd className="rounded-[5px] border border-white/25 px-1 text-[8px] leading-[14px] text-white/80">
              ⌘⏎
            </kbd>
          </button>
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-full border border-[#E3E5EA] bg-white px-3 text-[10.5px] font-medium text-[#555A64]"
          >
            Decline
            <kbd className="rounded-[5px] border border-[#E3E5EA] px-1 text-[8px] leading-[14px] text-[#9AA0A9]">
              Esc
            </kbd>
          </button>
        </div>
      )}
    </div>
  );
}

function DragHandle() {
  return (
    <span className="grid grid-cols-2 gap-[2px]">
      {Array.from({ length: 6 }).map((_, index) => (
        <span key={index} className="h-[2.5px] w-[2.5px] rounded-full bg-[#B6BAC2]" />
      ))}
    </span>
  );
}
