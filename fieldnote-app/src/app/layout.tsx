import type { Metadata } from 'next';
import './globals.css';
import { WorkspaceProvider } from '@/context/WorkspaceContext';
import { AppShell } from '@/components/layout/AppShell';

/**
 * ============================================================================
 * Root Layout (src/app/layout.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Next.js App Router root layout wrapping every route (`/`, `/folders/*`,
 *     `/overview`, `/workflows`, `/approvals`, `/runs`).
 * WHY USED:
 *   - Attaches global CSS tokens (`globals.css`) and wraps the entire
 *     application in `<WorkspaceProvider>` + `<AppShell>` so state and
 *     navigation chrome persist seamlessly across route transitions.
 * ============================================================================
 */

export const metadata: Metadata = {
  title: 'Fieldnote · Ops Console',
  description: 'Operations workflow & folder monitoring console',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <WorkspaceProvider>
          <AppShell>{children}</AppShell>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
