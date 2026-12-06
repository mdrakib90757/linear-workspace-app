'use client';

/**
 * ============================================================================
 * Folder Dashboard View (src/components/folder/FolderDashboard.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Rendered by `src/app/page.tsx` (default `finance` view) and
 *     `src/app/folders/[folderId]/page.tsx` (dynamic folder routes).
 * WHY USED:
 *   - Centralizes the exact 2-column Fieldnote folder layout:
 *       - Top breadcrumb (`FIELDNOTE / FOLDERS`), H1 title, metadata subtitle,
 *         and `Share` / `+ New workflow` pill buttons
 *       - Left column (~68%): `WorkflowsCard`, `SubfoldersCard`, `ActivityCard`
 *       - Right column (~32%): `AboutFolderCard`
 * STATE MANAGEMENT:
 *   - Pulls live `folders[folderId]` from `useWorkspace()` so newly added
 *     workflows or updated person roles reflect immediately.
 * ============================================================================
 */

import React from 'react';
import Link from 'next/link';
import { Plus, Users } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { WorkflowsCard } from './WorkflowsCard';
import { SubfoldersCard } from './SubfoldersCard';
import { ActivityCard } from './ActivityCard';
import { AboutFolderCard } from './AboutFolderCard';

interface FolderDashboardProps {
  folderId: string;
}

export function FolderDashboard({ folderId }: FolderDashboardProps) {
  const { folders, openNewWorkflowModal, openShareModal } = useWorkspace();
  const folder = folders[folderId];

  if (!folder) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 text-center">
        <h1 className="text-xl font-semibold text-[#151619]">
          Folder not found
        </h1>
        <p className="text-sm text-[#8B909A] mt-1">
          The requested folder &ldquo;{folderId}&rdquo; does not exist.
        </p>
        <Link
          href="/folders/finance"
          className="mt-4 px-4 py-2 rounded-full bg-[#151619] text-white text-xs font-medium"
        >
          Back to Finance
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Top Folder Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.08em] text-[#8E939E] uppercase">
            {folder.breadcrumb}
          </p>
          <h1 className="text-[28px] font-bold text-[#151619] tracking-[-0.025em] leading-tight mt-0.5">
            {folder.name}
          </h1>
          <p className="text-[12.5px] text-[#7D828D] mt-0.5">
            {folder.workflows.length} workflows · {folder.subfolders.length}{' '}
            subfolders · owner {folder.owner}
          </p>
        </div>

        {/* Action Pill Buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => openShareModal(folder.id)}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAFBFD] border border-[#E4E6EB] text-[#151619] text-[12.5px] font-medium px-3.5 py-2 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#5C616D]" strokeWidth={1.85} />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={() => openNewWorkflowModal(folder.id)}
            className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[12.5px] font-medium px-4 py-2 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>New workflow</span>
          </button>
        </div>
      </header>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_272px] gap-4 items-stretch">
        {/* Left Column: Workflows -> Subfolders -> Activity */}
        <div className="flex flex-col gap-4 min-w-0">
          <WorkflowsCard workflows={folder.workflows} />
          <SubfoldersCard subfolders={folder.subfolders} />
          <ActivityCard activities={folder.activities} />
        </div>

        {/* Right Column: About this folder */}
        <div className="min-w-0">
          <AboutFolderCard
            folderId={folder.id}
            stats={folder.stats}
            people={folder.people}
          />
        </div>
      </div>
    </div>
  );
}
