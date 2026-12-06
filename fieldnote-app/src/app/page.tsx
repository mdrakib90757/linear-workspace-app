/**
 * ============================================================================
 * Root Route `/` (src/app/page.tsx)
 * ============================================================================
 * ROUTING:
 *   - Serves the default `Finance` folder dashboard directly at `/`, matching
 *     the primary Fieldnote Ops Console view without an extra redirect hop.
 * ============================================================================
 */

import { FolderDashboard } from '@/components/folder/FolderDashboard';

export default function HomePage() {
  return <FolderDashboard folderId="finance" />;
}
