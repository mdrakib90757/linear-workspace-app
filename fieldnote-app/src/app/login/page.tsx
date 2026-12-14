'use client';

/**
 * ============================================================================
 * Enterprise SSO Sign-In Route `/login` (src/app/login/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Reached when clicking `Sign out` from `WorkspaceSidebar.tsx` or
 *     `/settings`, or navigating directly to `/login`.
 * WHY USED:
 *   - Renders the Fieldnote Enterprise SSO card over a living, animated
 *     Fieldnote Ops Console backdrop:
 *       - Subtle dot-matrix grid & ambient lime/slate glow
 *       - Animated SVG workflow data-flow lines (`fn-flow-dash`)
 *       - Floating Fieldnote telemetry cards (`Runs today: 340`, `Invoice
 *         reconciliation`, `Mullion AI`, `Okta SAML 2.0 · Zero Trust`)
 *       - Live status strip below the auth card
 * ============================================================================
 */

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  FileText,
  Fingerprint,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';

export default function LoginPage() {
  const router = useRouter();
  const { signInWithSso } = useWorkspace();
  const [email, setEmail] = useState('dana@fieldnote.ops');
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);

  const handleSso = (provider: string) => {
    setLoadingProvider(provider);
    setTimeout(() => {
      signInWithSso(provider);
      router.push('/overview');
    }, 550);
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-2rem)] flex flex-col items-center justify-center">
      {/* 1. Architectural Dot-Grid + Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-65"
        style={{
          backgroundImage:
            'radial-gradient(#c6cbd6 1.15px, transparent 1.15px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#C8F64B]/25 blur-[95px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-24 w-[460px] h-[460px] rounded-full bg-[#151619]/10 blur-[110px]"
      />

      {/* 2. Animated SVG Workflow Connection Lines */}
      <svg
        aria-hidden="true"
        className="pointer-events-none hidden lg:block fixed inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M 280 230 C 440 230, 480 420, 620 440"
          stroke="#BFC5D1"
          strokeWidth="1.5"
          className="fn-flow-dash"
        />
        <path
          d="M 290 660 C 450 660, 490 500, 620 470"
          stroke="#BFC5D1"
          strokeWidth="1.5"
          className="fn-flow-dash"
        />
        <path
          d="M 1150 240 C 990 240, 950 420, 820 440"
          stroke="#BFC5D1"
          strokeWidth="1.5"
          className="fn-flow-dash"
        />
        <path
          d="M 1140 650 C 990 650, 950 500, 820 470"
          stroke="#BFC5D1"
          strokeWidth="1.5"
          className="fn-flow-dash"
        />
      </svg>

      {/* 3. Floating Fieldnote Telemetry Cards (Desktop) */}
      {/* Top-Left: Runs today */}
      <div
        aria-hidden="true"
        className="hidden lg:flex fixed top-14 left-12 xl:left-24 w-[240px] bg-white/95 backdrop-blur-sm border border-[#E6E8EE] rounded-[20px] p-4 fn-card-shadow fn-float-slow flex-col gap-2"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A8F9A]">
            Runs today
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#D3FA5C] text-[#141518] text-[10.5px] font-bold">
            ↑ 20.4%
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <span className="text-[30px] font-light tracking-[-0.04em] text-[#141518] tabular-nums">
            340
          </span>
          <div className="flex items-end gap-[3px] h-6">
            {[40, 65, 50, 85, 70, 95, 80, 100, 60, 75].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}%` }}
                className={`w-[3px] rounded-full ${
                  i === 7 ? 'bg-[#E85A34]' : 'bg-[#151619]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom-Left: Invoice reconciliation */}
      <div
        aria-hidden="true"
        className="hidden lg:flex fixed bottom-16 left-14 xl:left-28 w-[264px] bg-white/95 backdrop-blur-sm border border-[#E6E8EE] rounded-[20px] p-4 fn-card-shadow fn-float-reverse flex-col gap-2.5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-[10px] bg-[#F4F5F7] border border-[#EAECEF] flex items-center justify-center text-[#4E535E]">
              <FileText className="w-3.5 h-3.5" />
            </span>
            <div>
              <p className="text-[12.5px] font-bold text-[#141518] leading-tight">
                Invoice reconciliation
              </p>
              <p className="text-[11px] font-medium text-[#7A808C]">
                stripe → netsuite
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3FCE8] border border-[#DCF2C2] text-[#4C7A14] text-[10.5px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8AD927]" />
            Healthy
          </span>
        </div>
        <div className="flex items-center gap-[2.5px]">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className={`w-[2.5px] h-[11px] rounded-full ${
                i === 14 ? 'bg-[#E85A34]' : i < 20 ? 'bg-[#1D1F24]' : 'bg-[#DBDEE5]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Top-Right: Mullion AI */}
      <div
        aria-hidden="true"
        className="hidden lg:flex fixed top-16 right-12 xl:right-24 w-[256px] bg-white/95 backdrop-blur-sm border border-[#E6E8EE] rounded-[20px] p-4 fn-card-shadow fn-float-reverse flex-col gap-2"
      >
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-[#C8F64B] flex items-center justify-center text-[#141518]">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span className="text-[12.5px] font-bold text-[#141518]">
            Mullion AI
          </span>
          <span className="ml-auto text-[10px] font-bold text-[#4C7A14] bg-[#F3FCE8] px-2 py-0.5 rounded-full">
            Live
          </span>
        </div>
        <p className="text-[12px] font-medium text-[#5C616D] leading-snug">
          24 workflows monitored · 99.4% SLA · Auto-retry rules armed.
        </p>
      </div>

      {/* Bottom-Right: Zero Trust SSO */}
      <div
        aria-hidden="true"
        className="hidden lg:flex fixed bottom-16 right-14 xl:right-28 w-[248px] bg-white/95 backdrop-blur-sm border border-[#E6E8EE] rounded-[20px] p-4 fn-card-shadow fn-float-slow flex-col gap-2"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#141518]">
            <ShieldCheck className="w-4 h-4 text-[#4C7A14]" />
            Okta SAML 2.0
          </span>
          <span className="text-[10px] font-bold text-[#8A8F9A] uppercase tracking-wider">
            SOC2
          </span>
        </div>
        <p className="text-[11.5px] font-medium text-[#7A808C]">
          WebAuthn Passkey & SCIM directory sync verified.
        </p>
      </div>

      {/* 4. Center Auth Card */}
      <div className="relative z-10 w-full max-w-[420px] bg-white border border-[#E6E8EE] rounded-[26px] p-7 fn-card-shadow fn-animate-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-[12px] bg-[#151619] text-white flex items-center justify-center font-bold text-base shadow-sm">
            F
          </div>
          <div>
            <h1 className="text-[18px] font-bold text-[#141518] leading-tight">
              Sign in to Fieldnote
            </h1>
            <p className="text-[12px] font-medium text-[#7A808C] mt-0.5">
              Ops workspace · Enterprise SSO
            </p>
          </div>
        </div>

        {/* Primary SSO Providers */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleSso('Okta SAML 2.0')}
            className="w-full flex items-center justify-between bg-[#151619] hover:bg-[#25272C] text-white text-[13px] font-semibold px-4 py-2.5 rounded-full fn-subcard-shadow transition-all active:scale-[0.98] cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C8F64B]" />
              <span>Continue with Okta SSO</span>
            </span>
            {loadingProvider === 'Okta SAML 2.0' ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#C8F64B]" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleSso('Google Workspace')}
            className="w-full flex items-center justify-between bg-[#FAFBFD] hover:bg-white border border-[#E4E6EB] text-[#141518] text-[13px] font-semibold px-4 py-2.5 rounded-full fn-subcard-shadow transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>Continue with Google Workspace</span>
            {loadingProvider === 'Google Workspace' ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#141518]" />
            ) : (
              <ArrowRight className="w-4 h-4 text-[#7A808C]" />
            )}
          </button>

          <button
            type="button"
            disabled={loadingProvider !== null}
            onClick={() => handleSso('Microsoft Entra ID')}
            className="w-full flex items-center justify-between bg-[#FAFBFD] hover:bg-white border border-[#E4E6EB] text-[#141518] text-[13px] font-semibold px-4 py-2.5 rounded-full fn-subcard-shadow transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>Continue with Microsoft Entra</span>
            {loadingProvider === 'Microsoft Entra ID' ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#141518]" />
            ) : (
              <ArrowRight className="w-4 h-4 text-[#7A808C]" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[#ECEEF2]" />
          <span className="text-[10.5px] font-bold tracking-wider text-[#8E939E] uppercase">
            Or Passkey
          </span>
          <div className="flex-1 h-px bg-[#ECEEF2]" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSso('WebAuthn Passkey');
          }}
          className="flex flex-col gap-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-xl border border-[#E2E4E9] px-3.5 py-2.5 text-[13px] font-medium text-[#141518] outline-none focus:border-[#141518]"
          />
          <button
            type="submit"
            disabled={loadingProvider !== null}
            className="w-full flex items-center justify-center gap-2 bg-[#F4F5F7] hover:bg-[#EAECEF] border border-[#E2E4E9] text-[#141518] text-[13px] font-semibold py-2.5 rounded-full transition-all active:scale-[0.98] cursor-pointer"
          >
            <Fingerprint className="w-4 h-4 text-[#4E535E]" />
            <span>Sign in with Passkey</span>
          </button>
        </form>
      </div>

      {/* 5. Live Fieldnote Ops Status Pill Below Auth Card */}
      <div className="relative z-10 mt-5 inline-flex items-center gap-2.5 bg-white/90 backdrop-blur-sm border border-[#E6E8EE] rounded-full px-4 py-2 fn-subcard-shadow fn-animate-in">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9CE02E] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#8AD927]" />
        </span>
        <span className="text-[12px] font-semibold text-[#23262D]">
          FIELDNOTE · OPS CONSOLE
        </span>
        <span className="text-[11.5px] font-medium text-[#7A808C] hidden sm:inline">
          · 24 workflows active · 99.4% 24h SLA
        </span>
      </div>
    </div>
  );
}
