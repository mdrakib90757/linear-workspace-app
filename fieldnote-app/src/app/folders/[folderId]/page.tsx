/**
 * ============================================================================
 * Dynamic Folder Route `/folders/[folderId]` (src/app/folders/[folderId]/page.tsx)
 * ============================================================================
 * ROUTING:
 *   - Handles all sidebar folder links (`/folders/finance`, `/folders/people-ops`,
 *     `/folders/it-access`) and subfolder tiles (`/folders/month-end-close`,
 *     `/folders/invoice-recon`, `/folders/vendors`).
 *   - `generateStaticParams` pre-renders all known workspace folder routes at
 *     build time, while Next.js 16 `await params` resolves the active `folderId`.
 * ============================================================================
 */

import { FolderDashboard } from '@/components/folder/FolderDashboard';
import { INITIAL_FOLDERS } from '@/data/mockWorkspace';

export function generateStaticParams() {
  return Object.keys(INITIAL_FOLDERS).map((folderId) => ({ folderId }));
}

export default async function FolderPage({
  params,
}: {
  params: Promise<{ folderId: string }>;
}) {
  const { folderId } = await params;
  return <FolderDashboard folderId={folderId} />;
}
