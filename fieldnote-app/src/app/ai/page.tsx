'use client';

/**
 * ============================================================================
 * Mullion AI Assistant Route `/ai` (src/app/ai/page.tsx)
 * ============================================================================
 * WHERE USED:
 *   - Navigated to from the Sparkle (`✦`) icon at the bottom of the dark
 *     navigation pill in `ActivityRail.tsx`.
 * WHY USED:
 *   - Provides an interactive ops AI assistant (`Mullion AI`) that answers
 *     questions about runs, workflows, and approvals with inline telemetry
 *     summaries, one-click remediation actions (`Pause retries · 15 min`),
 *     and quick-prompt chips.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Loader2,
  MessageSquare,
  Paperclip,
  Pause,
  Play,
  Plus,
  Send,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  metrics?: { label: string; value: string }[];
  followUp?: string;
  showActions?: boolean;
  isLoading?: boolean;
}

interface ChatThread {
  id: string;
  title: string;
  section: 'TODAY' | 'EARLIER';
  messages: ChatMessage[];
}

const INITIAL_THREADS: ChatThread[] = [
  {
    id: 'chat-1',
    title: 'Why is invoice recon slow?',
    section: 'TODAY',
    messages: [
      {
        id: 'm-1',
        role: 'user',
        text: 'Why is Invoice reconciliation slow today?',
      },
      {
        id: 'm-2',
        role: 'assistant',
        text: 'It is 3.1× slower since 09:40. Step 3, Pull refunds, keeps getting 502 from Stripe, and every try waits for the timeout before the next one starts.',
        metrics: [
          { label: 'Failed runs today', value: '2 · R-8841 and R-8835' },
          { label: 'Queued behind it', value: '41 runs' },
          { label: 'Stripe status', value: 'Degraded since 09:31' },
        ],
        followUp:
          'I can pause retries for 15 minutes so the queue drains, then try again when Stripe recovers.',
        showActions: true,
      },
      {
        id: 'm-3',
        role: 'user',
        text: 'Pause them and tell #finance-ops.',
      },
      {
        id: 'm-4',
        role: 'assistant',
        text: 'Pausing retries and drafting the Slack message...',
        isLoading: true,
      },
    ],
  },
  {
    id: 'chat-2',
    title: 'Draft a retry rule for Stripe',
    section: 'TODAY',
    messages: [
      {
        id: 'm-2-1',
        role: 'user',
        text: 'Draft an exponential backoff retry rule for Stripe 502s.',
      },
      {
        id: 'm-2-2',
        role: 'assistant',
        text: 'Here is a recommended retry policy for Stripe webhook & refund calls: 3 attempts with 8s, 24s, and 60s backoff, plus circuit-breaking after 5 consecutive 502s.',
        metrics: [
          { label: 'Max attempts', value: '3 retries' },
          { label: 'Backoff curve', value: '8s → 24s → 60s' },
          { label: 'Alert channel', value: '#finance-ops' },
        ],
      },
    ],
  },
  {
    id: 'chat-3',
    title: 'Who approved Okta admin i...',
    section: 'EARLIER',
    messages: [
      {
        id: 'm-3-1',
        role: 'user',
        text: 'Who approved Okta admin access in the last 7 days?',
      },
      {
        id: 'm-3-2',
        role: 'assistant',
        text: 'Dana Kim approved 2 Okta admin grants this week. Request AR-214 for Leo Park (asked by Tomás Rivera) is still waiting in your queue.',
      },
    ],
  },
  {
    id: 'chat-4',
    title: "Summarise yesterday's failur...",
    section: 'EARLIER',
    messages: [
      {
        id: 'm-4-1',
        role: 'user',
        text: "Summarise yesterday's failures across Finance.",
      },
      {
        id: 'm-4-2',
        role: 'assistant',
        text: 'There was 1 transient NetSuite timeout on Payroll export at 14:02 that recovered automatically on retry #2. All other 312 Finance runs succeeded.',
      },
    ],
  },
  {
    id: 'chat-5',
    title: 'Vendors with no activity in 9...',
    section: 'EARLIER',
    messages: [
      {
        id: 'm-5-1',
        role: 'user',
        text: 'Which vendors have had no activity in 90+ days?',
      },
      {
        id: 'm-5-2',
        role: 'assistant',
        text: '3 vendors in the Vendors folder have zero invoice or renewal activity in the last 18 months. A cleanup approval (VD-031) is queued for review.',
      },
    ],
  },
];

const QUICK_PROMPTS = [
  'Show failed runs this week',
  'Draft an approval rule',
  'Compare to last Tuesday',
];

export default function MullionAiPage() {
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('chat-1');
  const [input, setInput] = useState('');
  const [retriesPaused, setRetriesPaused] = useState(false);
  const idCounterRef = useRef(100);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread.messages.length, activeThread.id]);

  const handleNewChat = () => {
    const seq = ++idCounterRef.current;
    const newId = `chat-${seq}`;
    const fresh: ChatThread = {
      id: newId,
      title: 'New ops conversation',
      section: 'TODAY',
      messages: [
        {
          id: `m-${seq}`,
          role: 'assistant',
          text: 'Ask me about any workflow run, latency spike, failed step, or pending approval in your Ops workspace.',
        },
      ],
    };
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(newId);
  };

  const handleSend = (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text) return;

    const seq = ++idCounterRef.current;

    const userMsg: ChatMessage = {
      id: `u-${seq}`,
      role: 'user',
      text,
    };

    const replyMsg: ChatMessage = {
      id: `a-${seq}`,
      role: 'assistant',
      text: `Checked Ops workspace telemetry for "${text}". Finance has 1 degraded workflow (Invoice reconciliation, 3.1× slower) and 3 pending approvals.`,
      metrics: [
        { label: 'Active workflows', value: '24 across 3 folders' },
        { label: 'Success rate (24h)', value: '99.4%' },
      ],
    };

    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              title:
                thread.title === 'New ops conversation'
                  ? text.slice(0, 28) + (text.length > 28 ? '...' : '')
                  : thread.title,
              messages: [...thread.messages, userMsg, replyMsg],
            }
          : thread
      )
    );

    if (!promptText) setInput('');
  };

  const todayThreads = threads.filter((t) => t.section === 'TODAY');
  const earlierThreads = threads.filter((t) => t.section === 'EARLIER');

  return (
    <div className="flex flex-col gap-4 flex-1 min-h-0">
      {/* Top Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.08em] text-[#8A8F9A] uppercase">
            FIELDNOTE / MULLION AI
          </p>
          <h1 className="text-[32px] font-bold text-[#141518] tracking-[-0.03em] leading-tight mt-0.5">
            Mullion AI
          </h1>
          <p className="text-[13px] font-medium text-[#6C717D] mt-0.5">
            Answers from your runs, workflows and approvals
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewChat}
          className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[13px] font-semibold px-4 py-2 rounded-full fn-subcard-shadow transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.4} />
          <span>New chat</span>
        </button>
      </header>

      {/* 2-Column Chat Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-4 items-stretch flex-1 min-h-0">
        {/* Left Card: Chats History (scrolls internally) */}
        <aside className="bg-white border border-[#E8EAEE] rounded-[22px] p-4 fn-card-shadow flex flex-col gap-3 min-h-0">
          <h2 className="text-[15.5px] font-bold text-[#141518] tracking-[-0.015em] px-1 shrink-0">
            Chats
          </h2>

          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-4 pr-0.5">

          {/* TODAY */}
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.07em] text-[#8E939E] uppercase px-1.5 mb-2">
              Today
            </p>
            <div className="flex flex-col gap-1">
              {todayThreads.map((thread) => {
                const active = thread.id === activeThread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[12px] text-[12.5px] text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-white border border-[#E6E8EE] fn-subcard-shadow text-[#141518] font-bold'
                        : 'text-[#3B3F48] font-semibold hover:bg-[#F5F6F8]'
                    }`}
                  >
                    <MessageSquare
                      className="w-3.5 h-3.5 text-[#7A808C] shrink-0"
                      strokeWidth={1.85}
                    />
                    <span className="truncate">{thread.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* EARLIER */}
          <div>
            <p className="text-[10.5px] font-bold tracking-[0.07em] text-[#8E939E] uppercase px-1.5 mb-2">
              Earlier
            </p>
            <div className="flex flex-col gap-1">
              {earlierThreads.map((thread) => {
                const active = thread.id === activeThread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[12px] text-[12.5px] text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-white border border-[#E6E8EE] fn-subcard-shadow text-[#141518] font-bold'
                        : 'text-[#3B3F48] font-semibold hover:bg-[#F5F6F8]'
                    }`}
                  >
                    <MessageSquare
                      className="w-3.5 h-3.5 text-[#7A808C] shrink-0"
                      strokeWidth={1.85}
                    />
                    <span className="truncate">{thread.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
          </div>
        </aside>

        {/* Right Card: Active Conversation (messages scroll internally; composer stays pinned) */}
        <section className="bg-white border border-[#E8EAEE] rounded-[22px] p-5 fn-card-shadow flex flex-col justify-between min-h-0">
          {/* Messages List */}
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-5 pr-2">
            {activeThread.messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div
                    key={msg.id}
                    className="flex items-center justify-end gap-2.5"
                  >
                    <div className="bg-[#F2F3F6] border border-[#E8EAEE] text-[#141518] text-[13px] font-semibold px-4 py-2 rounded-full max-w-[80%]">
                      {msg.text}
                    </div>
                    <div className="w-7 h-7 rounded-full bg-[#151619] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      DK
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-3">
                  <span className="w-6 h-6 mt-0.5 rounded-full bg-[#C8F64B] shrink-0" />
                  <div className="flex-1 min-w-0">
                    {msg.isLoading ? (
                      <div className="flex items-center gap-2 text-[13px] font-medium text-[#6C717D] pt-0.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8A8F9A]" />
                        <span>{msg.text}</span>
                      </div>
                    ) : (
                      <>
                        <p className="text-[13.5px] font-medium text-[#1F2127] leading-relaxed">
                          {msg.text}
                        </p>

                        {msg.metrics && (
                          <div className="mt-3 bg-[#ECEEF2]/80 border border-[#E2E4EA] rounded-[14px] px-4 py-1 divide-y divide-[#DFE2E8]">
                            {msg.metrics.map((row) => (
                              <div
                                key={row.label}
                                className="flex items-center justify-between py-2 text-[12.5px]"
                              >
                                <span className="font-medium text-[#6C717D]">
                                  {row.label}
                                </span>
                                <span className="font-bold text-[#141518]">
                                  {row.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {msg.followUp && (
                          <p className="text-[13.5px] font-medium text-[#1F2127] leading-relaxed mt-3">
                            {msg.followUp}
                          </p>
                        )}

                        {msg.showActions && (
                          <div className="flex items-center gap-2 mt-3 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setRetriesPaused((prev) => !prev)}
                              className="inline-flex items-center gap-1.5 bg-[#F4F5F7] hover:bg-[#EAECEF] border border-[#E2E4E9] text-[#141518] text-[12px] font-semibold px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                            >
                              {retriesPaused ? (
                                <>
                                  <Play className="w-3 h-3 text-[#4C7A14]" />
                                  <span>Retries paused</span>
                                </>
                              ) : (
                                <>
                                  <Pause className="w-3 h-3 text-[#4E535E]" />
                                  <span>Pause retries · 15 min</span>
                                </>
                              )}
                            </button>

                            <Link
                              href="/runs"
                              className="inline-flex items-center gap-1.5 bg-[#F4F5F7] hover:bg-[#EAECEF] border border-[#E2E4E9] text-[#141518] text-[12px] font-semibold px-3 py-1.5 rounded-full transition-colors"
                            >
                              <ExternalLink className="w-3 h-3 text-[#4E535E]" />
                              <span>Open R-8841</span>
                            </Link>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Suggestion Chips + Prompt Input */}
          <div className="mt-4 pt-3 border-t border-[#F0F1F4] flex flex-col gap-3 shrink-0">
            <div className="flex items-center gap-2 flex-wrap">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="bg-white hover:bg-[#FAFBFD] border border-[#E4E6EB] text-[#23262D] text-[12px] font-semibold px-3 py-1.5 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="bg-[#F4F5F7] border border-[#DFE2E8] rounded-[16px] p-3 flex flex-col gap-2.5 focus-within:border-[#141518] transition-colors"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about a run, a workflow or an approval..."
                className="w-full bg-transparent text-[13px] font-medium text-[#141518] placeholder:text-[#8A8F9A] outline-none"
              />

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8A8F9A]">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>Mullion can be wrong. Check before you approve.</span>
                </span>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-[#151619] hover:bg-[#25272C] text-white text-[12px] font-semibold px-3.5 py-1.5 rounded-full fn-subcard-shadow transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Send</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
