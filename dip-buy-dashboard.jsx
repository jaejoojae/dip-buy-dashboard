import { useState } from "react";

const USDMYR = 4.35;

const triggerSignals = {
  spx: { current: 6575, dma200: 6641, dma50: 6789, rsi: 45.7, aboveDma50Pct: 27.6, aboveDma200Pct: 49.2, fibTarget: 6170, ath: 7000, breakDate: "Mar 19, 2026" },
  pattern2025: {
    description: "In early 2025, S&P peaked at 6,150 in Feb, dropped to 5,500, bounced to 200 DMA which acted as RESISTANCE, then failed and dropped further to the April 2025 low at 4,850 before staging a massive 44% rally to 7,000 by Jan 2026.",
    stages: [
      { label: "Peak", value: "6,150", date: "Feb 2025", color: "#60a5fa", h: 50 },
      { label: "1st Drop", value: "5,500", date: "Mar 2025", color: "#f87171", h: 28 },
      { label: "200 DMA Reject", value: "~5,900", date: "Mar 2025", color: "#fbbf24", h: 38 },
      { label: "Final Low", value: "4,850", date: "Apr 2025", color: "#ef4444", h: 14 },
      { label: "Rally +44%", value: "7,000", date: "Jan 2026", color: "#4ade80", h: 80 },
    ],
  },
  stocks: [
    { ticker: "NVDA", price: 176.7, dma200: 180, dma50: 183, status: "BELOW", rsi: 41.8 },
    { ticker: "AVGO", price: 313.7, dma200: 325, dma50: 340, status: "BELOW", rsi: 35 },
    { ticker: "CRWD", price: 385, dma200: 370, dma50: 395, status: "ABOVE", rsi: 44 },
    { ticker: "VOO", price: 555, dma200: 565, dma50: 578, status: "BELOW", rsi: 42 },
    { ticker: "QQQ", price: 585, dma200: 600, dma50: 625, status: "BELOW", rsi: 39 },
    { ticker: "SCHD", price: 30.56, dma200: 28.8, dma50: 30.1, status: "ABOVE", rsi: 62 },
  ],
};

const threatFeed = [
  { severity: "CRITICAL", date: "Apr 3", title: "IRGC Threatens Strike on $30B Stargate AI Data Center in UAE", detail: "Iran warns it may target OpenAI/Oracle Stargate AI campus in Abu Dhabi. G42-operated 1GW compute cluster with Nvidia GB300 systems. Follows drone strikes on AWS facilities in UAE/Bahrain.", impact: "NVDA, MSFT, ORCL, GOOGL direct exposure. AI capex thesis repriced." },
  { severity: "CRITICAL", date: "Apr 1", title: "IRGC Names 18 US Tech Companies as Legitimate Targets", detail: "Nvidia, Apple, Microsoft, Google, Meta, Intel, Oracle, Cisco, Palantir, Tesla, JP Morgan, Boeing. First time compute infrastructure providers carry same nation-state liability as consumer platforms.", impact: "Entire AI/cloud supply chain repriced for geopolitical risk premium." },
  { severity: "HIGH", date: "Mar 19", title: "S&P 500 Breaks Below 200 DMA — First Time in 1 Year", detail: "Programmatic selling from quant funds triggered automated liquidations when 200 DMA breached. Mirroring the 2025 pattern: break below, test as resistance, deeper dip, then massive recovery rally.", impact: "Institutional shift from buy-the-dip to capital preservation. Your entry window." },
  { severity: "HIGH", date: "Mar 2026", title: "Iran Drone Strikes Hit AWS Data Centers in UAE & Bahrain", detail: "First known direct military attack on major cloud provider infrastructure. Structural damage, power failures, service outages across region. AWS advising workload migration.", impact: "Cloud infra now a military target. $300B Gulf AI investment pipeline at risk." },
  { severity: "MEDIUM", date: "Q1 2026", title: "Brent Crude Doubles to $118/bbl on Hormuz Fears", detail: "Oil surged from $60.85 to $118.35 in Q1 2026. Energy ETFs dominate YTD performance. Inflationary pressure rising across all transport-dependent sectors.", impact: "SCHD energy weighting (20%) outperforming. Defensive value rotation accelerating." },
  { severity: "MEDIUM", date: "Apr 2026", title: "NVDA Death Cross Forming: 50 DMA Crossing Below 200 DMA", detail: "NVDA 50 DMA ($183) converging with 200 DMA ($180). RSI at 41.8. Price below both MAs. Last death cross in 2022 preceded 40% decline but then 10x rally over next 2 years.", impact: "Short-term bearish. Historically the best contrarian long entry within 3-6 months." },
];

const whyPicks = {
  us: [
    { ticker: "NVDA", rank: 1, reasons: [
      "AI infrastructure monopoly: 95%+ share in training GPUs. No credible competitor at scale",
      "FY26 revenue $216B (+65% YoY). Blackwell cycle still early. $500B FY27 target",
      "Death cross forming = contrarian entry. 2022 death cross preceded a 10x rally over 2 years",
      "Iran fear discount. Core US/allied demand untouched. 90% revenue from non-Middle East",
      "You already hold NVDA. Adding at dip levels compounds your cost basis advantage",
    ]},
    { ticker: "AVGO", rank: 2, reasons: [
      "Custom AI chip (XPU) leader for hyperscalers. Google, Meta, ByteDance building through AVGO",
      "VMware acquisition = $20B+ recurring software revenue, 80%+ margins",
      "TSMC capacity fully booked for AVGO. Supply constraint = pricing power",
      "24% below ATH ($414). 200 DMA at $325 acting as resistance. Sub-$300 is generational",
      "Diversified AI exposure: networking + custom chips + software. Not single-product risk",
    ]},
    { ticker: "CRWD", rank: 3, reasons: [
      "Iran cyber threat landscape is CRWD's direct growth catalyst. Surge in Iranian APT activity",
      "$5B+ ARR, 80% subscription margin, 120%+ net retention. Defensive revenue model",
      "$325B TAM by 2030 (only 3.5% penetrated). Decade-long runway",
      "Only pick trading ABOVE 200 DMA. Relative strength = institutional conviction",
      "Cybersecurity is non-discretionary. Even in recession, security budgets are last cut",
    ]},
  ],
  etf: [
    { ticker: "VOO", rank: 1, reasons: [
      "Broadest US large-cap exposure. 500 companies, 11 sectors. 0.03% expense ratio",
      "S&P below 200 DMA first time in a year. Every prior breach recovered to new ATH",
      "Fibonacci target 6,170 = additional 6% downside = optimal Tranche 2/3 zone",
      "Historical: buying S&P at 200 DMA breach yields avg 15% return over next 12 months",
      "Core anchor. Build around this before picking individual names",
    ]},
    { ticker: "QQQ", rank: 2, reasons: [
      "Higher beta = bigger dip opportunity. Nasdaq down more than S&P in tech selloff",
      "PEG ratio 1.3x vs S&P's 1.47x. Growth-adjusted, QQQ is actually CHEAPER",
      "Full AI ecosystem in one ETF: NVDA, AVGO, MSFT, GOOGL, AMZN, META",
      "Tech selloffs historically overshoot. Iran fear at peak. Recovery tends to be violent",
      "If AI capex cycle is multi-year (data supports this), QQQ at -14% from ATH is a gift",
    ]},
    { ticker: "SCHD", rank: 3, reasons: [
      "Contrarian outperformer: +12% YTD while QQQ/VOO negative. Value rotation is real",
      "3.5% yield, 17x P/E. Chevron, Lockheed, Verizon, PepsiCo = defensive cash flow",
      "20% energy weighting is right exposure at $118/bbl oil",
      "If tech stalls, SCHD protects downside. If tech recovers, you still collect 3.5% yield",
      "Portfolio hedge against your NVDA/QQQ concentration risk",
    ]},
  ],
  my: [
    { ticker: "MAYBANK", rank: 1, reasons: [
      "Malaysia's largest bank. 5.5-6.2% dividend yield consistently for over a decade",
      "Down 9% from ATH RM12.42. Analyst consensus target RM12.49 (11% upside)",
      "GEAR-uP programme driving rerating of government-linked blue chips",
      "MY GDP 5.7% Q4 2025 (strongest since Q2 2024). Banks are direct beneficiaries",
      "Foreign fund reversal expected after RM20B net outflow in 2025. Maybank is #1 inflow target",
    ]},
    { ticker: "CIMB", rank: 2, reasons: [
      "ASEAN banking across MY/ID/SG/TH. Higher growth optionality than Maybank",
      "Lower P/B multiple = more upside torque on foreign fund rotation",
      "Digital banking segment (CIMB Digital Assets) positions for fintech convergence",
      "FBM KLCI banks are 30%+ of index weight. CIMB has lagged = catch-up trade",
      "5.8-6.5% yield. SME credit expansion driving double-digit commercial growth",
    ]},
    { ticker: "TENAGA", rank: 3, reasons: [
      "Utilities defensive. Predictable quarterly dividends. 5.2-5.9% yield",
      "Data centre power demand structural tailwind. MY emerging as SEA DC hub",
      "Regulated utility with government backing. Maximum downside protection",
      "If Iran conflict worsens, energy/utility stocks outperform. Dual-sided catalyst",
      "VM2026 tourism boost = higher GDP activity = higher electricity demand",
    ]},
  ],
};

const usStocks = [
  { ticker: "NVDA", name: "NVIDIA Corp", currentPrice: 176.70, currency: "USD", allocationRM: 3333, fiftyTwoHigh: 212.19, fiftyTwoLow: 86.62, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.30 },{ label: "T2 — Dip -10%", pct: -10, priceAdj: -0.10, allocPct: 0.35 },{ label: "T3 — Deep -20%", pct: -20, priceAdj: -0.20, allocPct: 0.35 }] },
  { ticker: "AVGO", name: "Broadcom Inc", currentPrice: 313.70, currency: "USD", allocationRM: 3333, fiftyTwoHigh: 414.61, fiftyTwoLow: 138.10, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.30 },{ label: "T2 — Dip -10%", pct: -10, priceAdj: -0.10, allocPct: 0.35 },{ label: "T3 — Deep -20%", pct: -20, priceAdj: -0.20, allocPct: 0.35 }] },
  { ticker: "CRWD", name: "CrowdStrike", currentPrice: 385.00, currency: "USD", allocationRM: 3334, fiftyTwoHigh: 425.00, fiftyTwoLow: 220.00, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.30 },{ label: "T2 — Dip -10%", pct: -10, priceAdj: -0.10, allocPct: 0.35 },{ label: "T3 — Deep -20%", pct: -20, priceAdj: -0.20, allocPct: 0.35 }] },
];

const etfs = [
  { ticker: "VOO", name: "Vanguard S&P 500", currentPrice: 555.00, currency: "USD", allocationRM: 3333, fiftyTwoHigh: 610.00, fiftyTwoLow: 480.00, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.30 },{ label: "T2 — Dip -8%", pct: -8, priceAdj: -0.08, allocPct: 0.35 },{ label: "T3 — Deep -15%", pct: -15, priceAdj: -0.15, allocPct: 0.35 }] },
  { ticker: "QQQ", name: "Invesco Nasdaq 100", currentPrice: 585.00, currency: "USD", allocationRM: 3333, fiftyTwoHigh: 680.00, fiftyTwoLow: 460.00, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.30 },{ label: "T2 — Dip -10%", pct: -10, priceAdj: -0.10, allocPct: 0.35 },{ label: "T3 — Deep -18%", pct: -18, priceAdj: -0.18, allocPct: 0.35 }] },
  { ticker: "SCHD", name: "Schwab US Dividend", currentPrice: 30.56, currency: "USD", allocationRM: 3334, fiftyTwoHigh: 32.00, fiftyTwoLow: 25.50, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.40 },{ label: "T2 — Dip -7%", pct: -7, priceAdj: -0.07, allocPct: 0.30 },{ label: "T3 — Deep -12%", pct: -12, priceAdj: -0.12, allocPct: 0.30 }] },
];

const myStocks = [
  { ticker: "MAYBANK", name: "Malayan Banking", currentPrice: 11.26, currency: "MYR", allocationRM: 3333, fiftyTwoHigh: 12.42, fiftyTwoLow: 9.32, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.35 },{ label: "T2 — Dip -8%", pct: -8, priceAdj: -0.08, allocPct: 0.35 },{ label: "T3 — Deep -15%", pct: -15, priceAdj: -0.15, allocPct: 0.30 }] },
  { ticker: "CIMB", name: "CIMB Group", currentPrice: 8.31, currency: "MYR", allocationRM: 3333, fiftyTwoHigh: 9.50, fiftyTwoLow: 6.40, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.35 },{ label: "T2 — Dip -8%", pct: -8, priceAdj: -0.08, allocPct: 0.35 },{ label: "T3 — Deep -15%", pct: -15, priceAdj: -0.15, allocPct: 0.30 }] },
  { ticker: "TENAGA", name: "Tenaga Nasional", currentPrice: 14.38, currency: "MYR", allocationRM: 3334, fiftyTwoHigh: 16.20, fiftyTwoLow: 12.00, tranches: [{ label: "T1 — Starter", pct: 0, priceAdj: 0, allocPct: 0.35 },{ label: "T2 — Dip -8%", pct: -8, priceAdj: -0.08, allocPct: 0.35 },{ label: "T3 — Deep -15%", pct: -15, priceAdj: -0.15, allocPct: 0.30 }] },
];

const sev = { CRITICAL: "#ef4444", HIGH: "#f59e0b", MEDIUM: "#3b82f6" };

function B({ text, color }) {
  return <span style={{ display: "inline-block", fontSize: 9, fontWeight: 700, letterSpacing: 1.2, padding: "2px 7px", borderRadius: 4, background: `${color}20`, color, fontFamily: "'JetBrains Mono', monospace" }}>{text}</span>;
}

function Sec({ title, sub }) {
  return (
    <div style={{ margin: "36px 0 18px", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 24 }}>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", textTransform: "uppercase", letterSpacing: 3, fontFamily: "'JetBrains Mono', monospace", marginBottom: 5 }}>{sub}</div>
      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>{title}</div>
    </div>
  );
}

function TC({ item, col }) {
  const u = item.currency === "USD";
  return (
    <div style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, overflow: "hidden", marginBottom: 14 }}>
      <div style={{ padding: "14px 18px 10px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 700, color: col, letterSpacing: 1 }}>{item.ticker}</span>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>{item.name}</span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700 }}>{u ? "$" : "RM"}{item.currentPrice.toFixed(2)}</div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.2)", fontFamily: "'JetBrains Mono', monospace" }}>52W: {u ? "$" : "RM"}{item.fiftyTwoLow} — {u ? "$" : "RM"}{item.fiftyTwoHigh}</div>
        </div>
      </div>
      <div style={{ padding: "6px 18px" }}>
        <div style={{ height: 4, background: "rgba(255,255,255,0.04)", borderRadius: 2, position: "relative" }}>
          <div style={{ height: "100%", width: `${((item.currentPrice - item.fiftyTwoLow) / (item.fiftyTwoHigh - item.fiftyTwoLow)) * 100}%`, background: `linear-gradient(90deg, ${col}44, ${col}aa)`, borderRadius: 2 }} />
          <div style={{ position: "absolute", left: `${((item.currentPrice - item.fiftyTwoLow) / (item.fiftyTwoHigh - item.fiftyTwoLow)) * 100}%`, top: -4, width: 12, height: 12, borderRadius: "50%", background: col, border: "2px solid #0b0d11", transform: "translateX(-50%)" }} />
        </div>
      </div>
      <div style={{ padding: "2px 18px 14px", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 540 }}>
          <thead>
            <tr style={{ color: "rgba(255,255,255,0.25)", fontSize: 9, textTransform: "uppercase", letterSpacing: 1.5 }}>
              <th style={{ textAlign: "left", padding: "6px 0", fontWeight: 500 }}>Tranche</th>
              <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 500 }}>Entry Price</th>
              <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 500 }}>vs Current</th>
              <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 500 }}>Alloc RM</th>
              {u && <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 500 }}>USD</th>}
              <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 500 }}>Qty</th>
            </tr>
          </thead>
          <tbody>
            {item.tranches.map((t, i) => {
              const ep = item.currentPrice * (1 + t.priceAdj);
              const aR = item.allocationRM * t.allocPct;
              const q = Math.floor((u ? aR / USDMYR : aR) / ep);
              const d = t.priceAdj * 100;
              return (
                <tr key={i} style={{ borderTop: "1px solid rgba(255,255,255,0.035)" }}>
                  <td style={{ padding: "8px 0", color: "rgba(255,255,255,0.6)" }}>
                    <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: i === 0 ? col : `${col}${i === 1 ? "88" : "44"}`, marginRight: 6 }} />{t.label}
                  </td>
                  <td style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: "#fff" }}>{u ? "$" : "RM"}{ep.toFixed(2)}</td>
                  <td style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: d === 0 ? "rgba(255,255,255,0.3)" : "#4ade80" }}>{d === 0 ? "MKT" : `${d.toFixed(0)}%`}</td>
                  <td style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", color: "rgba(255,255,255,0.45)" }}>{aR.toLocaleString("en", { maximumFractionDigits: 0 })}</td>
                  {u && <td style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", color: "rgba(255,255,255,0.45)" }}>${(aR / USDMYR).toFixed(0)}</td>}
                  <td style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: col, fontSize: 14 }}>{q}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("us");
  const tabs = [
    { id: "us", label: "US Stocks", color: "#60a5fa", data: usStocks },
    { id: "etf", label: "ETFs", color: "#a78bfa", data: etfs },
    { id: "my", label: "MY Stocks", color: "#34d399", data: myStocks },
  ];
  const a = tabs.find(t => t.id === tab);
  const wp = whyPicks[tab];

  return (
    <div style={{ minHeight: "100vh", background: "#0b0d11", color: "#fff", fontFamily: "'DM Sans', sans-serif", padding: "24px 12px" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: "rgba(255,255,255,0.18)", textTransform: "uppercase", letterSpacing: 3 }}>Dip-Buy Intelligence Dashboard</span>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: "4px 0 0", letterSpacing: -0.5 }}>RM 30K Deployment Plan</h1>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", margin: "4px 0 0" }}>
          9 positions across 3 tranches each. <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10 }}>USD/MYR {USDMYR} | 5 Apr 2026</span>
        </p>

        {/* ======= 200 DMA TRIGGER SIGNALS ======= */}
        <Sec title="200 DMA Dip Trigger Signals" sub="Technical Monitor" />

        <div style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.05), rgba(239,68,68,0.01))", border: "1px solid rgba(239,68,68,0.18)", borderRadius: 14, padding: "16px 18px", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: 15, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>S&P 500</span>
            <B text="BELOW 200 DMA" color="#ef4444" />
            <B text={`SINCE MAR 19`} color="#f59e0b" />
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.6, marginBottom: 12 }}>
            Index broke below 200 DMA on Mar 19 for the first time in over a year. Quant funds triggered automated sell programs. Only 27.6% of constituents above 50 DMA — extremely weak breadth. Pattern mirrors early 2025 setup before the 44% rally.
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6, marginBottom: 14 }}>
            {[
              { l: "Current", v: "6,575" }, { l: "200 DMA", v: "6,641" }, { l: "50 DMA", v: "6,789" },
              { l: "RSI", v: "45.7" }, { l: "Fib Target", v: "6,170" }, { l: "ATH", v: "7,000" },
            ].map(m => (
              <div key={m.l} style={{ background: "rgba(0,0,0,0.3)", borderRadius: 7, padding: "8px 6px", textAlign: "center" }}>
                <div style={{ fontSize: 8, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 2 }}>{m.l}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700 }}>{m.v}</div>
              </div>
            ))}
          </div>

          {/* 2025 Pattern */}
          <div style={{ background: "rgba(0,0,0,0.25)", borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "#fbbf24", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.5 }}>
              2025 PATTERN: "Reject at 200 DMA → Deeper Dip → Massive Rally"
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.55, marginBottom: 10 }}>
              {triggerSignals.pattern2025.description}
            </div>
            <div style={{ display: "flex", gap: 3, alignItems: "flex-end" }}>
              {triggerSignals.pattern2025.stages.map((s, i) => (
                <div key={i} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontSize: 8, color: "rgba(255,255,255,0.25)", marginBottom: 3, fontFamily: "'JetBrains Mono', monospace" }}>{s.date}</div>
                  <div style={{
                    height: s.h, background: `linear-gradient(180deg, ${s.color}55, ${s.color}18)`,
                    borderRadius: "5px 5px 0 0", display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 3,
                  }}>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 700, color: s.color }}>{s.value}</span>
                  </div>
                  <div style={{ fontSize: 8, color: s.color, marginTop: 3, fontWeight: 600 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10, padding: "8px 10px", background: "rgba(74,222,128,0.05)", border: "1px solid rgba(74,222,128,0.12)", borderRadius: 7, fontSize: 11, color: "#4ade80", lineHeight: 1.5 }}>
              <strong>2026 NOW:</strong> At Stage 3 — below 200 DMA after first bounce. If history rhymes, one more leg down to 6,170-6,310 before the recovery. That zone is your Tranche 2/3 trigger.
            </div>
          </div>
        </div>

        {/* Stock DMA Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 4 }}>
          {triggerSignals.stocks.map(s => {
            const b = s.status === "BELOW";
            return (
              <div key={s.ticker} style={{
                background: b ? "rgba(239,68,68,0.03)" : "rgba(74,222,128,0.03)",
                border: `1px solid ${b ? "rgba(239,68,68,0.12)" : "rgba(74,222,128,0.12)"}`,
                borderRadius: 9, padding: "10px 12px",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 13 }}>{s.ticker}</span>
                  <B text={b ? "BELOW" : "ABOVE"} color={b ? "#ef4444" : "#4ade80"} />
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "rgba(255,255,255,0.45)", lineHeight: 1.7 }}>
                  Price: <span style={{ color: "#fff" }}>${s.price}</span> | 200D: <span style={{ color: b ? "#f87171" : "#4ade80" }}>${s.dma200}</span> | RSI: <span style={{ color: s.rsi < 40 ? "#f87171" : s.rsi > 55 ? "#4ade80" : "#fbbf24" }}>{s.rsi}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* ======= THREAT FEED ======= */}
        <Sec title="Geopolitical Threat & Signal Feed" sub="Risk Monitor" />

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {threatFeed.map((t, i) => (
            <div key={i} style={{
              background: `linear-gradient(135deg, ${sev[t.severity]}05, transparent)`,
              border: `1px solid ${sev[t.severity]}18`, borderRadius: 11, padding: "12px 16px",
              borderLeft: `3px solid ${sev[t.severity]}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5, flexWrap: "wrap" }}>
                <B text={t.severity} color={sev[t.severity]} />
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", fontFamily: "'JetBrains Mono', monospace" }}>{t.date}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>{t.title}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.5, marginBottom: 5 }}>{t.detail}</div>
              <div style={{ fontSize: 10, color: sev[t.severity], fontFamily: "'JetBrains Mono', monospace", fontWeight: 500 }}>→ {t.impact}</div>
            </div>
          ))}
        </div>

        {/* ======= WHY THESE 3 + TRANCHE PLAN ======= */}
        <Sec title="Selection Basis & Tranche Plan" sub="Deployment" />

        {/* Tab Bar */}
        <div style={{ display: "flex", gap: 5, marginBottom: 18 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: "10px 8px", background: tab === t.id ? `${t.color}12` : "rgba(255,255,255,0.02)",
              border: `1px solid ${tab === t.id ? `${t.color}40` : "rgba(255,255,255,0.05)"}`,
              borderRadius: 9, cursor: "pointer", color: tab === t.id ? "#fff" : "rgba(255,255,255,0.35)",
              fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, transition: "all 0.15s",
            }}>
              <div style={{ fontSize: 9, color: tab === t.id ? t.color : "rgba(255,255,255,0.2)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 2 }}>{t.label}</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 700 }}>RM 10K</div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.18)", fontFamily: "'JetBrains Mono', monospace", marginTop: 1 }}>{t.data.map(d => d.ticker).join(" · ")}</div>
            </button>
          ))}
        </div>

        {/* Why Cards */}
        <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: 2, fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>Why These 3</div>
        {wp.map(pick => (
          <div key={pick.ticker} style={{
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 12, padding: "14px 16px", marginBottom: 10,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div style={{
                width: 24, height: 24, borderRadius: 6, background: `${a.color}20`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: a.color,
              }}>#{pick.rank}</div>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 16, fontWeight: 700, color: a.color, letterSpacing: 1 }}>{pick.ticker}</span>
            </div>
            {pick.reasons.map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "flex-start" }}>
                <div style={{
                  width: 16, height: 16, borderRadius: "50%", background: `${a.color}12`,
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1,
                  fontFamily: "'JetBrains Mono', monospace", fontSize: 8, color: a.color, fontWeight: 700,
                }}>{i + 1}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>{r}</div>
              </div>
            ))}
          </div>
        ))}

        {/* Trigger Alert */}
        <div style={{
          background: `linear-gradient(135deg, ${a.color}06, ${a.color}02)`, border: `1px solid ${a.color}22`,
          borderRadius: 11, padding: "12px 16px", margin: "16px 0 14px", display: "flex", alignItems: "flex-start", gap: 8,
        }}>
          <span style={{ fontSize: 15, flexShrink: 0 }}>⚡</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: a.color, marginBottom: 2 }}>Trigger Alert — {a.label}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", lineHeight: 1.55 }}>
              {tab === "us" && "NVDA/AVGO below 200 DMA with death cross forming. Iran IRGC threat repricing AI infra. CRWD above 200 DMA = relative strength. Deploy T1 now. Set limit orders for T2/T3. If S&P hits 6,170 Fibonacci target, deploy all remaining."}
              {tab === "etf" && "VOO/QQQ below 200 DMA. SCHD only outperformer (above 200 DMA, +12% YTD). Deploy SCHD T1 immediately. Hold VOO/QQQ for deeper tech correction. If Nasdaq drops another 10%, go all-in remaining tranches."}
              {tab === "my" && "KLCI near 8-year high. Banks strong but extended. Deploy T1 on all three. Set T2/T3 limit orders 8-15% below. Any Iran-driven global selloff drags MY market — that's your buying window."}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 7, marginBottom: 16 }}>
          {a.data.map((item, i) => {
            const u = item.currency === "USD";
            const fh = ((item.currentPrice - item.fiftyTwoHigh) / item.fiftyTwoHigh * 100);
            return (
              <div key={item.ticker} style={{
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: 10, padding: "10px 12px", position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", top: 0, right: 0, background: `${a.color}15`, color: a.color, fontFamily: "'JetBrains Mono', monospace", fontSize: 8, fontWeight: 700, padding: "2px 7px", borderBottomLeftRadius: 7 }}>#{i + 1}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 700, color: a.color }}>{item.ticker}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 17, fontWeight: 700, marginTop: 6 }}>{u ? "$" : "RM"}{item.currentPrice.toFixed(2)}</div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#f87171", marginTop: 2 }}>{fh.toFixed(1)}% from 52W high</div>
              </div>
            );
          })}
        </div>

        {/* Tranche Tables */}
        {a.data.map(item => <TC key={item.ticker} item={item} col={a.color} />)}

        {/* Footer */}
        <div style={{ marginTop: 28, padding: "12px 16px", background: "rgba(255,255,255,0.015)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 9, fontSize: 10, color: "rgba(255,255,255,0.18)", lineHeight: 1.6 }}>
          <strong style={{ color: "rgba(255,255,255,0.3)" }}>Disclaimer:</strong> Not financial advice. Prices indicative as of 5 Apr 2026. 200 DMA levels approximate and shift daily. Quantities rounded down to whole shares. USD/MYR {USDMYR}. Past performance and technical patterns do not guarantee future results. Geopolitical events are inherently unpredictable. Always verify live prices before execution.
        </div>
      </div>
    </div>
  );
}
