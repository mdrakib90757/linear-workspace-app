'use client';

/**
 * ============================================================================
 * Overview Dashboard Route `/overview` (src/app/overview/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered at `/overview` (and linked from `Overview` in `WorkspaceSidebar`
 *     and `ActivityRail`).
 * WHY USED:
 *   - Mirrors the Fieldnote Overview console 1:1:
 *       1. Header with timeframe switcher (`Today | 7 days | 30 days`),
 *          notification bell, and `+ New workflow` trigger
 *       2. `Runs today` telemetry card with 24H dot-matrix chart, `NOW 11:02`
 *          marker, `09:40 · 3.1× SLOWER` callout, and retry pause banner
 *       3. `Workflows` card with `Active / Paused / Drafts` tabs and 24-run
 *          sparklines
 *       4. `Needs you` approval queue card with inline `Approve ↵` and
 *          `Decline Esc` actions
 * ============================================================================
 */

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BarChart2,
  Bell,
  Clock,
  CreditCard,
  Download,
  FileText,
  KeyRound,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { RunTickState } from '@/types/fieldnote';

type TimeRange = 'Today' | '7 days' | '30 days';
type WorkflowTab = 'Active' | 'Paused' | 'Drafts';

const RANGE_STATS: Record<
  TimeRange,
  { total: string; delta: string; vsLabel: string; sub: string; rate: string; median: string; peak: string }
> = {
  Today: {
    total: '340',
    delta: '↑ 20.4%',
    vsLabel: 'vs last Wednesday',
    sub: 'runs since midnight, 61 more scheduled before 24:00',
    rate: '99.4%',
    median: '4.1 s',
    peak: '09:00',
  },
  '7 days': {
    total: '2,418',
    delta: '↑ 14.2%',
    vsLabel: 'vs prior 7 days',
    sub: 'runs completed across 24 active workflows',
    rate: '99.1%',
    median: '4.3 s',
    peak: 'Tue 09:00',
  },
  '30 days': {
    total: '10,890',
    delta: '↑ 18.7%',
    vsLabel: 'vs prior 30 days',
    sub: 'total automated executions with 99.2% SLA',
    rate: '99.2%',
    median: '4.2 s',
    peak: 'Wed 09:00',
  },
};

/**
 * 24-column hourly dot-matrix telemetry (00..23) matching the screenshot's
 * morning spike around 08:00–10:00 and scheduled hollow dots after 11:02.
 */
const MATRIX_COLUMNS: {
  hour: number;
  filled: number;
  failedRow?: number;
  scheduled: number;
}[] = [
  { hour: 0, filled: 1, scheduled: 0 },
  { hour: 1, filled: 1, scheduled: 0 },
  { hour: 2, filled: 6, scheduled: 0 },
  { hour: 3, filled: 1, scheduled: 0 },
  { hour: 4, filled: 1, scheduled: 0 },
  { hour: 5, filled: 2, scheduled: 0 },
  { hour: 6, filled: 3, scheduled: 0 },
  { hour: 7, filled: 5, failedRow: 3, scheduled: 0 },
  { hour: 8, filled: 9, scheduled: 0 },
  { hour: 9, filled: 11, failedRow: 9, scheduled: 0 },
  { hour: 10, filled: 11, scheduled: 1 },
  { hour: 11, filled: 4, scheduled: 6 },
  { hour: 12, filled: 0, scheduled: 1 },
  { hour: 13, filled: 0, scheduled: 2 },
  { hour: 14, filled: 0, scheduled: 1 },
  { hour: 15, filled: 0, scheduled: 1 },
  { hour: 16, filled: 0, scheduled: 1 },
  { hour: 17, filled: 0, scheduled: 3 },
  { hour: 18, filled: 0, scheduled: 4 },
  { hour: 19, filled: 0, scheduled: 1 },
  { hour: 20, filled: 0, scheduled: 1 },
  { hour: 21, filled: 0, scheduled: 1 },
  { hour: 22, filled: 0, scheduled: 3 },
  { hour: 23, filled: 0, scheduled: 1 },
];

const OVERVIEW_WORKFLOWS: {
  id: string;
  name: string;
  route: string;
  icon: 'doc' | 'user' | 'key' | 'refresh' | 'download';
  tab: WorkflowTab;
  ticks: RunTickState[];
  status: { type: 'slow' | 'healthy' | 'waiting' | 'scheduled'; label: string };
}[] = [
  {
    id: 'ov-1',
    name: 'Invoice reconciliation',
    route: 'stripe → netsuite',
    icon: 'doc',
    tab: 'Active',
    ticks: [
      ...Array<RunTickState>(14).fill('success'),
      'slow',
      'slow',
      ...Array<RunTickState>(8).fill('idle'),
    ],
    status: { type: 'slow', label: 'Slow · 3.1×' },
  },
  {
    id: 'ov-2',
    name: 'Employee onboarding',
    route: 'rippling → okta, slack',
    icon: 'user',
    tab: 'Active',
    ticks: Array<RunTickState>(24).fill('success'),
    status: { type: 'healthy', label: 'Healthy' },
  },
  {
    id: 'ov-3',
    name: 'Quarterly access review',
    route: 'cron · quarterly → okta',
    icon: 'key',
    tab: 'Active',
    ticks: [
      ...Array<RunTickState>(22).fill('success'),
      'idle',
      'idle',
    ],
    status: { type: 'waiting', label: 'Waiting on you' },
  },
  {
    id: 'ov-4',
    name: 'Vendor renewals',
    route: 'hubspot → gmail',
    icon: 'refresh',
    tab: 'Active',
    ticks: [
      ...Array<RunTickState>(11).fill('success'),
      'slow',
      ...Array<RunTickState>(12).fill('success'),
    ],
    status: { type: 'healthy', label: 'Healthy' },
  },
  {
    id: 'ov-5',
    name: 'Payroll export',
    route: 'cron · 11:05 → adp',
    icon: 'download',
    tab: 'Active',
    ticks: Array<RunTickState>(24).fill('success'),
    status: { type: 'scheduled', label: 'Next 11:05' },
  },
  {
    id: 'ov-6',
    name: 'Legacy CRM backfill',
    route: 'salesforce → bigquery',
    icon: 'refresh',
    tab: 'Paused',
    ticks: Array<RunTickState>(24).fill('idle'),
    status: { type: 'scheduled', label: 'Paused' },
  },
  {
    id: 'ov-7',
    name: 'Q4 board deck metrics',
    route: 'netsuite → notion',
    icon: 'doc',
    tab: 'Drafts',
    ticks: Array<RunTickState>(24).fill('idle'),
    status: { type: 'scheduled', label: 'Draft' },
  },
];

interface QueueCard {
  id: string;
  code: string;
  time: string;
  title: string;
  subtitle: string;
  primary?: boolean;
}

const INITIAL_QUEUE: QueueCard[] = [
  {
    id: 'q-1',
    code: 'AR-214',
    time: '12m',
    title: 'Okta admin for Leo Park',
    subtitle: 'Access review · asked by Tomás Rivera',
    primary: true,
  },
  {
    id: 'q-2',
    code: 'RF-089',
    time: '34m',
    title: 'Refund $7,420 to Northwind',
    subtitle: 'Invoice recon · over the $5,000 auto-limit',
  },
  {
    id: 'q-3',
    code: 'VD-031',
    time: '1h',
    title: 'Remove 3 stale vendors',
    subtitle: 'Vendor renewals · no activity for 18 months',
  },
];

export default function OverviewPage() {
  const {
    totalWorkflowCount,
    openNewWorkflowModal,
    envBadge,
    overviewTotal,
    overviewDelta,
  } = useWorkspace();
  const [range, setRange] = useState<TimeRange>('Today');
  const [chartView, setChartView] = useState<'dots' | 'wave' | 'bars'>('dots');
  const [retriesPaused, setRetriesPaused] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkflowTab>('Active');
  const [queue, setQueue] = useState<QueueCard[]>(INITIAL_QUEUE);

  const metrics = RANGE_STATS[range];
  const visibleWorkflows = OVERVIEW_WORKFLOWS.filter((w) => w.tab === activeTab);

  const handleResolveQueue = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      {/* Top Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#8A8F9A] uppercase">
            FIELDNOTE / OVERVIEW
          </p>
          <div className="flex items-center gap-2.5 mt-0.5">
            <h1 className="text-[32px] font-bold text-[#141518] tracking-[-0.03em] leading-tight">
              Overview
            </h1>
            {envBadge && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-wider uppercase ${
                  envBadge.tone === 'sandbox'
                    ? 'bg-[#FEF6E6] border border-[#F6DFB0] text-[#9A5B13]'
                    : 'bg-[#EEF4FF] border border-[#D3E2FE] text-[#1D4ED8]'
                }`}
              >
                {envBadge.label}
              </span>
            )}
          </div>
          <p className="text-[13px] font-medium text-[#6C717D] mt-0.5">
            Wednesday, 18 November · 11:02
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Timeframe Segmented Control */}
          <div className="inline-flex items-center bg-[#ECEEF2] border border-[#E2E4EA] rounded-full p-1">
            {(['Today', '7 days', '30 days'] as TimeRange[]).map((item) => {
              const active = range === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRange(item)}
                  className={`px-3.5 py-1 rounded-full text-[12.5px] transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#141518] font-bold fn-subcard-shadow'
                      : 'text-[#5C616D] font-semibold hover:text-[#141518]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* Bell Icon */}
          <Link
            href="/approvals"
            title="Notifications & Approvals"
            className="relative w-9 h-9 rounded-full bg-white border border-[#E4E6EB] flex items-center justify-center text-[#141518] fn-subcard-shadow hover:bg-[#FAFBFD] transition-colors"
          >
            <Bell className="w-4 h-4" strokeWidth={2} />
            <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[#E24A3B]" />
          </Link>

          {/* + New workflow */}
          <button
            type="button"
            onClick={() => openNewWorkflowModal('finance')}
            className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[13px] font-semibold px-4 py-2 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
            <span>New workflow</span>
          </button>
        </div>
      </header>

      {/* Top Full-Width Card: Runs today */}
      <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-4 fn-card-shadow shrink-0">
        {/* Card Header + Legend */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-4 flex-wrap">
            <h2 className="text-[16px] font-bold text-[#141518] tracking-[-0.015em]">
              Runs today
            </h2>
            <div className="flex items-center gap-3 text-[10.5px] font-bold tracking-[0.06em] text-[#8A8F9A] uppercase">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#141518]" />
                Done
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full border-[1.5px] border-[#8A8F9A]" />
                Scheduled
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#E85A34]" />
                Failed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-[2px] border border-[#8A8F9A] bg-[#D9DCE2]" />
                Queued
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center bg-[#F3F4F6] border border-[#E6E8EE] rounded-full p-0.5">
              <button
                type="button"
                onClick={() => setChartView('dots')}
                title="Dot matrix view"
                className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                  chartView === 'dots'
                    ? 'bg-white text-[#141518] shadow-xs'
                    : 'text-[#8A8F9A] hover:text-[#141518]'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setChartView('wave')}
                title="Latency wave view"
                className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                  chartView === 'wave'
                    ? 'bg-white text-[#141518] shadow-xs'
                    : 'text-[#8A8F9A] hover:text-[#141518]'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setChartView('bars')}
                title="Bar histogram view"
                className={`p-1.5 rounded-full cursor-pointer transition-colors ${
                  chartView === 'bars'
                    ? 'bg-white text-[#141518] shadow-xs'
                    : 'text-[#8A8F9A] hover:text-[#141518]'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <Link
              href="/runs"
              className="inline-flex items-center gap-1.5 bg-[#F7F8FA] hover:bg-[#EFEFF3] border border-[#E5E7EC] rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#1F2127] transition-colors"
            >
              <span>Open run log</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#4E535E]" strokeWidth={2} />
            </Link>
          </div>
        </div>

        {/* Metrics + 24H Dot Matrix Plot */}
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-end">
          {/* Left Big Counter & Summary */}
          <div>
            <div className="text-[54px] font-light tracking-[-0.04em] leading-none text-[#141518] tabular-nums">
              {range === 'Today' ? overviewTotal : metrics.total}
            </div>

            <div className="flex items-center gap-2 mt-2.5">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#D3FA5C] text-[#141518] text-[11.5px] font-bold">
                {range === 'Today' ? overviewDelta : metrics.delta}
              </span>
              <span className="text-[12px] font-medium text-[#6C717D]">
                {metrics.vsLabel}
              </span>
            </div>

            <p className="text-[12px] font-medium text-[#6C717D] leading-snug mt-2">
              {metrics.sub}
            </p>

            <div className="h-px bg-[#F0F1F4] my-3.5" />

            <dl className="flex flex-col gap-2 text-[12.5px]">
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#7A808C]">Success rate</dt>
                <dd className="font-bold text-[#141518] tabular-nums">
                  {metrics.rate}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#7A808C]">Median run</dt>
                <dd className="font-bold text-[#141518] tabular-nums">
                  {metrics.median}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-medium text-[#7A808C]">Peak</dt>
                <dd className="font-bold text-[#141518] tabular-nums">
                  {metrics.peak}
                </dd>
              </div>
            </dl>
          </div>

          {/* Right 24H Dot-Matrix Visualization */}
          <div className="relative bg-[#FAFBFD] border border-[#EEF0F4] rounded-[16px] pt-8 pb-3 px-4 overflow-x-auto">
            {/* Floating Callout Pills */}
            <div className="absolute top-2.5 left-[28%] z-10 inline-flex items-center gap-1.5 bg-white border border-[#E6E8EE] rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#4E535E] fn-subcard-shadow">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E85A34]" />
              <span>09:40 · 3.1× SLOWER</span>
            </div>

            <div className="absolute top-2.5 left-[48%] -translate-x-1/2 z-10 bg-[#141518] text-white text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full">
              NOW 11:02
            </div>

            {/* Vertical NOW Line */}
            <div className="absolute top-8 bottom-7 left-[48%] w-px bg-[#C7CBD4] pointer-events-none" />

            {/* 24-Hour Dot Columns */}
            <div className="grid grid-cols-24 gap-1.5 min-w-[460px] items-end h-[116px]">
              {MATRIX_COLUMNS.map((col) => {
                const maxRows = 11;
                return (
                  <div
                    key={col.hour}
                    className="flex flex-col-reverse items-center gap-[4px]"
                  >
                    {Array.from({ length: maxRows }).map((_, rowIdx) => {
                      const isFilled = rowIdx < col.filled;
                      const isFailed = col.failedRow === rowIdx;
                      const isScheduled =
                        !isFilled && rowIdx < col.filled + col.scheduled;

                      if (chartView === 'bars') {
                        return (
                          <span
                            key={rowIdx}
                            className={`w-2 h-2 rounded-[2px] ${
                              isFailed
                                ? 'bg-[#E85A34]'
                                : isFilled
                                  ? 'bg-[#141518]'
                                  : isScheduled
                                    ? 'border border-[#B0B5C0] bg-transparent'
                                    : 'bg-transparent'
                            }`}
                          />
                        );
                      }

                      return (
                        <span
                          key={rowIdx}
                          className={`rounded-full ${
                            rowIdx === 0 ? 'w-2.5 h-2.5' : 'w-2 h-2'
                          } ${
                            isFailed
                              ? 'bg-[#E85A34]'
                              : isFilled
                                ? 'bg-[#141518]'
                                : isScheduled
                                  ? 'border border-[#9EA3AE] bg-white'
                                  : 'w-1 h-1 bg-[#E7E9EE]'
                          }`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* X-Axis Hour Labels */}
            <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#8E939E] mt-2 px-0.5 tabular-nums">
              <span>00</span>
              <span>03</span>
              <span>06</span>
              <span>09</span>
              <span>12</span>
              <span>15</span>
              <span>18</span>
              <span>21</span>
              <span>24</span>
            </div>
          </div>
        </div>

        {/* Bottom Incident Alert Strip inside Runs today */}
        <div className="mt-4 bg-[#F6F7F9] border border-[#E8EAEE] rounded-[14px] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-7 h-7 rounded-[9px] bg-[#151619] text-[#C8F64B] flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <p className="text-[12.5px] font-semibold text-[#23262D] leading-snug">
              Invoice recon is <span className="font-bold">3.1× slower</span>{' '}
              since 09:40. 41 runs are queued behind stripe webhook retries.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRetriesPaused((prev) => !prev)}
              className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[12px] font-semibold px-3.5 py-1.5 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
            >
              {retriesPaused ? (
                <>
                  <Play className="w-3 h-3 text-[#C8F64B]" />
                  <span>Resume retries</span>
                </>
              ) : (
                <>
                  <Pause className="w-3 h-3" />
                  <span>Pause retries · 15 min</span>
                </>
              )}
            </button>

            <Link
              href="/runs"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAFBFD] border border-[#E4E6EB] text-[#141518] text-[12px] font-semibold px-3 py-1.5 rounded-full fn-subcard-shadow transition-colors"
            >
              <span>Trace</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#4E535E]" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Grid: Workflows + Needs you (cards fit cleanly; lists scroll inside) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-4 items-stretch flex-1 min-h-0">
        {/* Left: Workflows Card */}
        <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-4 md:p-5 fn-card-shadow flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2.5 shrink-0">
            <h2 className="text-[16px] font-bold text-[#141518] tracking-[-0.015em]">
              Workflows
            </h2>
            <Link
              href="/workflows"
              className="inline-flex items-center gap-1.5 bg-[#F7F8FA] hover:bg-[#EFEFF3] border border-[#E5E7EC] rounded-full px-3 py-1 text-[12px] font-semibold text-[#1F2127] transition-colors"
            >
              <span>All {totalWorkflowCount}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#4E535E]" strokeWidth={2} />
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-4 border-b border-[#F0F1F4] mb-2.5 shrink-0">
            {(
              [
                { label: 'Active', count: 18 },
                { label: 'Paused', count: 4 },
                { label: 'Drafts', count: 2 },
              ] as { label: WorkflowTab; count: number }[]
            ).map((tab) => {
              const active = activeTab === tab.label;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setActiveTab(tab.label)}
                  className={`pb-2 text-[12.5px] border-b-2 -mb-px transition-colors cursor-pointer ${
                    active
                      ? 'border-[#141518] text-[#141518] font-bold'
                      : 'border-transparent text-[#7A808C] font-semibold hover:text-[#141518]'
                  }`}
                >
                  {tab.label}{' '}
                  <span className="text-[#8E939E] font-semibold tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table Headers */}
          <div className="grid grid-cols-[1.5fr_1fr_auto] items-center gap-3 pb-2 border-b border-[#F0F1F4] text-[10.5px] font-bold tracking-[0.06em] text-[#8E939E] uppercase shrink-0">
            <span>Workflow</span>
            <span>Last 24 runs</span>
            <span className="text-right">Status</span>
          </div>

          {/* Workflow Rows (scrolls internally) */}
          <div className="divide-y divide-[#F1F2F5] flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1">
            {visibleWorkflows.map((wf) => (
              <div
                key={wf.id}
                className="grid grid-cols-[1.5fr_1fr_auto] items-center gap-3 py-3 hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-[10px] bg-[#F4F5F7] border border-[#EAECEF] flex items-center justify-center text-[#4E535E] shrink-0">
                    {wf.icon === 'doc' && <FileText className="w-3.5 h-3.5" />}
                    {wf.icon === 'user' && <UserPlus className="w-3.5 h-3.5" />}
                    {wf.icon === 'key' && <KeyRound className="w-3.5 h-3.5" />}
                    {wf.icon === 'refresh' && (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    {wf.icon === 'download' && (
                      <Download className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] font-bold text-[#141518] truncate leading-tight">
                      {wf.name}
                    </span>
                    <span className="text-[11px] font-medium text-[#7A808C] truncate mt-0.5 leading-tight">
                      {wf.route}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-[2px]">
                  {wf.ticks.map((tick, idx) => (
                    <span
                      key={idx}
                      className={`block w-[2.5px] h-[12px] rounded-full ${
                        tick === 'success'
                          ? 'bg-[#1D1F24]'
                          : tick === 'slow'
                            ? 'bg-[#E85A34]'
                            : 'bg-[#DBDEE5]'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex justify-end">
                  {wf.status.type === 'slow' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF2F1] border border-[#F7D9D5] text-[#C83E31] text-[11px] font-semibold whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DC4A38]" />
                      {wf.status.label}
                    </span>
                  )}
                  {wf.status.type === 'healthy' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3FCE8] border border-[#DCF2C2] text-[#4C7A14] text-[11px] font-semibold whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8AD927]" />
                      {wf.status.label}
                    </span>
                  )}
                  {wf.status.type === 'waiting' && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#C8F64B] text-[#141518] text-[11px] font-bold whitespace-nowrap">
                      {wf.status.label}
                    </span>
                  )}
                  {wf.status.type === 'scheduled' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4F5F7] border border-[#E4E6EB] text-[#4E535E] text-[11px] font-semibold whitespace-nowrap">
                      <Clock className="w-3 h-3 text-[#7A808C]" />
                      {wf.status.label}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Needs you Card */}
        <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-4 md:p-5 fn-card-shadow flex flex-col justify-between min-h-0">
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-bold text-[#141518] tracking-[-0.015em]">
                  Needs you
                </h2>
                <span className="inline-flex items-center justify-center min-w-[21px] h-[21px] px-1.5 rounded-full bg-[#C8F64B] text-[#141518] text-[11px] font-bold tabular-nums">
                  {queue.length}
                </span>
              </div>

              <Link
                href="/approvals"
                className="inline-flex items-center gap-1.5 bg-[#F7F8FA] hover:bg-[#EFEFF3] border border-[#E5E7EC] rounded-full px-3 py-1 text-[12px] font-semibold text-[#1F2127] transition-colors"
              >
                <span>Open queue</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#4E535E]" strokeWidth={2} />
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 pb-1">
              {queue.length === 0 ? (
                <div className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[16px] p-6 text-center text-[13px] font-medium text-[#7A808C]">
                  All caught up — no approvals waiting on you.
                </div>
              ) : (
                queue.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[16px] p-3.5 fn-subcard-shadow"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#8A8F9A]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B4B9C4]" />
                        <span className="font-mono">{item.code}</span>
                      </span>
                      <span>{item.time}</span>
                    </div>

                    <h3 className="text-[14px] font-bold text-[#141518] mt-1.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[12px] font-medium text-[#7A808C] mt-0.5 leading-snug">
                      {item.subtitle}
                    </p>

                    {item.primary && (
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => handleResolveQueue(item.id)}
                          className="inline-flex items-center gap-2 bg-[#151619] hover:bg-[#25272C] text-white text-[12.5px] font-semibold px-3.5 py-1.5 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
                        >
                          <span>Approve</span>
                          <kbd className="text-[10px] bg-white/15 px-1.5 py-0.5 rounded">
                            ↵
                          </kbd>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolveQueue(item.id)}
                          className="inline-flex items-center gap-2 bg-white hover:bg-[#F4F5F7] border border-[#E2E4E9] text-[#141518] text-[12.5px] font-semibold px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
                        >
                          <span>Decline</span>
                          <kbd className="text-[10px] text-[#7A808C] bg-[#F2F3F6] px-1.5 py-0.5 rounded">
                            Esc
                          </kbd>
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <p className="text-[11.5px] font-medium text-[#8A8F9A] mt-2.5 pt-1 shrink-0">
            Avg wait 14 min · ↵ approve · Esc decline
          </p>
        </section>
      </div>
    </div>
  );
}
