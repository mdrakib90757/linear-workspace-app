'use client';

/**
 * ============================================================================
 * Queued Runs Console `/queued` (src/app/queued/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Navigated to from `LIVE → Queued (41)` in `WorkspaceSidebar.tsx`.
 * WHY USED:
 *   - Matches the Fieldnote `Queued` console design:
 *       - `Pause queue` / `Retry all now` header actions
 *       - Dismissible `Stripe is returning 502 errors` incident banner
 *       - 4 KPI summary cards (`WAITING: 41`, `OLDEST: 22 min`, `NEXT TRY: 11:05`, `BLOCKED BY: Stripe`)
 *       - `Oldest first` scrollable table card with workflow filter dropdown
 * ============================================================================
 */

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Pause,
  Play,
  RotateCw,
  SquareDot,
  X,
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

interface QueuedRun {
  id: string;
  workflow: string;
  route: string;
  trigger: 'Retry' | 'Schedule' | 'Manual' | 'Webhook';
  started: string;
  duration: string;
}

const INITIAL_QUEUED_RUNS: QueuedRun[] = [
  { id: 'R-8837', workflow: 'Invoice reconciliation', route: 'stripe → netsuite', trigger: 'Retry', started: '10:40:12', duration: '—' },
  { id: 'R-8843', workflow: 'Invoice reconciliation', route: 'stripe → netsuite', trigger: 'Schedule', started: '10:45:00', duration: '—' },
  { id: 'R-8844', workflow: 'Expense sync', route: 'ramp → netsuite', trigger: 'Schedule', started: '10:45:00', duration: '—' },
  { id: 'R-8846', workflow: 'Payroll export', route: 'gusto → netsuite', trigger: 'Manual', started: '10:47:31', duration: '—' },
  { id: 'R-8848', workflow: 'Vendor renewals', route: 'gmail → notion', trigger: 'Schedule', started: '10:50:00', duration: '—' },
  { id: 'R-8849', workflow: 'Contract intake', route: 'docusign → drive', trigger: 'Webhook', started: '10:52:18', duration: '—' },
  { id: 'R-8851', workflow: 'Invoice reconciliation', route: 'stripe → netsuite', trigger: 'Retry', started: '10:55:12', duration: '—' },
  { id: 'R-8852', workflow: 'Expense sync', route: 'ramp → netsuite', trigger: 'Schedule', started: '11:00:00', duration: '—' },
  { id: 'R-8853', workflow: 'Employee onboarding', route: 'rippling → okta, slack', trigger: 'Webhook', started: '11:01:02', duration: '—' },
  { id: 'R-8854', workflow: 'Invoice reconciliation', route: 'stripe → netsuite', trigger: 'Retry', started: '11:01:45', duration: '—' },
  { id: 'R-8855', workflow: 'Vendor renewals', route: 'gmail → notion', trigger: 'Schedule', started: '11:02:10', duration: '—' },
];

export default function QueuedPage() {
  const { showToast } = useWorkspace();
  const [runs, setRuns] = useState<QueuedRun[]>(INITIAL_QUEUED_RUNS);
  const [queuePaused, setQueuePaused] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [workflowFilter, setWorkflowFilter] = useState('All workflows');
  const [filterOpen, setFilterOpen] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const workflowOptions = useMemo(
    () => ['All workflows', ...Array.from(new Set(runs.map((r) => r.workflow)))],
    [runs]
  );

  const filteredRuns = useMemo(
    () =>
      workflowFilter === 'All workflows'
        ? runs
        : runs.filter((r) => r.workflow === workflowFilter),
    [runs, workflowFilter]
  );

  const waitingCount = runs.length === INITIAL_QUEUED_RUNS.length ? 41 : runs.length;

  const handleTogglePause = () => {
    setQueuePaused((prev) => {
      const next = !prev;
      showToast(
        next ? 'Queue paused — new retries held' : 'Queue resumed',
        next ? 'warning' : 'success'
      );
      return next;
    });
  };

  const handleRetryAll = () => {
    setRetrying(true);
    showToast('Triggering immediate retry across queued runs...', 'info');
    setTimeout(() => {
      setRuns((prev) => (prev.length > 4 ? prev.slice(2) : prev));
      setRetrying(false);
      showToast('2 queued runs drained successfully', 'success');
    }, 650);
  };

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0 fn-animate-in">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#8A8F9A] uppercase">
            FIELDNOTE / LIVE / QUEUED
          </p>
          <h1 className="text-[32px] font-bold text-[#141518] tracking-[-0.03em] leading-tight mt-0.5">
            Queued
          </h1>
          <p className="text-[13px] font-medium text-[#6C717D] mt-0.5">
            {waitingCount} runs waiting behind Stripe · oldest 22 min
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleTogglePause}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAFBFD] border border-[#E4E6EB] text-[#141518] text-[13px] font-semibold px-4 py-2 rounded-full fn-subcard-shadow transition-all active:scale-[0.97] cursor-pointer"
          >
            {queuePaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#4C7A14]" />
                <span>Resume queue</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#5C616D]" />
                <span>Pause queue</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRetryAll}
            disabled={retrying}
            className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[13px] font-semibold px-4 py-2 rounded-full fn-subcard-shadow transition-all active:scale-[0.97] cursor-pointer disabled:opacity-70"
          >
            <RotateCw
              className={`w-3.5 h-3.5 ${retrying ? 'animate-spin text-[#C8F64B]' : ''}`}
            />
            <span>{retrying ? 'Retrying...' : 'Retry all now'}</span>
          </button>
        </div>
      </header>

      {/* Stripe 502 Alert Banner */}
      {bannerVisible && (
        <div className="bg-white border border-[#E8EAEE] rounded-[18px] px-4 py-3 fn-subcard-shadow flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-[10px] bg-[#FDF2F1] border border-[#F7D9D5] text-[#DC4A38] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#141518] leading-tight">
                Stripe is returning 502 errors
              </p>
              <p className="text-[12px] font-medium text-[#7A808C] leading-tight mt-0.5 truncate">
                {waitingCount} runs are queued behind it. Mullion retries every 5 minutes.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRetryAll}
              className="bg-[#FAFBFD] hover:bg-[#EFEFF3] border border-[#E4E6EB] text-[#141518] text-[12px] font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              Retry now
            </button>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              className="text-[#8A8F9A] hover:text-[#141518] p-1 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 shrink-0">
        <KpiCard label="Waiting" value={String(waitingCount)} sub="runs in the queue" />
        <KpiCard label="Oldest" value="22 min" sub="R-8837 since 10:40" />
        <KpiCard label="Next try" value={queuePaused ? 'Paused' : '11:05'} sub="then every 5 minutes" />
        <KpiCard label="Blocked by" value="Stripe" sub="502 on /v1/refunds" />
      </div>

      {/* Oldest First Table Card (scrolls internally) */}
      <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-5 fn-card-shadow flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between gap-3 mb-3.5 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-[15.5px] font-bold text-[#141518] tracking-[-0.015em]">
              Oldest first
            </h2>
            <span className="inline-flex items-center justify-center min-w-[24px] h-[21px] px-1.5 rounded-full bg-[#C8F64B] text-[#141518] text-[11px] font-bold tabular-nums">
              {waitingCount}
            </span>
          </div>

          {/* Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen((p) => !p)}
              className="inline-flex items-center gap-2 bg-[#F7F8FA] hover:bg-[#EFEFF3] border border-[#E5E7EC] rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#1F2127] cursor-pointer"
            >
              <span>{workflowFilter}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#7A808C]" />
            </button>

            {filterOpen && (
              <ul className="absolute right-0 top-[calc(100%+6px)] z-30 w-52 bg-white border border-[#E4E6EB] rounded-[14px] p-1.5 fn-card-shadow fn-modal-in">
                {workflowOptions.map((opt) => (
                  <li key={opt}>
                    <button
                      type="button"
                      onClick={() => {
                        setWorkflowFilter(opt);
                        setFilterOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-[10px] text-[12.5px] font-medium cursor-pointer ${
                        opt === workflowFilter
                          ? 'bg-[#151619] text-white font-semibold'
                          : 'text-[#3B3F48] hover:bg-[#F3F4F6]'
                      }`}
                    >
                      {opt}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-[90px_1.6fr_110px_100px_90px_70px] items-center gap-3 pb-2 border-b border-[#F0F1F4] text-[10.5px] font-bold tracking-[0.06em] text-[#8E939E] uppercase shrink-0">
          <span>Run</span>
          <span>Workflow</span>
          <span>Status</span>
          <span>Trigger</span>
          <span>Started</span>
          <span className="text-right">Duration</span>
        </div>

        {/* Scrollable Rows */}
        <div className="divide-y divide-[#F1F2F5] flex-1 min-h-0 overflow-y-auto pr-1">
          {filteredRuns.map((run) => (
            <div
              key={run.id}
              className="grid grid-cols-[90px_1.6fr_110px_100px_90px_70px] items-center gap-3 py-2.5 hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-[12px] font-mono font-semibold text-[#6C717D]">
                <SquareDot className="w-3 h-3 text-[#8E939E]" />
                {run.id}
              </span>

              <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-bold text-[#141518] truncate leading-tight">
                  {run.workflow}
                </span>
                <span className="text-[11px] font-medium text-[#7A808C] truncate mt-0.5 leading-tight">
                  {run.route}
                </span>
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F4F5F7] border border-[#E4E6EB] text-[#4E535E] text-[11.5px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-[2px] border border-[#7A808C] bg-[#D9DCE2]" />
                  Queued
                </span>
              </div>

              <span className="text-[12.5px] font-medium text-[#4E535E]">
                {run.trigger}
              </span>

              <span className="text-[12px] font-mono font-medium text-[#6C717D] tabular-nums">
                {run.started}
              </span>

              <span className="text-right text-[12px] font-medium text-[#8E939E]">
                {run.duration}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="bg-white border border-[#E8EAEE] rounded-[18px] px-4 py-3.5 fn-card-shadow">
      <p className="text-[10.5px] font-bold tracking-[0.07em] text-[#8E939E] uppercase">
        {label}
      </p>
      <p className="text-[26px] font-semibold text-[#141518] tracking-[-0.03em] leading-tight mt-1 tabular-nums">
        {value}
      </p>
      <p className="text-[11.5px] font-medium text-[#7A808C] mt-0.5">{sub}</p>
    </div>
  );
}
