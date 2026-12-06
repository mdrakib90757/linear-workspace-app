/**
 * ============================================================================
 * Fieldnote Workspace Mock Data (src/data/mockWorkspace.ts)
 * ============================================================================
 * WHERE USED:
 *   - Initial seed state for `WorkspaceContext` (`src/context/WorkspaceContext.tsx`).
 *   - Referenced by `/workflows`, `/approvals`, `/runs`, `/overview`, and
 *     `/folders/[folderId]` pages.
 * WHY USED:
 *   - Provides deterministic initial data that mirrors the exact Fieldnote
 *     Ops Console design (Finance folder, 4 workflows, 3 subfolders, 5
 *     activity events, metrics, and team members), while enabling real
 *     dynamic routing across all folders.
 * ============================================================================
 */

import {
  ApprovalItem,
  FolderData,
  RunTickState,
  SidebarFolderNode,
} from '@/types/fieldnote';

/** Helper to construct 24-tick run arrays cleanly */
const makeRuns = (
  successCount: number,
  slowCount: number,
  idleCount: number,
  slowInMiddle = false
): RunTickState[] => {
  if (slowInMiddle) {
    const firstPart = Math.floor(successCount / 2);
    const secondPart = successCount - firstPart;
    return [
      ...Array<RunTickState>(firstPart).fill('success'),
      ...Array<RunTickState>(slowCount).fill('slow'),
      ...Array<RunTickState>(secondPart).fill('success'),
      ...Array<RunTickState>(idleCount).fill('idle'),
    ].slice(0, 24);
  }
  return [
    ...Array<RunTickState>(successCount).fill('success'),
    ...Array<RunTickState>(slowCount).fill('slow'),
    ...Array<RunTickState>(idleCount).fill('idle'),
  ].slice(0, 24);
};

/** Left rail 24H vertical telemetry bars (top-to-bottom) */
export const RAIL_24H_TICKS: RunTickState[] = [
  'success',
  'success',
  'success',
  'success',
  'success',
  'success',
  'success',
  'slow',
  'slow',
  'slow',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
  'idle',
];

export const SIDEBAR_FOLDERS: SidebarFolderNode[] = [
  {
    id: 'finance',
    name: 'Finance',
    count: 13,
    children: [
      { id: 'month-end-close', name: 'Month-end close', count: 6 },
      { id: 'invoice-recon', name: 'Invoice recon', count: 4, hasAlert: true },
      { id: 'vendors', name: 'Vendors', count: 3 },
    ],
  },
  { id: 'people-ops', name: 'People ops', count: 5 },
  { id: 'it-access', name: 'IT & access', count: 6 },
];

export const INITIAL_FOLDERS: Record<string, FolderData> = {
  finance: {
    id: 'finance',
    name: 'Finance',
    breadcrumb: 'FIELDNOTE / FOLDERS',
    owner: 'Dana Kim',
    workflows: [
      {
        id: 'wf-invoice-recon',
        name: 'Invoice reconciliation',
        source: 'stripe',
        target: 'netsuite',
        iconType: 'document',
        runs24h: makeRuns(14, 2, 8),
        status: { type: 'slow', label: '3.1× slower' },
        folderId: 'finance',
      },
      {
        id: 'wf-vendor-renewals',
        name: 'Vendor renewals',
        source: 'gmail',
        target: 'notion',
        iconType: 'refresh',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'finance',
      },
      {
        id: 'wf-payroll-export',
        name: 'Payroll export',
        source: 'gusto',
        target: 'netsuite',
        iconType: 'download',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'scheduled', label: 'Next 14:00' },
        folderId: 'finance',
      },
      {
        id: 'wf-expense-sync',
        name: 'Expense sync',
        source: 'ramp',
        target: 'netsuite',
        iconType: 'card',
        runs24h: makeRuns(22, 2, 0, true),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'finance',
      },
    ],
    subfolders: [
      {
        id: 'month-end-close',
        name: 'Month-end close',
        description: 'Close checklist, accruals, bank recs',
        count: 6,
      },
      {
        id: 'invoice-recon',
        name: 'Invoice recon',
        description: 'Stripe and NetSuite matching',
        count: 4,
      },
      {
        id: 'vendors',
        name: 'Vendors',
        description: 'Renewals, onboarding, offboarding',
        count: 3,
      },
    ],
    activities: [
      {
        id: 'act-1',
        type: 'success',
        title: 'Expense sync finished',
        subtitle: 'R-8839 · 212 receipts',
        time: '11:00',
      },
      {
        id: 'act-2',
        type: 'error',
        title: 'Invoice reconciliation failed at step 3',
        subtitle: 'R-8841 · Stripe 502',
        time: '09:40',
      },
      {
        id: 'act-3',
        type: 'info',
        title: 'Priya Shah edited Payroll export',
        subtitle: 'Changed the export folder',
        time: 'Yesterday',
      },
      {
        id: 'act-4',
        type: 'success',
        title: 'Vendor renewals ran on schedule',
        subtitle: 'R-8786 · 14 vendors checked',
        time: 'Yesterday',
      },
      {
        id: 'act-5',
        type: 'info',
        title: 'Tomás Rivera joined Finance',
        subtitle: 'Added by Dana Kim',
        time: 'Mon',
      },
    ],
    stats: {
      runsThisWeek: '1,204',
      successRate: '98.9%',
      medianRun: '4.8 s',
      created: '2 Mar 2025',
    },
    people: [
      {
        id: 'p-dana',
        initials: 'DK',
        name: 'Dana Kim',
        role: 'Owner',
        team: 'Ops lead',
      },
      {
        id: 'p-priya',
        initials: 'PS',
        name: 'Priya Shah',
        role: 'Editor',
        team: 'Finance',
      },
      {
        id: 'p-tomas',
        initials: 'TR',
        name: 'Tomás Rivera',
        role: 'Viewer',
        team: 'IT',
      },
    ],
  },

  'month-end-close': {
    id: 'month-end-close',
    name: 'Month-end close',
    breadcrumb: 'FIELDNOTE / FOLDERS / FINANCE',
    owner: 'Dana Kim',
    workflows: [
      {
        id: 'wf-accrual-journal',
        name: 'Accrual journal entries',
        source: 'ramp',
        target: 'netsuite',
        iconType: 'document',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'month-end-close',
      },
      {
        id: 'wf-bank-rec',
        name: 'Bank feed reconciliation',
        source: 'mercury',
        target: 'netsuite',
        iconType: 'refresh',
        runs24h: makeRuns(20, 0, 4),
        status: { type: 'scheduled', label: 'Next 16:00' },
        folderId: 'month-end-close',
      },
    ],
    subfolders: [],
    activities: [
      {
        id: 'act-mec-1',
        type: 'success',
        title: 'Accrual journal entries posted',
        subtitle: 'R-8812 · 48 ledger lines',
        time: '10:15',
      },
      {
        id: 'act-mec-2',
        type: 'info',
        title: 'Dana Kim updated close checklist',
        subtitle: 'Added Q4 FX revaluation step',
        time: 'Yesterday',
      },
    ],
    stats: {
      runsThisWeek: '412',
      successRate: '99.5%',
      medianRun: '3.2 s',
      created: '14 Mar 2025',
    },
    people: [
      {
        id: 'p-dana',
        initials: 'DK',
        name: 'Dana Kim',
        role: 'Owner',
        team: 'Ops lead',
      },
      {
        id: 'p-priya',
        initials: 'PS',
        name: 'Priya Shah',
        role: 'Editor',
        team: 'Finance',
      },
    ],
  },

  'invoice-recon': {
    id: 'invoice-recon',
    name: 'Invoice recon',
    breadcrumb: 'FIELDNOTE / FOLDERS / FINANCE',
    owner: 'Priya Shah',
    workflows: [
      {
        id: 'wf-stripe-match',
        name: 'Stripe payout matcher',
        source: 'stripe',
        target: 'netsuite',
        iconType: 'card',
        runs24h: makeRuns(16, 3, 5),
        status: { type: 'slow', label: '2.4× slower' },
        folderId: 'invoice-recon',
      },
      {
        id: 'wf-ar-aging',
        name: 'AR aging digest',
        source: 'netsuite',
        target: 'slack',
        iconType: 'document',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'invoice-recon',
      },
    ],
    subfolders: [],
    activities: [
      {
        id: 'act-ir-1',
        type: 'error',
        title: 'Stripe payout matcher timed out',
        subtitle: 'R-8840 · Rate limit 429',
        time: '09:30',
      },
      {
        id: 'act-ir-2',
        type: 'success',
        title: 'AR aging digest delivered',
        subtitle: 'R-8801 · #finance-ops',
        time: '08:00',
      },
    ],
    stats: {
      runsThisWeek: '518',
      successRate: '96.4%',
      medianRun: '6.1 s',
      created: '19 Mar 2025',
    },
    people: [
      {
        id: 'p-priya',
        initials: 'PS',
        name: 'Priya Shah',
        role: 'Owner',
        team: 'Finance',
      },
      {
        id: 'p-dana',
        initials: 'DK',
        name: 'Dana Kim',
        role: 'Editor',
        team: 'Ops lead',
      },
    ],
  },

  vendors: {
    id: 'vendors',
    name: 'Vendors',
    breadcrumb: 'FIELDNOTE / FOLDERS / FINANCE',
    owner: 'Dana Kim',
    workflows: [
      {
        id: 'wf-vendor-onboarding',
        name: 'Vendor onboarding intake',
        source: 'typeform',
        target: 'notion',
        iconType: 'refresh',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'vendors',
      },
      {
        id: 'wf-w9-collector',
        name: 'W-9 compliance check',
        source: 'docusign',
        target: 'netsuite',
        iconType: 'document',
        runs24h: makeRuns(22, 0, 2),
        status: { type: 'scheduled', label: 'Next 15:30' },
        folderId: 'vendors',
      },
    ],
    subfolders: [],
    activities: [
      {
        id: 'act-v-1',
        type: 'success',
        title: 'Vendor onboarding intake completed',
        subtitle: 'R-8820 · Acme Cloud Inc.',
        time: 'Yesterday',
      },
    ],
    stats: {
      runsThisWeek: '274',
      successRate: '99.8%',
      medianRun: '2.9 s',
      created: '02 Apr 2025',
    },
    people: [
      {
        id: 'p-dana',
        initials: 'DK',
        name: 'Dana Kim',
        role: 'Owner',
        team: 'Ops lead',
      },
    ],
  },

  'people-ops': {
    id: 'people-ops',
    name: 'People ops',
    breadcrumb: 'FIELDNOTE / FOLDERS',
    owner: 'Dana Kim',
    workflows: [
      {
        id: 'wf-new-hire',
        name: 'New hire provisioning',
        source: 'rippling',
        target: 'slack',
        iconType: 'refresh',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'people-ops',
      },
      {
        id: 'wf-pto-sync',
        name: 'PTO calendar sync',
        source: 'rippling',
        target: 'gcal',
        iconType: 'download',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'people-ops',
      },
    ],
    subfolders: [],
    activities: [
      {
        id: 'act-po-1',
        type: 'success',
        title: 'New hire provisioning finished',
        subtitle: 'R-8833 · 2 accounts created',
        time: '10:05',
      },
    ],
    stats: {
      runsThisWeek: '340',
      successRate: '99.4%',
      medianRun: '3.5 s',
      created: '11 Feb 2025',
    },
    people: [
      {
        id: 'p-dana',
        initials: 'DK',
        name: 'Dana Kim',
        role: 'Owner',
        team: 'Ops lead',
      },
    ],
  },

  'it-access': {
    id: 'it-access',
    name: 'IT & access',
    breadcrumb: 'FIELDNOTE / FOLDERS',
    owner: 'Tomás Rivera',
    workflows: [
      {
        id: 'wf-okta-audit',
        name: 'Okta dormant account audit',
        source: 'okta',
        target: 'jira',
        iconType: 'document',
        runs24h: makeRuns(24, 0, 0),
        status: { type: 'healthy', label: 'Healthy' },
        folderId: 'it-access',
      },
      {
        id: 'wf-vpn-cert',
        name: 'VPN certificate rotation',
        source: 'aws',
        target: 'okta',
        iconType: 'refresh',
        runs24h: makeRuns(21, 0, 3),
        status: { type: 'scheduled', label: 'Next 18:00' },
        folderId: 'it-access',
      },
    ],
    subfolders: [],
    activities: [
      {
        id: 'act-it-1',
        type: 'success',
        title: 'Okta dormant account audit completed',
        subtitle: 'R-8829 · 0 stale tokens',
        time: '08:45',
      },
    ],
    stats: {
      runsThisWeek: '612',
      successRate: '99.9%',
      medianRun: '2.1 s',
      created: '20 Jan 2025',
    },
    people: [
      {
        id: 'p-tomas',
        initials: 'TR',
        name: 'Tomás Rivera',
        role: 'Owner',
        team: 'IT',
      },
      {
        id: 'p-dana',
        initials: 'DK',
        name: 'Dana Kim',
        role: 'Editor',
        team: 'Ops lead',
      },
    ],
  },
};

export const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'apr-1',
    workflowName: 'Payroll export',
    requestedBy: 'Priya Shah',
    folder: 'Finance',
    summary: 'Update destination NetSuite subsidiary ID to US-West-02',
    requestedAt: '25m ago',
    status: 'pending',
  },
  {
    id: 'apr-2',
    workflowName: 'Invoice reconciliation',
    requestedBy: 'Dana Kim',
    folder: 'Finance',
    summary: 'Increase Stripe API retry backoff from 2s to 8s',
    requestedAt: '2h ago',
    status: 'pending',
  },
  {
    id: 'apr-3',
    workflowName: 'Okta dormant account audit',
    requestedBy: 'Tomás Rivera',
    folder: 'IT & access',
    summary: 'Auto-suspend contractor accounts after 14 days of inactivity',
    requestedAt: 'Yesterday',
    status: 'pending',
  },
];
