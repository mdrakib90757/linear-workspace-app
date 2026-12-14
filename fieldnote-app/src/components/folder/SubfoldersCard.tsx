'use client';

/**
 * ============================================================================
 * Subfolders Grid Card (src/components/folder/SubfoldersCard.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered inside `FolderDashboard.tsx` directly below `WorkflowsCard`.
 * WHY USED:
 *   - Shows nested sub-collections inside the current folder (`Month-end close`,
 *     `Invoice recon`, `Vendors`) with their signature elevated mini-cards and
 *     lime-green workflow count badges.
 * ROUTING:
 *   - Each subfolder tile is a Next.js `<Link href="/folders/[id]">`, allowing
 *     instant client-side navigation into child folders.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import { Folder } from 'lucide-react';
import { SubfolderItem } from '@/types/fieldnote';

interface SubfoldersCardProps {
  subfolders: SubfolderItem[];
}

export function SubfoldersCard({ subfolders }: SubfoldersCardProps) {
  if (subfolders.length === 0) return null;

  return (
    <section className="bg-white border border-[#EAECEF] rounded-[20px] px-5 py-4 fn-card-shadow">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3.5">
        <h2 className="text-[15.5px] font-bold text-[#141518] tracking-[-0.015em]">
          Subfolders
        </h2>
        <span className="inline-flex items-center justify-center min-w-[21px] h-[21px] px-1.5 rounded-full bg-[#C8F64B] text-[#141518] text-[11px] font-bold tabular-nums">
          {subfolders.length}
        </span>
      </div>

      {/* 3-Column Subfolder Mini-Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {subfolders.map((sub) => (
          <Link
            key={sub.id}
            href={`/folders/${sub.id}`}
            className="group bg-[#FAFBFD] hover:bg-white border border-[#EAECEF] hover:border-[#DCDFE6] rounded-[16px] p-3.5 fn-subcard-shadow transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <Folder
                className="w-4 h-4 text-[#4B505C] group-hover:text-[#151619] transition-colors"
                strokeWidth={1.85}
              />
              <span className="inline-flex items-center justify-center w-[20px] h-[20px] rounded-full bg-[#C8F64B] text-[#151619] text-[10.5px] font-semibold tabular-nums">
                {sub.count}
              </span>
            </div>

            <div className="mt-3">
              <h3 className="text-[13.5px] font-bold text-[#141518] leading-snug">
                {sub.name}
              </h3>
              <p className="text-[11.5px] font-medium text-[#7A808C] leading-snug mt-0.5 line-clamp-2">
                {sub.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
