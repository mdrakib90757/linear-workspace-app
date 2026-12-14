'use client';

/**
 * ============================================================================
 * Workflows Table Card (src/components/folder/WorkflowsCard.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered inside `FolderDashboard.tsx` (top-left card of the folder grid).
 * WHY USED:
 *   - Displays the active folder's workflows, their 24-run execution sparklines,
 *     and live health/schedule status pills in a high-clarity table with the
 *     signature soft bottom card shadow (`fn-card-shadow`).
 * ROUTING:
 *   - `Open in Workflows →` uses Next.js `<Link href="/workflows">` to jump to
 *     the full workspace workflows directory.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  CreditCard,
  Download,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { WorkflowIconType, WorkflowItem } from '@/types/fieldnote';

interface WorkflowsCardProps {
  workflows: WorkflowItem[];
}

export function WorkflowsCard({ workflows }: WorkflowsCardProps) {
  return (
    <section className="bg-white border border-[#EAECEF] rounded-[20px] px-5 py-4 fn-card-shadow flex flex-col min-h-0 flex-1">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-[15.5px] font-bold text-[#141518] tracking-[-0.015em]">
            Workflows
          </h2>
          <span className="inline-flex items-center justify-center min-w-[21px] h-[21px] px-1.5 rounded-full bg-[#C8F64B] text-[#141518] text-[11px] font-bold tabular-nums">
            {workflows.length}
          </span>
        </div>

        <Link
          href="/workflows"
          className="inline-flex items-center gap-1.5 bg-[#F7F8FA] hover:bg-[#EFEFF3] border border-[#E5E7EC] rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#1F2127] transition-colors"
        >
          <span>Open in Workflows</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#4E535E]" strokeWidth={2} />
        </Link>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-[1.5fr_1fr_auto] items-center gap-4 pb-2 border-b border-[#F0F1F4] text-[10.5px] font-bold tracking-[0.06em] text-[#8E939E] uppercase shrink-0">
        <span>Workflow</span>
        <span>Last 24 runs</span>
        <span className="text-right pr-1">Status</span>
      </div>

      {/* Workflow Rows (scrolls internally inside card) */}
      <div className="divide-y divide-[#F1F2F5] flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1">
        {workflows.map((wf) => (
          <div
            key={wf.id}
            className="grid grid-cols-[1.5fr_1fr_auto] items-center gap-4 py-3 hover:bg-[#FAFBFD] -mx-2 px-2 rounded-xl transition-colors"
          >
            {/* Left: Icon + Name + Integration Route */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-[10px] bg-[#F4F5F7] border border-[#EAECEF] flex items-center justify-center text-[#595E69] shrink-0">
                <WorkflowIcon type={wf.iconType} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[13.5px] font-bold text-[#141518] truncate leading-tight">
                  {wf.name}
                </span>
                <span className="text-[11.5px] font-medium text-[#7A808C] truncate mt-0.5 leading-tight">
                  {wf.source} → {wf.target}
                </span>
              </div>
            </div>

            {/* Middle: 24-Run Vertical Bar Sparkline */}
            <div
              className="flex items-center gap-[2.5px]"
              aria-label="Last 24 runs sparkline"
            >
              {wf.runs24h.map((tick, idx) => {
                const tickColor =
                  tick === 'success'
                    ? 'bg-[#1D1F24]'
                    : tick === 'slow'
                      ? 'bg-[#E85A34]'
                      : 'bg-[#DBDEE5]';
                return (
                  <span
                    key={idx}
                    className={`block w-[2.5px] h-[13px] rounded-full ${tickColor}`}
                  />
                );
              })}
            </div>

            {/* Right: Status Pill */}
            <div className="flex justify-end">
              <StatusPill type={wf.status.type} label={wf.status.label} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function WorkflowIcon({ type }: { type: WorkflowIconType }) {
  switch (type) {
    case 'document':
      return <FileText className="w-3.5 h-3.5" strokeWidth={1.85} />;
    case 'refresh':
      return <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.85} />;
    case 'download':
      return <Download className="w-3.5 h-3.5" strokeWidth={1.85} />;
    case 'card':
      return <CreditCard className="w-3.5 h-3.5" strokeWidth={1.85} />;
  }
}

function StatusPill({
  type,
  label,
}: {
  type: 'slow' | 'healthy' | 'scheduled';
  label: string;
}) {
  if (type === 'slow') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF2F1] border border-[#F7D9D5] text-[#C83E31] text-[11.5px] font-semibold whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#DC4A38]" />
        {label}
      </span>
    );
  }
  if (type === 'healthy') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3FCE8] border border-[#DCF2C2] text-[#4C7A14] text-[11.5px] font-semibold whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#8AD927]" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F5F7] border border-[#E4E6EB] text-[#4E535E] text-[11.5px] font-semibold whitespace-nowrap">
      <Clock className="w-3 h-3 text-[#7A808C]" strokeWidth={2.1} />
      {label}
    </span>
  );
}
