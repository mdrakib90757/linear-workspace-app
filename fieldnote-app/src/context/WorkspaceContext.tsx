'use client';

/**
 * ============================================================================
 * Workspace State Management (src/context/WorkspaceContext.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Mounted once at the root in `src/app/layout.tsx` via `<WorkspaceProvider>`.
 *   - Consumed via `useWorkspace()` across all routes (`/overview`, `/queued`,
 *     `/integrations`, `/ai`, `/settings`, `/login`, `/folders/[folderId]`,
 *     `/workflows`, `/approvals`, `/runs`).
 * WHY USED:
 *   - Keeps folders, workflows, approvals, SSO auth session, active workspace,
 *     global modals (`⌘K`, `+ New workflow`, `Share`), and live toast feedback
 *     synchronized across all Next.js App Router transitions.
 * ============================================================================
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_APPROVALS,
  INITIAL_FOLDERS,
  WORKSPACE_PRESETS,
} from '@/data/mockWorkspace';
import {
  ApprovalItem,
  FolderData,
  PersonRole,
  SidebarFolderNode,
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

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export interface AuthUser {
  name: string;
  email: string;
  role: string;
  initials: string;
  ssoProvider: string;
}

export const WORKSPACES = [
  { id: 'ops', name: 'Fieldnote', subtitle: 'Ops workspace' },
  { id: 'eng', name: 'Fieldnote', subtitle: 'Engineering sandbox' },
  { id: 'eu', name: 'Fieldnote', subtitle: 'EU production' },
];

interface WorkspaceContextValue {
  folders: Record<string, FolderData>;
  sidebarFolders: SidebarFolderNode[];
  approvals: ApprovalItem[];
  totalWorkflowCount: number;
  pendingApprovalCount: number;
  liveCounts: { running: number; queued: number; failed: number };
  envBadge?: { label: string; tone: 'sandbox' | 'eu' };
  apiToken: string;
  overviewTotal: string;
  overviewDelta: string;

  /** Workspace switcher */
  activeWorkspaceId: string;
  setActiveWorkspaceId: (id: string) => void;

  /** Auth & SSO session */
  user: AuthUser;
  isAuthenticated: boolean;
  signInWithSso: (provider: string) => void;
  signOut: () => void;

  /** Live toast notifications */
  toasts: ToastItem[];
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;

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
  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState('ops');
  const [folders, setFolders] = useState<Record<string, FolderData>>(INITIAL_FOLDERS);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);

  const currentPreset = WORKSPACE_PRESETS[activeWorkspaceId] ?? WORKSPACE_PRESETS.ops;

  const setActiveWorkspaceId = useCallback((id: string) => {
    const preset = WORKSPACE_PRESETS[id];
    if (!preset) return;
    setActiveWorkspaceIdState(id);
    setFolders(preset.folders);
    setApprovals(preset.approvals);
  }, []);

  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [user, setUser] = useState<AuthUser>({
    name: 'Dana Kim',
    email: 'dana@fieldnote.ops',
    role: 'Ops lead',
    initials: 'DK',
    ssoProvider: 'Okta SAML 2.0',
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeqRef = useRef(1);

  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isNewWorkflowOpen, setIsNewWorkflowOpen] = useState(false);
  const [newWorkflowDefaultFolder, setNewWorkflowDefaultFolder] = useState('finance');
  const [isShareOpen, setShareOpen] = useState(false);
  const [shareFolderId, setShareFolderId] = useState('finance');

  const showToast = useCallback(
    (message: string, tone: 'success' | 'info' | 'warning' = 'success') => {
      const id = ++toastSeqRef.current;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    },
    []
  );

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

  const signInWithSso = useCallback(
    (provider: string) => {
      setUser({
        name: 'Dana Kim',
        email: 'dana@fieldnote.ops',
        role: 'Ops lead',
        initials: 'DK',
        ssoProvider: provider,
      });
      setIsAuthenticated(true);
      showToast(`Signed in via ${provider}`, 'success');
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setIsAuthenticated(false);
    showToast('Signed out of Ops workspace', 'info');
  }, [showToast]);

  const openNewWorkflowModal = useCallback((folderId = 'finance') => {
    setNewWorkflowDefaultFolder(folderId);
    setIsNewWorkflowOpen(true);
  }, []);

  const closeNewWorkflowModal = useCallback(() => {
    setIsNewWorkflowOpen(false);
  }, []);

  const openShareModal = useCallback((folderId: string) => {
    setShareFolderId(folderId);
    setShareOpen(true);
  }, []);

  const closeShareModal = useCallback(() => {
    setShareOpen(false);
  }, []);

  const addWorkflow = useCallback(
    (input: NewWorkflowInput) => {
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
      showToast(`Created workflow "${newWf.name}"`, 'success');
    },
    [showToast]
  );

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
      showToast(`Updated member role to ${role}`, 'info');
    },
    [showToast]
  );

  const resolveApproval = useCallback(
    (approvalId: string, decision: 'approved' | 'rejected') => {
      setApprovals((prev) =>
        prev.map((item) =>
          item.id === approvalId ? { ...item, status: decision } : item
        )
      );
      showToast(
        decision === 'approved' ? 'Request approved' : 'Request declined',
        decision === 'approved' ? 'success' : 'warning'
      );
    },
    [showToast]
  );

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
      sidebarFolders: currentPreset.sidebarFolders,
      approvals,
      totalWorkflowCount,
      pendingApprovalCount,
      liveCounts: currentPreset.liveCounts,
      envBadge: currentPreset.envBadge,
      apiToken: currentPreset.apiToken,
      overviewTotal: currentPreset.overviewTotal,
      overviewDelta: currentPreset.overviewDelta,
      activeWorkspaceId,
      setActiveWorkspaceId,
      user,
      isAuthenticated,
      signInWithSso,
      signOut,
      toasts,
      showToast,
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
      currentPreset,
      approvals,
      totalWorkflowCount,
      pendingApprovalCount,
      activeWorkspaceId,
      setActiveWorkspaceId,
      user,
      isAuthenticated,
      signInWithSso,
      signOut,
      toasts,
      showToast,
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
