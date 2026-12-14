'use client';

/**
 * ============================================================================
 * Activity Timeline Card (src/components/folder/ActivityCard.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered inside `FolderDashboard.tsx` as the bottom-left card.
 * WHY USED:
 *   - Displays chronological audit events (completed runs, failed steps,
 *     workflow edits, and member additions) with semantic status icons.
 * ============================================================================
 */

import React from 'react';
import { Check, Info, X } from 'lucide-react';
import { ActivityItem, ActivityType } from '@/types/fieldnote';

interface ActivityCardProps {
  activities: ActivityItem[];
}

export function ActivityCard({ activities }: ActivityCardProps) {
  return (
    <section className="bg-white border border-[#EAECEF] rounded-[20px] px-5 py-4 fn-card-shadow flex flex-col flex-1 min-h-0">
      <h2 className="text-[15.5px] font-bold text-[#141518] tracking-[-0.015em] mb-2 shrink-0">
        Activity
      </h2>

      <div className="divide-y divide-[#F1F2F5] flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1">
        {activities.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-3 py-2.5 first:pt-1.5 last:pb-0.5"
          >
            <div className="flex items-start gap-3 min-w-0">
              <ActivityIcon type={item.type} />
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] font-bold text-[#141518] leading-snug truncate">
                  {item.title}
                </span>
                <span className="text-[11.5px] font-medium text-[#7A808C] leading-snug mt-0.5 truncate">
                  {item.subtitle}
                </span>
              </div>
            </div>

            <span className="text-[11.5px] font-medium text-[#8B909A] whitespace-nowrap pt-0.5 shrink-0">
              {item.time}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ActivityIcon({ type }: { type: ActivityType }) {
  if (type === 'success') {
    return (
      <span className="w-[18px] h-[18px] mt-0.5 rounded-full bg-[#BCEF46] text-[#151619] flex items-center justify-center shrink-0">
        <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
      </span>
    );
  }
  if (type === 'error') {
    return (
      <span className="w-[18px] h-[18px] mt-0.5 rounded-full bg-[#DC3E2B] text-white flex items-center justify-center shrink-0">
        <X className="w-2.5 h-2.5" strokeWidth={2.8} />
      </span>
    );
  }
  return (
    <span className="w-[18px] h-[18px] mt-0.5 rounded-full bg-[#F1F2F5] border border-[#E2E4E9] text-[#7D828D] flex items-center justify-center shrink-0">
      <Info className="w-2.5 h-2.5" strokeWidth={2.2} />
    </span>
  );
}
