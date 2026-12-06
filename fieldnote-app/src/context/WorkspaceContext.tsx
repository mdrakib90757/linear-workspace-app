'use client';

/**
 * ============================================================================
 * Workspace State Management (src/context/WorkspaceContext.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted once at the root in `src/app/layout.tsx` via `<WorkspaceProvider>`.
 *   - Consumed via `useWorkspace()` in:
 *       1. `WorkspaceSidebar.tsx` (reads live workflow/approval counts & opens Search ⌘K)
 *       2. `FolderDashboard.tsx` (reads active folder data, opens Share & New Workflow modals)
 *       3. `AboutFolderCard.tsx` (cycles/updates team member roles)
 *       4. `CommandSearchModal.tsx`, `NewWorkflowModal.tsx`, `ShareModal.tsx`
 *       5. `/approvals` and `/workflows` pages
 *
 * WHY THIS STATE MANAGEMENT ARCHITECTURE:
 *   - Next.js App Router navigates between `/`, `/folders/[folderId]`, `/workflows`,
 *     `/approvals`, `/runs`, and `/overview`. Keeping shared workspace state in a
 *     single React Context preserves newly created workflows, updated member roles,
 *     and approval decisions seamlessly across route transitions without prop
 *     drilling or losing client state on navigation.
 * ============================================================================
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  INITIAL_APPROVALS,
  INITIAL_FOLDERS,
} from '@/data/mockWorkspace';
import {
  ApprovalItem,
  FolderData,
  PersonRole,
  WorkflowIconType,
  WorkflowItem,
} from '@/types/fieldnote';

interface NewWorkflowInput {
  name: string;
  source: string;
  target: string;
  folderId: string;
  iconType: WorkflowIconType;
}

interface WorkspaceContextValue {
  /** Dictionary of all folders keyed by folderId (e.g. 'finance', 'people-ops') */
  folders: Record<string, FolderData>;
  /** Pending and resolved approval requests shown in /approvals & sidebar badge */
  approvals: ApprovalItem[];
  /** Total workflow count across the workspace (displayed next to Workflows in sidebar) */
  totalWorkflowCount: number;
  /** Count of pending approvals (displayed as lime badge in sidebar) */
  pendingApprovalCount: number;

  /** Modal visibility states */
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isNewWorkflowOpen: boolean;
  newWorkflowDefaultFolder: string;
  openNewWorkflowModal: (folderId?: string) => void;
  closeNewWorkflowModal: () => void;
  isShareOpen: boolean;
  shareFolderId: string;
  openShareModal: (folderId: string) => void;
  closeShareModal: () => void;

  /** State mutation actions */
  addWorkflow: (input: NewWorkflowInput) => void;
  updatePersonRole: (folderId: string, personId: string, role: PersonRole) => void;
  resolveApproval: (approvalId: string, decision: 'approved' | 'rejected') => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [folders, setFolders] = useState<Record<string, FolderData>>(INITIAL_FOLDERS);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);

  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isNewWorkflowOpen, setIsNewWorkflowOpen] = useState(false);
  const [newWorkflowDefaultFolder, setNewWorkflowDefaultFolder] = useState('finance');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareFolderId, setShareFolderId] = useState('finance');

  /**
   * Global keyboard shortcut listener for Cmd+K / Ctrl+K
   * Triggers the Search Command Palette from any route.
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openNewWorkflowModal = useCallback((folderId = 'finance') => {
    setNewWorkflowDefaultFolder(folderId);
    setIsNewWorkflowOpen(true);
  }, []);

  const closeNewWorkflowModal = useCallback(() => {
    setIsNewWorkflowOpen(false);
  }, []);

  const openShareModal = useCallback((folderId: string) => {
    setShareFolderId(folderId);
    setIsShareOpen(true);
  }, []);

  const closeShareModal = useCallback(() => {
    setIsShareOpen(false);
  }, []);

  /**
   * Creates a new workflow inside the target folder and appends an audit
   * entry to that folder's Activity feed so the UI updates immediately.
   */
  const addWorkflow = useCallback((input: NewWorkflowInput) => {
    const newWf: WorkflowItem = {
      id: `wf-${Date.now()}`,
      name: input.name.trim(),
      source: input.source.trim().toLowerCase(),
      target: input.target.trim().toLowerCase(),
      iconType: input.iconType,
      runs24h: Array(24).fill('success'),
      status: { type: 'healthy', label: 'Healthy' },
      folderId: input.folderId,
    };

    setFolders((prev) => {
      const folder = prev[input.folderId];
      if (!folder) return prev;
      return {
        ...prev,
        [input.folderId]: {
          ...folder,
          workflows: [newWf, ...folder.workflows],
          activities: [
            {
              id: `act-${Date.now()}`,
              type: 'info',
              title: `Dana Kim created ${newWf.name}`,
              subtitle: `${newWf.source} → ${newWf.target}`,
              time: 'Just now',
            },
            ...folder.activities,
          ],
        },
      };
    });
  }, []);

  /**
   * Updates a team member's role (Owner / Editor / Viewer) inside a folder.
   */
  const updatePersonRole = useCallback(
    (folderId: string, personId: string, role: PersonRole) => {
      setFolders((prev) => {
        const folder = prev[folderId];
        if (!folder) return prev;
        return {
          ...prev,
          [folderId]: {
            ...folder,
            people: folder.people.map((person) =>
              person.id === personId ? { ...person, role } : person
            ),
          },
        };
      });
    },
    []
  );

  /**
   * Approves or rejects a pending approval item, updating the sidebar badge count.
   */
  const resolveApproval = useCallback(
    (approvalId: string, decision: 'approved' | 'rejected') => {
      setApprovals((prev) =>
        prev.map((item) =>
          item.id === approvalId ? { ...item, status: decision } : item
        )
      );
    },
    []
  );

  /**
   * Base workspace count is 24 in the reference design; grows dynamically
   * if the user creates extra workflows beyond the initial 14 seeded ones.
   */
  const totalWorkflowCount = useMemo(() => {
    const seededCount = Object.values(INITIAL_FOLDERS).reduce(
      (sum, f) => sum + f.workflows.length,
      0
    );
    const currentCount = Object.values(folders).reduce(
      (sum, f) => sum + f.workflows.length,
      0
    );
    return 24 + (currentCount - seededCount);
  }, [folders]);

  const pendingApprovalCount = useMemo(
    () => approvals.filter((a) => a.status === 'pending').length,
    [approvals]
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      folders,
      approvals,
      totalWorkflowCount,
      pendingApprovalCount,
      isSearchOpen,
      setSearchOpen,
      isNewWorkflowOpen,
      newWorkflowDefaultFolder,
      openNewWorkflowModal,
      closeNewWorkflowModal,
      isShareOpen,
      shareFolderId,
      openShareModal,
      closeShareModal,
      addWorkflow,
      updatePersonRole,
      resolveApproval,
    }),
    [
      folders,
      approvals,
      totalWorkflowCount,
      pendingApprovalCount,
      isSearchOpen,
      isNewWorkflowOpen,
      newWorkflowDefaultFolder,
      openNewWorkflowModal,
      closeNewWorkflowModal,
      isShareOpen,
      shareFolderId,
      openShareModal,
      closeShareModal,
      addWorkflow,
      updatePersonRole,
      resolveApproval,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return ctx;
}
