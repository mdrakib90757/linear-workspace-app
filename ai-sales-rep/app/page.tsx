"use client";

import { useState, useEffect } from "react";
import AppSidebar from "../component/Sidebar";

// Eased animated counter component matching mock
function CountUp({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 850,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let start: number | null = null;
    let animId: number;

    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = ease * target;

      setVal(decimals === 0 ? Math.floor(current) : parseFloat(current.toFixed(decimals)));

      if (progress < 1) {
        animId = requestAnimationFrame(step);
      } else {
        setVal(target);
      }
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [target, duration, decimals]);

  return (
    <span>
      {prefix}
      {decimals === 0 ? val.toLocaleString() : val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [toastMessage, setToastMessage] = useState<string>("");
  const [isToastShow, setIsToastShow] = useState<boolean>(false);
  const [aiInput, setAiInput] = useState<string>("");

  // Toast Notification helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setIsToastShow(true);
    setTimeout(() => {
      setIsToastShow(false);
    }, 2600);
  };

  // Tab change handler
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };

  return (
    <div className="app-wrapper">
      
      {/* 1. Left Sidebar (100% Mock Matched) */}
      <AppSidebar 
        activeTab={activeTab} 
        onTabChange={handleTabChange} 
        onToast={triggerToast} 
      />

      {/* 2. Main Container */}
      <main className="main-container">

        {/* Top Navigation Bar */}
        <header className="top-bar">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="text" className="search-input" placeholder="Search" />
          </div>

          <div className="top-bar-right">
            <button className="icon-action-btn" title="Chat" onClick={() => triggerToast("Chat messages opened")}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </button>

            <button className="icon-action-btn" title="Notifications" onClick={() => triggerToast("Notifications checked")}>
              <span className="notification-dot" />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            <div className="user-profile-pill" onClick={() => triggerToast("Profile: Totok Michael")}>
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                alt="Avatar"
                className="user-avatar"
              />
              <div className="user-info">
                <div className="user-name-row">
                  <span>Totok Michael</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
                <span className="user-email">tmichael@gmail.com</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <section className="content-area">

          {/* ========================================================
               TAB 1: DASHBOARD (EXACT SCREENSHOT & MOCK MATCH)
               ======================================================== */}
          <div key={activeTab === "dashboard" ? "dashboard" : undefined} className={`tab-page ${activeTab === "dashboard" ? "active-page" : ""}`}>
            
            {/* Dashboard Header */}
            <div className="dashboard-header stagger-card" style={{ animationDelay: "0s" }}>
              <div className="header-text">
                <h1>Dashboard</h1>
                <p>Good morning, Totok! Here's what's happening with your sales today.</p>
              </div>
              <button className="date-filter-btn" onClick={() => triggerToast("Date range: Last 7 days")}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Last 7 days</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            {/* Row 1: 4 Stat Metric Cards (Staggered Animation) */}
            <div className="stat-cards-grid">
              {/* Card 1 */}
              <div className="stat-card stagger-card" style={{ animationDelay: "0.06s" }}>
                <div className="stat-card-top">
                  <div className="stat-icon-title">
                    <div className="stat-icon-wrap icon-purple">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                      </svg>
                    </div>
                    <span className="stat-title">Total Leads</span>
                  </div>
                  <span className="stat-arrow">↗</span>
                </div>
                <div className="stat-value">
                  <CountUp target={248} />
                </div>
                <div className="stat-trend">
                  <span>+12%</span>
                  <span style={{ color: "#6b7280", fontWeight: 500 }}>VS Last Week</span>
                </div>
              </div>

              {/* Card 2 */}
              <div className="stat-card stagger-card" style={{ animationDelay: "0.12s" }}>
                <div className="stat-card-top">
                  <div className="stat-icon-title">
                    <div className="stat-icon-wrap icon-amber">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                      </svg>
                    </div>
                    <span className="stat-title">Converted</span>
                  </div>
                  <span className="stat-arrow">↗</span>
                </div>
                <div className="stat-value">
                  <CountUp target={42} />
                </div>
                <div className="stat-trend">
                  <span>+8%</span>
                  <span style={{ color: "#6b7280", fontWeight: 500 }}>VS Last Week</span>
                </div>
              </div>

              {/* Card 3 */}
              <div className="stat-card stagger-card" style={{ animationDelay: "0.18s" }}>
                <div className="stat-card-top">
                  <div className="stat-icon-title">
                    <div className="stat-icon-wrap icon-blue">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="12" y1="1" x2="12" y2="23" />
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                      </svg>
                    </div>
                    <span className="stat-title">Pipeline Value</span>
                  </div>
                  <span className="stat-arrow">↗</span>
                </div>
                <div className="stat-value">
                  <CountUp target={184500} prefix="$" />
                </div>
                <div className="stat-trend">
                  <span>+24%</span>
                  <span style={{ color: "#6b7280", fontWeight: 500 }}>VS Last Week</span>
                </div>
              </div>

              {/* Card 4 */}
              <div className="stat-card stagger-card" style={{ animationDelay: "0.24s" }}>
                <div className="stat-card-top">
                  <div className="stat-icon-title">
                    <div className="stat-icon-wrap icon-green">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                        <polyline points="17 6 23 6 23 12" />
                      </svg>
                    </div>
                    <span className="stat-title">Conversion Rate</span>
                  </div>
                  <span className="stat-arrow">↗</span>
                </div>
                <div className="stat-value">
                  <CountUp target={16.9} decimals={1} suffix="%" />
                </div>
                <div className="stat-trend">
                  <span>+3.5%</span>
                  <span style={{ color: "#6b7280", fontWeight: 500 }}>VS Last Week</span>
                </div>
              </div>
            </div>

            {/* Row 2: 3 Analytics Charts */}
            <div className="charts-grid">
              {/* Chart 1: Leads Overview */}
              <div className="chart-card stagger-card" style={{ animationDelay: "0.30s" }}>
                <div className="chart-card-header">
                  <span className="chart-card-title">Leads Overview</span>
                  <span className="stat-arrow">↗</span>
                </div>
                <div className="chart-big-number">
                  <CountUp target={248} />
                </div>
                <div className="leads-chart-wrapper">
                  <div className="stem-bar-col">
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "38px" }} />
                    </div>
                    <span className="stem-label">S</span>
                  </div>
                  <div className="stem-bar-col">
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "52px" }} />
                    </div>
                    <span className="stem-label">M</span>
                  </div>
                  {/* Tuesday (Active Glowing Column) */}
                  <div className="stem-bar-col active-stem">
                    <span className="stem-tooltip-pill">+52</span>
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "78px" }} />
                    </div>
                    <span className="stem-label">T</span>
                  </div>
                  <div className="stem-bar-col">
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "44px" }} />
                    </div>
                    <span className="stem-label">W</span>
                  </div>
                  <div className="stem-bar-col">
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "58px" }} />
                    </div>
                    <span className="stem-label">T</span>
                  </div>
                  <div className="stem-bar-col">
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "32px" }} />
                    </div>
                    <span className="stem-label">F</span>
                  </div>
                  <div className="stem-bar-col">
                    <div className="stem-line-container">
                      <div className="stem-dot" />
                      <div className="stem-line" style={{ height: "46px" }} />
                    </div>
                    <span className="stem-label">S</span>
                  </div>
                </div>
              </div>

              {/* Chart 2: Conversion Rate (100% PHOTO MATCH) */}
              <div className="chart-card conversion-card stagger-card" style={{ animationDelay: "0.36s" }}>
                <div className="chart-card-header">
                  <span className="chart-card-title">Conversion Rate</span>
                  <button className="chart-card-action-btn" title="View details" onClick={() => triggerToast("Conversion Rate details")}>↗</button>
                </div>
                <div className="donut-chart-container">
                  <div className="donut-svg-wrapper">
                    <svg className="donut-svg-exact" viewBox="0 0 200 200">
                      <circle cx="100" cy="100" r="74" fill="none" stroke="#e5e9f0" strokeWidth="1.5" strokeDasharray="3.5 3.5" opacity="0.9" />
                      {/* Purple Slice (In Progress 65%) */}
                      <path className="donut-slice" d="M 100 44 A 56 56 0 1 1 54.7 132.9 L 85.44 110.58 A 18 18 0 1 0 100 82 Z" fill="#6d48ff" />
                      {/* Dark Charcoal Slice (Lost 22%) */}
                      <path className="donut-slice" d="M 54.7 132.9 A 56 56 0 0 1 59.18 61.67 L 86.88 87.68 A 18 18 0 0 0 85.44 110.58 Z" fill="#2d3139" />
                      {/* Vibrant Green Slice (Wins 13%) */}
                      <path className="donut-slice" d="M 59.18 61.67 A 56 56 0 0 1 100 44 L 100 82 A 18 18 0 0 0 86.88 87.68 Z" fill="#2bd84d" />
                      {/* Center Crisp White Hole */}
                      <circle cx="100" cy="100" r="17.5" fill="#ffffff" />
                    </svg>

                    <div className="donut-badge-box badge-wins">
                      <span className="badge-value-primary">13%</span>
                      <span className="badge-sub-label">Wins</span>
                    </div>
                    <div className="donut-badge-box badge-lost">
                      <span className="badge-value-primary">23%</span>
                      <span className="badge-sub-label">Lost</span>
                    </div>
                    <div className="donut-badge-box badge-in-progress">
                      <span className="badge-value-primary">65% In</span>
                      <span className="badge-sub-label">Progress</span>
                    </div>
                  </div>
                </div>
                <div className="donut-legend-exact">
                  <div className="legend-exact-item"><span className="legend-square square-won" /><span>Won</span></div>
                  <div className="legend-exact-item"><span className="legend-square square-lost" /><span>Lost</span></div>
                  <div className="legend-exact-item"><span className="legend-square square-progress" /><span>In Progress</span></div>
                </div>
              </div>

              {/* Chart 3: Pipeline Value */}
              <div className="chart-card stagger-card" style={{ animationDelay: "0.42s" }}>
                <div className="chart-card-header">
                  <span className="chart-card-title">Pipeline Value</span>
                  <span className="stat-arrow">↗</span>
                </div>
                <div className="chart-big-number">
                  <CountUp target={184500} prefix="$" />
                  <span className="chart-badge-small">+24%</span>
                </div>
                <div className="pipeline-chart-wrapper">
                  <div className="chart-y-axis">
                    <span>15</span>
                    <span>10</span>
                    <span>5</span>
                    <span>0</span>
                  </div>
                  <div className="bars-container">
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                      </div>
                      <span className="bar-week-label">W1</span>
                    </div>
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                      </div>
                      <span className="bar-week-label">W2</span>
                    </div>
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                      </div>
                      <span className="bar-week-label">W3</span>
                    </div>
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                      </div>
                      <span className="bar-week-label">W4</span>
                    </div>
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                        <div className="bar-pill-segment" />
                      </div>
                      <span className="bar-week-label">W5</span>
                    </div>
                    {/* W6 */}
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        {[...Array(8)].map((_, i) => (
                          <div key={i} className="bar-pill-segment active-purple" />
                        ))}
                      </div>
                      <span className="bar-week-label">W6</span>
                    </div>
                    {/* W7 */}
                    <div className="pipeline-bar-col">
                      <div className="stacked-pills">
                        {[...Array(9)].map((_, i) => (
                          <div key={i} className="bar-pill-segment active-purple" />
                        ))}
                      </div>
                      <span className="bar-week-label">W7</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Team Table + AI Insight */}
            <div className="bottom-grid">
              {/* Left: Team Table */}
              <div className="team-card stagger-card" style={{ animationDelay: "0.48s" }}>
                <div className="team-card-header">
                  <div className="team-header-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <span>Team Performance</span>
                  </div>
                  <div className="team-actions">
                    <button className="btn-pill-subtle" onClick={() => triggerToast("Sorting options")}>Sort ⇅</button>
                    <button className="btn-pill-subtle" onClick={() => triggerToast("Filtering team list")}>Filter ⇕</button>
                  </div>
                </div>

                <table className="team-table">
                  <thead>
                    <tr>
                      <th>Team Member</th>
                      <th>Assigned Leads</th>
                      <th>Conversion Rate</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <div className="member-cell">
                          <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="Sarah Miller" className="member-avatar" />
                          <div className="member-details">
                            <span className="member-name">Sarah Miller</span>
                            <span className="member-role">Senior SDR</span>
                          </div>
                        </div>
                      </td>
                      <td className="value-cell"><CountUp target={32} suffix=" Leads" /></td>
                      <td className="value-cell"><CountUp target={22} suffix="% Conversion" /></td>
                      <td><span className="status-badge-active">Active</span></td>
                    </tr>
                    <tr>
                      <td>
                        <div className="member-cell">
                          <input type="checkbox" defaultChecked className="member-checkbox" />
                          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="David Kim" className="member-avatar" />
                          <div className="member-details">
                            <span className="member-name">David Kim</span>
                            <span className="member-role">Sales Specialist</span>
                          </div>
                        </div>
                      </td>
                      <td className="value-cell"><CountUp target={28} suffix=" Leads" /></td>
                      <td className="value-cell"><CountUp target={19} suffix="% Conversion" /></td>
                      <td><span className="status-badge-active">Active</span></td>
                    </tr>
                    <tr>
                      <td>
                        <div className="member-cell">
                          <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80" alt="Lisa Chen" className="member-avatar" />
                          <div className="member-details">
                            <span className="member-name">Lisa Chen</span>
                            <span className="member-role">Account Executive</span>
                          </div>
                        </div>
                      </td>
                      <td className="value-cell"><CountUp target={25} suffix=" Leads" /></td>
                      <td className="value-cell"><CountUp target={16} suffix="% Conversion" /></td>
                      <td><span className="status-badge-active">Active</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Right: AI Insight Widget */}
              <div className="ai-insight-card stagger-card" style={{ animationDelay: "0.54s" }}>
                <div className="ai-card-header">
                  <div className="ai-card-title">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
                    </svg>
                    <span>AI Insight</span>
                  </div>
                  <button className="btn-pill-subtle" style={{ padding: "4px 8px", borderRadius: "6px" }}>⋮</button>
                </div>

                {/* 3D Glowing AI Sphere */}
                <div className="ai-orb-container">
                  <div className="ai-orb" />
                </div>

                <div className="ai-greeting-title">Good morning, Michael</div>
                <div className="ai-greeting-desc">
                  Lead Opportunities & Insights.<br />
                  How can I help you?
                </div>

                <div className="ai-chips-list">
                  <button className="ai-chip" onClick={() => setAiInput("Generate personalized pitches")}>Generate personalized pitches</button>
                  <button className="ai-chip" onClick={() => setAiInput("Inactive accounts")}>Inactive accounts</button>
                  <button className="ai-chip" onClick={() => setAiInput("Find leads ready")}>Find leads ready</button>
                </div>

                <div className="ai-input-pill">
                  <span className="ai-input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask me anything..."
                    className="ai-input-text"
                  />
                  <span className="ai-input-icon" title="Voice Input" onClick={() => triggerToast("Voice input listening...")}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="23" />
                      <line x1="8" y1="23" x2="16" y2="23" />
                    </svg>
                  </span>
                  <button className="ai-send-btn" onClick={() => { triggerToast(`AI Thinking: "${aiInput}"`); setAiInput(""); }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="19" x2="12" y2="5" />
                      <polyline points="5 12 12 5 19 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* ========================================================
               TAB 2: LEADS (DEDICATED FULL VIEW)
               ======================================================== */}
          <div className={`tab-page ${activeTab === "leads" ? "active-page" : ""}`}>
            <div className="dashboard-header stagger-card">
              <div className="header-text">
                <h1>Leads Management</h1>
                <p>Track, qualify, and convert your 248 active leads with AI intent scoring.</p>
              </div>
              <button className="primary-pill-btn" onClick={() => triggerToast("Creating new lead...")}>+ Add New Lead</button>
            </div>

            <div className="filter-chips-bar stagger-card">
              <span className="chip-item active">All Leads (248)</span>
              <span className="chip-item">High Intent 🔥 (42)</span>
              <span className="chip-item">Qualified (86)</span>
              <span className="chip-item">Negotiation (34)</span>
              <span className="chip-item">Unassigned (12)</span>
            </div>

            <div className="stat-cards-grid">
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Active Leads</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">248</div>
                <div className="stat-trend"><span>+14% VS Last Week</span></div>
              </div>
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">High Intent</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">42</div>
                <div className="stat-trend"><span>Score 90+</span></div>
              </div>
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Avg Response</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">4.2m</div>
                <div className="stat-trend"><span>-35% with AI</span></div>
              </div>
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Qualified Rate</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">38.4%</div>
                <div className="stat-trend"><span>+5.2%</span></div>
              </div>
            </div>

            <div className="team-card stagger-card">
              <div className="team-card-header">
                <div className="team-header-left"><span>Recent High-Intent Leads</span></div>
              </div>
              <table className="team-table">
                <thead><tr><th>Lead & Company</th><th>Deal Potential</th><th>AI Intent Score</th><th>Assigned SDR</th></tr></thead>
                <tbody>
                  <tr>
                    <td><b>Alex Cooper</b> • Acme Cloud</td>
                    <td className="value-cell">$48,000 / yr</td>
                    <td><span style={{ background: "#dcfce7", color: "#15803d", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", fontSize: "11px" }}>96/100 (Very High)</span></td>
                    <td className="value-cell">Sarah Miller</td>
                  </tr>
                  <tr>
                    <td><b>Elena Rostova</b> • Nexus FinTech</td>
                    <td className="value-cell">$32,500 / yr</td>
                    <td><span style={{ background: "#dcfce7", color: "#15803d", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", fontSize: "11px" }}>91/100 (High)</span></td>
                    <td className="value-cell">David Kim</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ========================================================
               TAB 3: PIPELINE (DEDICATED KANBAN VIEW)
               ======================================================== */}
          <div className={`tab-page ${activeTab === "pipeline" ? "active-page" : ""}`}>
            <div className="dashboard-header stagger-card">
              <div className="header-text">
                <h1>Sales Pipeline & Deals</h1>
                <p>Total pipeline worth $184,500 across 4 conversion stages with 65.2% win rate.</p>
              </div>
              <button className="primary-pill-btn" onClick={() => triggerToast("New Deal created")}>+ Add Deal</button>
            </div>

            <div className="stat-cards-grid">
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Pipeline Value</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">$184,500</div>
                <div className="stat-trend"><span>+24% VS Last Week</span></div>
              </div>
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Weighted Forecast</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">$142,800</div>
                <div className="stat-trend"><span>82% Confidence</span></div>
              </div>
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Win Rate</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">65.2%</div>
                <div className="stat-trend"><span>+4.1%</span></div>
              </div>
              <div className="stat-card stagger-card">
                <div className="stat-card-top"><span className="stat-title">Avg Sales Cycle</span><span className="stat-arrow">↗</span></div>
                <div className="stat-value">18 Days</div>
                <div className="stat-trend"><span>-4 Days Faster</span></div>
              </div>
            </div>

            <div className="pipeline-kanban-board">
              <div className="kanban-col stagger-card">
                <div className="kanban-col-header"><span className="kanban-title">Discovery <span className="kanban-count-badge">6</span></span><span className="kanban-amount">$42.0k</span></div>
                <div className="deal-card"><div className="deal-card-top"><span className="deal-company">Acme Cloud</span><span className="deal-value">$24,000</span></div></div>
              </div>
              <div className="kanban-col stagger-card">
                <div className="kanban-col-header"><span className="kanban-title">Demo Scheduled <span className="kanban-count-badge">5</span></span><span className="kanban-amount">$58.5k</span></div>
                <div className="deal-card"><div className="deal-card-top"><span className="deal-company">Finova AI</span><span className="deal-value">$36,000</span></div></div>
              </div>
              <div className="kanban-col stagger-card">
                <div className="kanban-col-header"><span className="kanban-title">Proposal Sent <span className="kanban-count-badge">4</span></span><span className="kanban-amount">$52.0k</span></div>
                <div className="deal-card"><div className="deal-card-top"><span className="deal-company">Delta Analytics</span><span className="deal-value">$52,000</span></div></div>
              </div>
              <div className="kanban-col stagger-card">
                <div className="kanban-col-header"><span className="kanban-title">Closing <span className="kanban-count-badge">3</span></span><span className="kanban-amount">$32.0k</span></div>
                <div className="deal-card"><div className="deal-card-top"><span className="deal-company">Orbit Global</span><span className="deal-value">$32,000</span></div></div>
              </div>
            </div>
          </div>

          {/* ========================================================
               TAB 4: TEAM
               ======================================================== */}
          <div className={`tab-page ${activeTab === "team" ? "active-page" : ""}`}>
            <div className="dashboard-header stagger-card">
              <div className="header-text">
                <h1>Sales Team Performance</h1>
                <p>Individual SDR metrics, quotas attainment and conversion leaderboards.</p>
              </div>
            </div>
            <div className="team-cards-grid">
              <div className="member-perf-card stagger-card">
                <div className="member-perf-header">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" className="member-avatar" />
                  <div className="member-details"><span className="member-name">Sarah Miller</span><span className="member-role">Senior SDR</span></div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 700 }}><span>Monthly Quota</span><span style={{ color: "var(--primary)" }}>124% Attained</span></div>
                <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: "100%" }} /></div>
              </div>
              <div className="member-perf-card stagger-card">
                <div className="member-perf-header">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" className="member-avatar" />
                  <div className="member-details"><span className="member-name">David Kim</span><span className="member-role">Sales Specialist</span></div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 700 }}><span>Monthly Quota</span><span style={{ color: "var(--primary)" }}>108% Attained</span></div>
                <div className="progress-bar-bg"><div className="progress-bar-fill" style={{ width: "88%" }} /></div>
              </div>
            </div>
          </div>

          {/* ========================================================
               TAB 5: TASK
               ======================================================== */}
          <div className={`tab-page ${activeTab === "task" ? "active-page" : ""}`}>
            <div className="dashboard-header stagger-card">
              <div className="header-text">
                <h1>Tasks & Daily Agenda</h1>
                <p>AI prioritized follow-ups, calls and demos scheduled for today.</p>
              </div>
            </div>
            <div className="team-card stagger-card">
              <table className="team-table">
                <thead><tr><th>Task Title</th><th>Target Account</th><th>Priority</th></tr></thead>
                <tbody>
                  <tr>
                    <td><b>Follow up on contract proposal</b></td>
                    <td>Acme Cloud</td>
                    <td><span style={{ background: "#fee2e2", color: "#b91c1c", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", fontSize: "11px" }}>Urgent</span></td>
                  </tr>
                  <tr>
                    <td><b>Demo presentation & security review</b></td>
                    <td>Nexus FinTech</td>
                    <td><span style={{ background: "#fef3c7", color: "#b45309", fontWeight: 700, padding: "3px 8px", borderRadius: "6px", fontSize: "11px" }}>High</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* ========================================================
               TAB 6, 7, 8: NOTIFICATION, SETTING, HELP
               ======================================================== */}
          <div className={`tab-page ${activeTab === "notification" || activeTab === "setting" || activeTab === "help" ? "active-page" : ""}`}>
            <div className="dashboard-header stagger-card">
              <div className="header-text">
                <h1>{activeTab === "notification" ? "Notification Center" : activeTab === "setting" ? "Workspace Settings" : "Help & Support"}</h1>
                <p>Manage and configure your sales workspace preferences.</p>
              </div>
            </div>
            <div className="team-card stagger-card">
              <p style={{ color: "#64748b", fontSize: "13.5px" }}>Active configuration panel loaded for {activeTab}.</p>
            </div>
          </div>

        </section>

      </main>

      {/* Interactive Toast Notification */}
      <div className={`demo-toast ${isToastShow ? "show" : ""}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
        <span>{toastMessage}</span>
      </div>

    </div>
  );
}
