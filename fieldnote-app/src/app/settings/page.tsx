'use client';

/**
 * ============================================================================
 * Account, SSO & Console Settings `/settings` (src/app/settings/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Navigated to from the bottom Sliders (`⚙`) button in `ActivityRail.tsx`
 *     or the `Account & SSO` option in `WorkspaceSidebar.tsx`'s user menu.
 * WHY USED:
 *   - Enterprise ops features ready for Python FastAPI backend wiring:
 *       1. Account & Profile (Dana Kim, Passkey/MFA, active session)
 *       2. Enterprise SSO (Okta SAML 2.0, Google Workspace OIDC, Microsoft Entra)
 *       3. FastAPI Service Tokens (copyable bearer keys for backend webhooks)
 *       4. Audit & Sessions (sign out to `/login` SSO flow)
 * ============================================================================
 */

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Copy,
  Fingerprint,
  KeyRound,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

type SettingsTab = 'sso' | 'account' | 'tokens';

export default function SettingsPage() {
  const router = useRouter();
  const { user, apiToken, signOut, showToast } = useWorkspace();

  const [tab, setTab] = useState<SettingsTab>('sso');
  const [enforceSso, setEnforceSso] = useState(true);
  const [scimSync, setScimSync] = useState(true);
  const [passkeyRequired, setPasskeyRequired] = useState(true);
  const [copiedKey, setCopiedKey] = useState(false);

  const [providers, setProviders] = useState([
    {
      id: 'okta',
      name: 'Okta SAML 2.0',
      domain: 'fieldnote.okta.com',
      status: 'connected' as const,
      users: 42,
    },
    {
      id: 'google',
      name: 'Google Workspace OIDC',
      domain: 'fieldnote.ops',
      status: 'connected' as const,
      users: 18,
    },
    {
      id: 'entra',
      name: 'Microsoft Entra ID',
      domain: 'Not configured',
      status: 'available' as const,
      users: 0,
    },
  ]);

  const sampleFastApiToken = apiToken;

  const handleCopyToken = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(sampleFastApiToken).catch(() => {});
    }
    setCopiedKey(true);
    showToast('FastAPI bearer token copied to clipboard', 'success');
    setTimeout(() => setCopiedKey(false), 1800);
  };

  const handleSignOut = () => {
    signOut();
    router.push('/login');
  };

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0 fn-animate-in">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#8A8F9A] uppercase">
            FIELDNOTE / SETTINGS & AUTH
          </p>
          <h1 className="text-[32px] font-bold text-[#141518] tracking-[-0.03em] leading-tight mt-0.5">
            Account & SSO
          </h1>
          <p className="text-[13px] font-medium text-[#6C717D] mt-0.5">
            Signed in as {user.name} ({user.email}) · {user.ssoProvider}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 bg-white hover:bg-[#FAFBFD] border border-[#E4E6EB] text-[#141518] text-[13px] font-semibold px-4 py-2 rounded-full fn-subcard-shadow transition-all active:scale-[0.97] self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-[#5C616D]" />
          <span>Sign out (SSO)</span>
        </button>
      </header>

      {/* Main Settings Card */}
      <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-5 fn-card-shadow flex flex-col flex-1 min-h-0">
        {/* Tabs */}
        <div className="flex items-center gap-5 border-b border-[#F0F1F4] mb-4 shrink-0">
          <button
            type="button"
            onClick={() => setTab('sso')}
            className={`pb-2.5 text-[13px] border-b-2 -mb-px cursor-pointer transition-colors ${
              tab === 'sso'
                ? 'border-[#141518] text-[#141518] font-bold'
                : 'border-transparent text-[#7A808C] font-semibold hover:text-[#141518]'
            }`}
          >
            SSO & Identity
          </button>
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`pb-2.5 text-[13px] border-b-2 -mb-px cursor-pointer transition-colors ${
              tab === 'account'
                ? 'border-[#141518] text-[#141518] font-bold'
                : 'border-transparent text-[#7A808C] font-semibold hover:text-[#141518]'
            }`}
          >
            Account & Passkeys
          </button>
          <button
            type="button"
            onClick={() => setTab('tokens')}
            className={`pb-2.5 text-[13px] border-b-2 -mb-px cursor-pointer transition-colors ${
              tab === 'tokens'
                ? 'border-[#141518] text-[#141518] font-bold'
                : 'border-transparent text-[#7A808C] font-semibold hover:text-[#141518]'
            }`}
          >
            FastAPI Service Tokens
          </button>
        </div>

        {/* Scrollable Tab Body */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-2">
          {tab === 'sso' && (
            <div className="flex flex-col gap-5">
              {/* Identity Providers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {providers.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[18px] p-4 fn-subcard-shadow flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="w-8 h-8 rounded-[10px] bg-[#151619] text-[#C8F64B] flex items-center justify-center">
                          <ShieldCheck className="w-4 h-4" />
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            p.status === 'connected'
                              ? 'bg-[#F3FCE8] border border-[#DCF2C2] text-[#4C7A14]'
                              : 'bg-[#F4F5F7] border border-[#E4E6EB] text-[#5C616D]'
                          }`}
                        >
                          {p.status === 'connected' ? 'Active' : 'Available'}
                        </span>
                      </div>

                      <h3 className="text-[14px] font-bold text-[#141518] mt-3">
                        {p.name}
                      </h3>
                      <p className="text-[12px] font-medium text-[#7A808C] mt-0.5">
                        {p.domain}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11.5px] font-semibold text-[#6C717D]">
                        {p.users > 0 ? `${p.users} synced users` : 'SAML / OIDC'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (p.status === 'available') {
                            setProviders((prev) =>
                              prev.map((item) =>
                                item.id === p.id
                                  ? {
                                      ...item,
                                      status: 'connected',
                                      domain: 'entra.fieldnote.ops',
                                      users: 12,
                                    }
                                  : item
                              )
                            );
                            showToast(`${p.name} enabled for Ops workspace`, 'success');
                          } else {
                            showToast(`Verified ${p.name} metadata & ACS URL`, 'success');
                          }
                        }}
                        className="px-3 py-1 rounded-full bg-white hover:bg-[#F4F5F7] border border-[#E2E4E9] text-[11.5px] font-semibold text-[#141518] cursor-pointer"
                      >
                        {p.status === 'connected' ? 'Test SSO' : 'Enable'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Security Policies */}
              <div className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[18px] p-4 fn-subcard-shadow divide-y divide-[#ECEEF2]">
                <ToggleRow
                  title="Enforce SAML SSO for all members"
                  description="Require Okta or Google Workspace authentication before accessing workflows."
                  enabled={enforceSso}
                  onToggle={() => {
                    setEnforceSso((v) => !v);
                    showToast('Updated SAML SSO enforcement policy', 'info');
                  }}
                />
                <ToggleRow
                  title="SCIM 2.0 automatic directory sync"
                  description="Auto-provision Finance, People ops, and IT & access folder roles from Okta groups."
                  enabled={scimSync}
                  onToggle={() => {
                    setScimSync((v) => !v);
                    showToast('Updated SCIM directory sync', 'info');
                  }}
                />
                <ToggleRow
                  title="Require WebAuthn Passkey for Approvals"
                  description="Prompt biometric or hardware key confirmation for refunds over $5,000."
                  enabled={passkeyRequired}
                  onToggle={() => {
                    setPasskeyRequired((v) => !v);
                    showToast('Updated Passkey approval requirement', 'info');
                  }}
                />
              </div>
            </div>
          )}

          {tab === 'account' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[18px] p-4 fn-subcard-shadow">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#151619] text-white text-sm font-bold flex items-center justify-center">
                    {user.initials}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#141518]">
                      {user.name}
                    </h3>
                    <p className="text-[12px] font-medium text-[#7A808C]">
                      {user.email} · {user.role}
                    </p>
                  </div>
                </div>

                <dl className="mt-4 flex flex-col gap-2.5 text-[12.5px] border-t border-[#ECEEF2] pt-3.5">
                  <div className="flex justify-between">
                    <dt className="text-[#7A808C] font-medium">Auth method</dt>
                    <dd className="font-bold text-[#141518]">{user.ssoProvider}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#7A808C] font-medium">Session status</dt>
                    <dd className="font-bold text-[#4C7A14]">Verified · Active</dd>
                  </div>
                </dl>
              </div>

              <div className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[18px] p-4 fn-subcard-shadow flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[#141518]">
                    <Fingerprint className="w-4 h-4" />
                    <h3 className="text-[14px] font-bold">Hardware Passkey</h3>
                  </div>
                  <p className="text-[12px] font-medium text-[#7A808C] mt-1">
                    Windows Hello / Touch ID registered for fast approval signing.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => showToast('Passkey verified via WebAuthn', 'success')}
                  className="mt-4 self-start px-3.5 py-1.5 rounded-full bg-[#151619] text-white text-[12px] font-semibold cursor-pointer"
                >
                  Verify Passkey
                </button>
              </div>
            </div>
          )}

          {tab === 'tokens' && (
            <div className="bg-[#FAFBFD] border border-[#EAECEF] rounded-[18px] p-4 fn-subcard-shadow flex flex-col gap-3">
              <div className="flex items-center gap-2 text-[#141518]">
                <KeyRound className="w-4 h-4" />
                <h3 className="text-[14px] font-bold">
                  Python FastAPI Backend Bearer Token
                </h3>
              </div>
              <p className="text-[12.5px] font-medium text-[#6C717D]">
                Use this token in your FastAPI <code className="font-mono text-[#141518]">Authorization: Bearer</code> header when streaming workflow runs and webhook telemetry to Fieldnote.
              </p>

              <div className="flex items-center gap-2 bg-white border border-[#E2E4E9] rounded-xl p-2 pl-3">
                <span className="flex-1 font-mono text-[12.5px] text-[#141518] truncate">
                  {sampleFastApiToken}
                </span>
                <button
                  type="button"
                  onClick={handleCopyToken}
                  className="inline-flex items-center gap-1.5 bg-[#151619] text-white text-[12px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  {copiedKey ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#C8F64B]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function ToggleRow({
  title,
  description,
  enabled,
  onToggle,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4">
      <div>
        <p className="text-[13px] font-bold text-[#141518]">{title}</p>
        <p className="text-[12px] font-medium text-[#7A808C] mt-0.5">
          {description}
        </p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={enabled}
        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
          enabled ? 'bg-[#151619]' : 'bg-[#D6D9E0]'
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full transition-transform ${
            enabled
              ? 'translate-x-5 bg-[#C8F64B]'
              : 'translate-x-0 bg-white'
          }`}
        />
      </button>
    </div>
  );
}
