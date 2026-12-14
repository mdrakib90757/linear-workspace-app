'use client';

/**
 * ============================================================================
 * Integrations Hub `/integrations` (src/app/integrations/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Navigated to from the Plug (`🔌`) icon in `ActivityRail.tsx`.
 * WHY USED:
 *   - Matches the Fieldnote `Integrations` screen:
 *       - `Search apps ⌘K` + `+ Add integration`
 *       - Dismissible `Okta token expires in 3 days` alert banner
 *       - `Connected / Needs attention / Available` tabs
 *       - 3-column grid of app cards (`Stripe`, `NetSuite`, `Slack`, `Okta`,
 *         `Rippling`, `Gusto`, `Ramp`, `DocuSign`, `Linear`) with interactive
 *         `Connect`, `Reconnect`, and `Manage` actions.
 * ============================================================================
 */

import React, { useMemo, useState } from 'react';
import { AlertCircle, Plus, Search, X } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

type IntegrationStatus = 'connected' | 'attention' | 'available';

interface IntegrationApp {
  id: string;
  badge: string;
  name: string;
  category: string;
  description: string;
  status: IntegrationStatus;
}

const INITIAL_APPS: IntegrationApp[] = [
  {
    id: 'stripe',
    badge: 'S',
    name: 'Stripe',
    category: 'PAYMENTS',
    description: 'Invoices, refunds and payouts for reconciliation.',
    status: 'connected',
  },
  {
    id: 'netsuite',
    badge: 'N',
    name: 'NetSuite',
    category: 'LEDGER',
    description: 'Posts matched invoices and journal entries.',
    status: 'connected',
  },
  {
    id: 'slack',
    badge: 'Sl',
    name: 'Slack',
    category: 'MESSAGES',
    description: 'Alerts, approvals and the weekly digest.',
    status: 'connected',
  },
  {
    id: 'okta',
    badge: 'O',
    name: 'Okta',
    category: 'IDENTITY',
    description: 'Admin roles and access reviews. Token expires Friday.',
    status: 'attention',
  },
  {
    id: 'rippling',
    badge: 'R',
    name: 'Rippling',
    category: 'HR',
    description: 'New hires, role changes and leavers.',
    status: 'connected',
  },
  {
    id: 'gusto',
    badge: 'G',
    name: 'Gusto',
    category: 'PAYROLL',
    description: 'Payroll runs and exports to the ledger.',
    status: 'connected',
  },
  {
    id: 'ramp',
    badge: 'Ra',
    name: 'Ramp',
    category: 'SPEND',
    description: 'Card spend and receipts for expense sync.',
    status: 'connected',
  },
  {
    id: 'docusign',
    badge: 'D',
    name: 'DocuSign',
    category: 'CONTRACTS',
    description: 'Signed contracts land in Drive and Notion.',
    status: 'connected',
  },
  {
    id: 'linear',
    badge: 'L',
    name: 'Linear',
    category: 'ISSUES',
    description: 'Open issues for failed runs and laptop returns.',
    status: 'available',
  },
];

type TabKey = 'connected' | 'attention' | 'available';

export default function IntegrationsPage() {
  const { showToast } = useWorkspace();
  const [apps, setApps] = useState<IntegrationApp[]>(INITIAL_APPS);
  const [activeTab, setActiveTab] = useState<TabKey>('connected');
  const [query, setQuery] = useState('');
  const [bannerVisible, setBannerVisible] = useState(true);

  const connectedCount = apps.filter((a) => a.status === 'connected').length;
  const attentionCount = apps.filter((a) => a.status === 'attention').length;
  const availableCount = 24 - connectedCount;

  const visibleApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesQuery =
        !q ||
        app.name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (activeTab === 'connected') return true;
      return app.status === activeTab;
    });
  }, [apps, activeTab, query]);

  const handleReconnectOkta = () => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === 'okta'
          ? {
              ...a,
              status: 'connected',
              description: 'Admin roles and access reviews. OAuth token healthy.',
            }
          : a
      )
    );
    setBannerVisible(false);
    showToast('Okta OAuth token refreshed for 90 days', 'success');
  };

  const handleConnect = (app: IntegrationApp) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === app.id ? { ...a, status: 'connected' } : a
      )
    );
    showToast(`Connected ${app.name} to Ops workspace`, 'success');
  };

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0 fn-animate-in">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#8A8F9A] uppercase">
            FIELDNOTE / INTEGRATIONS
          </p>
          <h1 className="text-[32px] font-bold text-[#141518] tracking-[-0.03em] leading-tight mt-0.5">
            Integrations
          </h1>
          <p className="text-[13px] font-medium text-[#6C717D] mt-0.5">
            {connectedCount + attentionCount} connected · {attentionCount} needs attention
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2 bg-[#ECEEF2] border border-[#E2E4EA] rounded-full px-3.5 py-1.5">
            <Search className="w-3.5 h-3.5 text-[#7A808C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps"
              className="bg-transparent text-[12.5px] font-medium text-[#141518] placeholder:text-[#8A8F9A] outline-none w-32 sm:w-40"
            />
            <kbd className="inline-flex items-center justify-center h-[20px] px-1.5 rounded-[6px] bg-white border border-[#DFE2E8] text-[10px] font-semibold text-[#7A808C]">
              ⌘K
            </kbd>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab('available');
              showToast('Browse 24 available connectors below', 'info');
            }}
            className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[13px] font-semibold px-4 py-2 rounded-full fn-subcard-shadow transition-all active:scale-[0.97] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
            <span>Add integration</span>
          </button>
        </div>
      </header>

      {/* Okta Expiry Alert Banner */}
      {bannerVisible && attentionCount > 0 && (
        <div className="bg-white border border-[#E8EAEE] rounded-[18px] px-4 py-3 fn-subcard-shadow flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-[10px] bg-[#F4F5F7] border border-[#E6E8EE] text-[#4E535E] flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#141518] leading-tight">
                Okta token expires in 3 days
              </p>
              <p className="text-[12px] font-medium text-[#7A808C] leading-tight mt-0.5 truncate">
                Reconnect before Friday or Quarterly access review pauses.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReconnectOkta}
              className="bg-[#FAFBFD] hover:bg-[#EFEFF3] border border-[#E4E6EB] text-[#141518] text-[12px] font-semibold px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              Reconnect Okta
            </button>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              className="text-[#8A8F9A] hover:text-[#141518] p-1 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Integrations Card */}
      <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-5 fn-card-shadow flex flex-col flex-1 min-h-0">
        {/* Tabs */}
        <div className="flex items-center gap-5 border-b border-[#F0F1F4] mb-4 shrink-0">
          <TabButton
            active={activeTab === 'connected'}
            onClick={() => setActiveTab('connected')}
            label="Connected"
            count={connectedCount + attentionCount}
          />
          <TabButton
            active={activeTab === 'attention'}
            onClick={() => setActiveTab('attention')}
            label="Needs attention"
            count={attentionCount}
          />
          <TabButton
            active={activeTab === 'available'}
            onClick={() => setActiveTab('available')}
            label="Available"
            count={availableCount}
          />
        </div>

        {/* 3-Column App Cards Grid (scrolls internally) */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {visibleApps.map((app) => (
              <div
                key={app.id}
                className="bg-[#FAFBFD] hover:bg-white border border-[#EAECEF] hover:border-[#DCDFE6] rounded-[18px] p-4 fn-subcard-shadow transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[11px] bg-[#151619] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                      {app.badge}
                    </div>
                    <div>
                      <h3 className="text-[14px] font-bold text-[#141518] leading-tight">
                        {app.name}
                      </h3>
                      <p className="text-[10px] font-bold tracking-[0.07em] text-[#8E939E] uppercase mt-0.5">
                        {app.category}
                      </p>
                    </div>
                  </div>

                  <p className="text-[12px] font-medium text-[#6C717D] leading-snug mt-3">
                    {app.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  {app.status === 'connected' && (
                    <>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3FCE8] border border-[#DCF2C2] text-[#4C7A14] text-[11px] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8AD927]" />
                        Connected
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          showToast(`Opened ${app.name} webhook & key settings`, 'info')
                        }
                        className="px-3 py-1 rounded-full bg-white hover:bg-[#F4F5F7] border border-[#E2E4E9] text-[11.5px] font-semibold text-[#141518] transition-colors cursor-pointer"
                      >
                        Manage
                      </button>
                    </>
                  )}

                  {app.status === 'attention' && (
                    <>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDF2F1] border border-[#F7D9D5] text-[#C83E31] text-[11px] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#DC4A38]" />
                        Needs attention
                      </span>
                      <button
                        type="button"
                        onClick={handleReconnectOkta}
                        className="px-3 py-1 rounded-full bg-white hover:bg-[#F4F5F7] border border-[#E2E4E9] text-[11.5px] font-semibold text-[#141518] transition-colors cursor-pointer"
                      >
                        Reconnect
                      </button>
                    </>
                  )}

                  {app.status === 'available' && (
                    <>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F5F7] border border-[#E4E6EB] text-[#5C616D] text-[11px] font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full border border-[#8E939E]" />
                        Not connected
                      </span>
                      <button
                        type="button"
                        onClick={() => handleConnect(app)}
                        className="px-3.5 py-1 rounded-full bg-[#151619] hover:bg-[#25272C] text-white text-[11.5px] font-semibold transition-colors cursor-pointer"
                      >
                        Connect
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pb-2.5 text-[13px] border-b-2 -mb-px transition-colors cursor-pointer ${
        active
          ? 'border-[#141518] text-[#141518] font-bold'
          : 'border-transparent text-[#7A808C] font-semibold hover:text-[#141518]'
      }`}
    >
      {label}{' '}
      <span className="text-[#8E939E] font-semibold tabular-nums ml-0.5">
        {count}
      </span>
    </button>
  );
}
