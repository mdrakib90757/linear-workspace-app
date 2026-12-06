/**
 * ============================================================================
 * Fieldnote Domain Types (src/types/fieldnote.ts)
 * ============================================================================
 * WHERE USED:
 *   - Consumed by `src/data/mockWorkspace.ts`, `src/context/WorkspaceContext.tsx`,
 *     and all folder/workspace UI components (`WorkflowsCard`, `SubfoldersCard`,
 *     `ActivityCard`, `AboutFolderCard`, `WorkspaceSidebar`).
 * WHY USED:
 *   - Enforces strict TypeScript contracts across Next.js Server/Client
 *     boundaries and guarantees that every card, status pill, and 24-run
 *     sparkline receives exact, predictable data shapes.
 * ============================================================================
 */

export type RunTickState = 'success' | 'slow' | 'idle';

export type WorkflowStatusType = 'slow' | 'healthy' | 'scheduled';

export type WorkflowIconType = 'document' | 'refresh' | 'download' | 'card';

export interface WorkflowItem {
  id: string;
  name: string;
  source: string;
  target: string;
  iconType: WorkflowIconType;
  /** Exactly 24 ticks representing the last 24 execution runs */
  runs24h: RunTickState[];
  status: {
    type: WorkflowStatusType;
    label: string;
  };
  folderId: string;
}

export interface SubfolderItem {
  id: string;
  name: string;
  description: string;
  count: number;
  hasAlert?: boolean;
}

export type ActivityType = 'success' | 'error' | 'info';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  time: string;
}

export type PersonRole = 'Owner' | 'Editor' | 'Viewer';

export interface PersonItem {
  id: string;
  initials: string;
  name: string;
  role: PersonRole;
  team: string;
}

export interface FolderStats {
  runsThisWeek: string;
  successRate: string;
  medianRun: string;
  created: string;
}

export interface FolderData {
  id: string;
  name: string;
  breadcrumb: string;
  owner: string;
  workflows: WorkflowItem[];
  subfolders: SubfolderItem[];
  activities: ActivityItem[];
  stats: FolderStats;
  people: PersonItem[];
}

export interface SidebarFolderNode {
  id: string;
  name: string;
  count: number;
  hasAlert?: boolean;
  children?: SidebarFolderNode[];
}

export interface ApprovalItem {
  id: string;
  workflowName: string;
  requestedBy: string;
  folder: string;
  summary: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}
