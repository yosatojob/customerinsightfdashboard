import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, CartesianGrid, Line, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ComposedChart
} from "recharts";

// --- AI Pipeline Output Format ---
// Each ticket stores data in the format produced by the AI pipeline:
//   sentiment_analysis: { score, emotion, issue_category, urgency_flag, summary }
//   demographic_extraction: { family_status, health_conditions, occupation, location, age_bracket }
//   confidence_score: number
const RAW_TICKETS = [
  { id: "T-001", subject: "Ingestion failure - Capture extension", date: "2026-02-10", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "software", urgency_flag: false, summary: "Daylight Capture extension ingestion failure." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "unknown", location: null, age_bracket: null }, confidence_score: 0.88 },
  { id: "T-002", subject: "Order status inquiry", date: "2026-02-10", sentiment_analysis: { score: 3, emotion: "neutral", issue_category: "shipping", urgency_flag: false, summary: "Customer checking order delivery status." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.92 },
  { id: "T-003", subject: "Return request - software incompatibility", date: "2026-02-09", sentiment_analysis: { score: 3, emotion: "disappointed", issue_category: "company", urgency_flag: true, summary: "Loves device but returning due to software incompatibility." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.85 },
  { id: "T-004", subject: "Reader app feature requests", date: "2026-02-08", sentiment_analysis: { score: 4, emotion: "happy", issue_category: "software", urgency_flag: false, summary: "LOVES reader app. Wants delete, rename, folders." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "reader", location: null, age_bracket: null }, confidence_score: 0.91 },
  { id: "T-005", subject: "Google 2FA login loop", date: "2026-02-08", sentiment_analysis: { score: 1, emotion: "angry", issue_category: "software", urgency_flag: true, summary: "DC-1 stuck in 2FA passkey loop. Device unusable." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.95 },
  { id: "T-006", subject: "Kids version capabilities", date: "2026-02-07", sentiment_analysis: { score: 5, emotion: "delighted", issue_category: "accessories", urgency_flag: false, summary: "Son loves DC-1. Younger brother wants one too." }, demographic_extraction: { family_status: "2 sons (12yo)", health_conditions: null, occupation: "parent", location: null, age_bracket: null }, confidence_score: 0.90 },
  { id: "T-007", subject: "ESA purchase - Arizona", date: "2026-01-15", sentiment_analysis: { score: 4, emotion: "happy", issue_category: "company", urgency_flag: false, summary: "Purchasing via Arizona ESA/ClassWallet." }, demographic_extraction: { family_status: "2 students", health_conditions: null, occupation: "educator", location: "Arizona", age_bracket: null }, confidence_score: 0.87 },
  { id: "T-008", subject: "Shipment stuck in PA", date: "2026-01-26", sentiment_analysis: { score: 1, emotion: "angry", issue_category: "shipping", urgency_flag: true, summary: "Package stuck in Pennsylvania snowstorm." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.93 },
  { id: "T-009", subject: "Frozen screen - warranty", date: "2026-02-05", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "hardware", urgency_flag: true, summary: "Screen frozen. Asking about warranty." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.89 },
  { id: "T-010", subject: "Future product line inquiry", date: "2026-02-01", sentiment_analysis: { score: 5, emotion: "delighted", issue_category: "company", urgency_flag: false, summary: "Asking about phones, laptops, desktops." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.86 },
  { id: "T-011", subject: "Affiliate program - 15k YT", date: "2026-01-15", sentiment_analysis: { score: 4, emotion: "happy", issue_category: "company", urgency_flag: false, summary: "Health-conscious tech YouTuber wants affiliate deal." }, demographic_extraction: { family_status: null, health_conditions: "blue light", occupation: "YouTuber", location: null, age_bracket: null }, confidence_score: 0.88 },
  { id: "T-012", subject: "Cover & accessories", date: "2026-02-03", sentiment_analysis: { score: 3, emotion: "neutral", issue_category: "accessories", urgency_flag: false, summary: "Looking for cover and accessories." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.94 },
  { id: "T-013", subject: "Job inquiry - education", date: "2025-12-18", sentiment_analysis: { score: 5, emotion: "delighted", issue_category: "company", urgency_flag: false, summary: "Homeschool parent loves Daylight mission." }, demographic_extraction: { family_status: "homeschool family", health_conditions: null, occupation: "educator", location: "remote", age_bracket: null }, confidence_score: 0.82 },
  { id: "T-014", subject: "Battery drain after update", date: "2026-02-11", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "software", urgency_flag: false, summary: "Battery draining fast after Sol:OS update." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "writer", location: null, age_bracket: null }, confidence_score: 0.90 },
  { id: "T-015", subject: "Stylus edge tracking", date: "2026-02-11", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "hardware", urgency_flag: false, summary: "Stylus losing tracking near edges." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "designer", location: null, age_bracket: null }, confidence_score: 0.91 },
  { id: "T-016", subject: "Love DC-1 outdoors!", date: "2026-02-06", sentiment_analysis: { score: 5, emotion: "delighted", issue_category: "hardware", urgency_flag: false, summary: "Developer with migraines loves outdoor use." }, demographic_extraction: { family_status: null, health_conditions: "migraines", occupation: "developer", location: null, age_bracket: null }, confidence_score: 0.93 },
  { id: "T-017", subject: "Canada customs delay", date: "2026-02-04", sentiment_analysis: { score: 1, emotion: "angry", issue_category: "shipping", urgency_flag: true, summary: "Order stuck in customs 2 weeks." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: "Canada", age_bracket: null }, confidence_score: 0.91 },
  { id: "T-018", subject: "Kindle app rendering", date: "2026-02-03", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "software", urgency_flag: false, summary: "Kindle app text blurry on LivePaper." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "student", location: null, age_bracket: null }, confidence_score: 0.87 },
  { id: "T-019", subject: "Bezel too thick", date: "2026-01-30", sentiment_analysis: { score: 2, emotion: "disappointed", issue_category: "hardware", urgency_flag: false, summary: "Device bulky. Hard to hold one-handed." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.89 },
  { id: "T-020", subject: "Amazing for kids screen time", date: "2026-01-28", sentiment_analysis: { score: 5, emotion: "delighted", issue_category: "company", urgency_flag: false, summary: "Teacher finds DC-1 transformative for family." }, demographic_extraction: { family_status: "3 kids (8,11,14)", health_conditions: "SAD", occupation: "teacher", location: null, age_bracket: null }, confidence_score: 0.92 },
  { id: "T-021", subject: "Google Docs lag", date: "2026-01-25", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "software", urgency_flag: false, summary: "Docs sluggish on 20+ page docs." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "writer", location: null, age_bracket: null }, confidence_score: 0.88 },
  { id: "T-022", subject: "Best for college student", date: "2026-01-22", sentiment_analysis: { score: 5, emotion: "delighted", issue_category: "company", urgency_flag: false, summary: "College student GPA improved, less distraction." }, demographic_extraction: { family_status: "college child", health_conditions: null, occupation: "parent", location: null, age_bracket: null }, confidence_score: 0.90 },
  { id: "T-023", subject: "Ethernet adapter issue", date: "2026-01-20", sentiment_analysis: { score: 2, emotion: "frustrated", issue_category: "accessories", urgency_flag: false, summary: "USB-C Ethernet not detected." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.93 },
  { id: "T-024", subject: "Refund 3 weeks waiting", date: "2026-01-18", sentiment_analysis: { score: 1, emotion: "angry", issue_category: "shipping", urgency_flag: true, summary: "Refund not processed after 3 weeks." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: null, location: null, age_bracket: null }, confidence_score: 0.96 },
  { id: "T-025", subject: "Obsidian sync perfect", date: "2026-01-15", sentiment_analysis: { score: 5, emotion: "happy", issue_category: "software", urgency_flag: false, summary: "Obsidian syncs flawlessly for research." }, demographic_extraction: { family_status: null, health_conditions: null, occupation: "researcher", location: null, age_bracket: null }, confidence_score: 0.91 },
];

// --- Normalizer: converts AI pipeline output → flat internal format ---
function deriveUrgency(score, urgencyFlag) {
  if (urgencyFlag && score <= 1) return "critical";
  if (urgencyFlag) return "high";
  if (score <= 2) return "medium";
  return "low";
}

const TICKETS = RAW_TICKETS.map(t => ({
  id: t.id,
  subject: t.subject,
  date: t.date,
  sentiment: t.sentiment_analysis.score,
  emotion: t.sentiment_analysis.emotion,
  category: t.sentiment_analysis.issue_category,
  urgency: deriveUrgency(t.sentiment_analysis.score, t.sentiment_analysis.urgency_flag),
  summary: t.sentiment_analysis.summary,
  confidence: t.confidence_score,
  demo: {
    occ: t.demographic_extraction.occupation,
    fam: t.demographic_extraction.family_status,
    health: t.demographic_extraction.health_conditions,
    loc: t.demographic_extraction.location,
    age: t.demographic_extraction.age_bracket,
  },
}));

const SC = { 1: "#c2452d", 2: "#d4783c", 3: "#a09070", 4: "#7a9a5a", 5: "#4a8a3a" };
const SL = { 1: "Very Negative", 2: "Negative", 3: "Neutral", 4: "Positive", 5: "Very Positive" };
const UC = { critical: "#c2452d", high: "#d4783c", medium: "#c4a44a", low: "#7a9a5a" };
const CI = { hardware: "HW", software: "SW", shipping: "SH", accessories: "AC", company: "CO" };

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div style={{ background: "#2a2218", border: "1px solid #5a4a30", borderRadius: 6, padding: "8px 12px", color: "#e8d5b0", fontSize: 12 }}>
    <p style={{ margin: 0, fontWeight: 600 }}>{label}</p>
    {payload.map((p, i) => <p key={i} style={{ margin: "2px 0 0", color: p.color || "#e8d5b0" }}>{p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</p>)}
  </div>;
};

const INITS = [
  {
    id: "i1", p: "P0", title: "返金プロセス自動化", en: "Automate Refund Pipeline",
    desc: "返金処理を3週間から3日に短縮。自動ステータス通知を導入。",
    root: "手動処理のボトルネック。フォローアップの見落とし。通知不足。",
    tickets: ["T-024"],
    m: { csat: 18, tktRed: 12, save: 15000, timeBefore: 21, timeAfter: 3, unit: "日", effort: 4, conf: 92 },
    proj: [{ q: "現状", csat: 2.8, tickets: 42 }, { q: "Q2", csat: 3.4, tickets: 35 }, { q: "Q3", csat: 4.0, tickets: 28 }, { q: "Q4", csat: 4.3, tickets: 22 }]
  },
  {
    id: "i2", p: "P0", title: "配送トラッキング改善", en: "Shipping Transparency",
    desc: "リアルタイム追跡+遅延時の自動通知。国際配送の見積もり精度向上。",
    root: "配送状況の可視性不足。遅延時の事前通知なし。国際配送のギャップ。",
    tickets: ["T-002", "T-008", "T-017"],
    m: { csat: 22, tktRed: 28, save: 24000, timeBefore: 5, timeAfter: 1, unit: "日", effort: 6, conf: 88 },
    proj: [{ q: "現状", csat: 2.5, tickets: 88 }, { q: "Q2", csat: 3.2, tickets: 68 }, { q: "Q3", csat: 3.8, tickets: 52 }, { q: "Q4", csat: 4.2, tickets: 40 }]
  },
  {
    id: "i3", p: "P1", title: "Sol:OS 安定性向上", en: "Sol:OS Stability",
    desc: "2FAループ、バッテリードレイン、アプリ互換性を優先修正。",
    root: "2FA passkey非対応。リグレッションテスト不足。Helio G99最適化不足。",
    tickets: ["T-001", "T-005", "T-014", "T-018", "T-021"],
    m: { csat: 25, tktRed: 32, save: 28000, timeBefore: 7, timeAfter: 2, unit: "日", effort: 10, conf: 78 },
    proj: [{ q: "現状", csat: 2.2, tickets: 64 }, { q: "Q2", csat: 2.6, tickets: 58 }, { q: "Q3", csat: 3.4, tickets: 40 }, { q: "Q4", csat: 4.0, tickets: 30 }]
  },
  {
    id: "i4", p: "P1", title: "ファミリー・教育セグメント強化", en: "Family & Education Growth",
    desc: "ESA対応専用ページ。Kids版の機能差明確化。教育機関向けバンドル。",
    root: "ESA購入フローが複雑。Kids版が不明瞭。教育市場リーチ不足。",
    tickets: ["T-006", "T-007", "T-013", "T-020", "T-022"],
    m: { csat: 15, tktRed: 8, save: 0, rev: 120000, timeBefore: 0, timeAfter: 0, unit: "", effort: 8, conf: 72 },
    proj: [{ q: "現状", csat: 3.0, tickets: 20 }, { q: "Q2", csat: 3.5, tickets: 16 }, { q: "Q3", csat: 4.0, tickets: 12 }, { q: "Q4", csat: 4.5, tickets: 8 }]
  },
  {
    id: "i5", p: "P2", title: "アクセサリーエコシステム拡充", en: "Accessories Expansion",
    desc: "互換性テスト済みリスト拡充。カバー自社ライン。Ethernet修正。",
    root: "公式アクセサリー不足。互換性情報不足。サードパーティ連携テスト不足。",
    tickets: ["T-012", "T-023"],
    m: { csat: 8, tktRed: 10, save: 6000, rev: 45000, timeBefore: 0, timeAfter: 0, unit: "", effort: 6, conf: 85 },
    proj: [{ q: "現状", csat: 3.0, tickets: 18 }, { q: "Q2", csat: 3.5, tickets: 14 }, { q: "Q3", csat: 4.0, tickets: 10 }, { q: "Q4", csat: 4.3, tickets: 6 }]
  },
];

const pc = p => p === "P0" ? "#c2452d" : p === "P1" ? "#d4a04a" : "#5a8aaa";

export default function App() {
  const [tab, setTab] = useState("overview");
  const [selCat, setSelCat] = useState(null);
  const [selTkt, setSelTkt] = useState(null);
  const [selInit, setSelInit] = useState(null);
  const [impView, setImpView] = useState("roi");

  const filtered = useMemo(() => selCat ? TICKETS.filter(t => t.category === selCat) : TICKETS, [selCat]);
  const avgS = (filtered.reduce((a, t) => a + t.sentiment, 0) / filtered.length).toFixed(1);
  const urgent = filtered.filter(t => t.urgency === "critical" || t.urgency === "high").length;
  const happy = filtered.filter(t => t.sentiment >= 4).length;
  const unhappy = filtered.filter(t => t.sentiment <= 2).length;

  const sDist = useMemo(() => {
    const c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; filtered.forEach(t => c[t.sentiment]++);
    return Object.entries(c).map(([k, v]) => ({ name: SL[k], value: v, s: +k }));
  }, [filtered]);

  const cDist = useMemo(() => {
    const c = {}; filtered.forEach(t => { c[t.category] = (c[t.category] || 0) + 1 });
    return Object.entries(c).map(([k, v]) => ({ name: k, count: v })).sort((a, b) => b.count - a.count);
  }, [filtered]);

  const trend = [{ m: "Sep", p: 12, n: 8 }, { m: "Oct", p: 15, n: 10 }, { m: "Nov", p: 18, n: 6 }, { m: "Dec", p: 22, n: 9 }, { m: "Jan", p: 20, n: 14 }, { m: "Feb", p: 16, n: 7 }];

  const uGroups = useMemo(() => {
    const g = { critical: [], high: [], medium: [], low: [] };
    TICKETS.forEach(t => g[t.urgency].push(t)); return g;
  }, []);

  const loves = [{ t: "Eye-Friendly Display", n: 18 }, { t: "Outdoor Readability", n: 14 }, { t: "Kids & Family Focus", n: 11 }];
  const pains = [{ t: "Shipping Delays", n: 22, s: 4.2 }, { t: "Software Bugs", n: 16, s: 3.8 }, { t: "Thick Bezels", n: 12, s: 3.1 }, { t: "Accessories", n: 9, s: 2.8 }, { t: "Refund Processing", n: 7, s: 4.5 }];

  // Demographics computed data
  const demoData = useMemo(() => {
    const occs = {};
    const healths = {};
    const locs = {};
    let famCount = 0;
    let eduCount = 0;
    let healthCount = 0;
    TICKETS.forEach(t => {
      if (t.demo?.occ && t.demo.occ !== "unknown") occs[t.demo.occ] = (occs[t.demo.occ] || 0) + 1;
      if (t.demo?.health) { healths[t.demo.health] = (healths[t.demo.health] || 0) + 1; healthCount++; }
      if (t.demo?.loc) locs[t.demo.loc] = (locs[t.demo.loc] || 0) + 1;
      if (t.demo?.fam) famCount++;
      if (t.demo?.occ === "educator" || t.demo?.occ === "teacher" || t.demo?.occ === "student") eduCount++;
    });
    const occArr = Object.entries(occs).map(([k, v]) => ({ name: k, count: v })).sort((a, b) => b.count - a.count);
    const healthArr = Object.entries(healths).map(([k, v]) => ({ name: k, count: v })).sort((a, b) => b.count - a.count);
    const locArr = Object.entries(locs).map(([k, v]) => ({ name: k, count: v })).sort((a, b) => b.count - a.count);
    const withDemo = TICKETS.filter(t => t.demo && (t.demo.occ && t.demo.occ !== "unknown" || t.demo.fam || t.demo.health || t.demo.loc)).length;
    return { occArr, healthArr, locArr, famCount, eduCount, healthCount, withDemo };
  }, []);

  // Emotion × Category heatmap data
  const heatmapData = useMemo(() => {
    const emotions = ["delighted", "happy", "neutral", "disappointed", "frustrated", "angry"];
    const categories = ["software", "hardware", "shipping", "company", "accessories"];
    const grid = {};
    emotions.forEach(e => { grid[e] = {}; categories.forEach(c => { grid[e][c] = 0; }); });
    TICKETS.forEach(t => { if (grid[t.emotion] && grid[t.emotion][t.category] !== undefined) grid[t.emotion][t.category]++; });
    const maxVal = Math.max(...emotions.flatMap(e => categories.map(c => grid[e][c])), 1);
    return { emotions, categories, grid, maxVal };
  }, []);

  const emotionColors = { delighted: "#4a8a3a", happy: "#7a9a5a", neutral: "#a09070", disappointed: "#d4783c", frustrated: "#c2452d", angry: "#8a2020" };
  const emotionLabels = { delighted: "😊 Delighted", happy: "🙂 Happy", neutral: "😐 Neutral", disappointed: "😞 Disappointed", frustrated: "😤 Frustrated", angry: "😡 Angry" };

  const tabs = [{ k: "overview", l: "Overview" }, { k: "triage", l: "Triage" }, { k: "strategic", l: "Strategic" }, { k: "insights", l: "Insights" }];

  const cs = { bg: "#221c14", bd: "1px solid #3a2e1e", br: 8, p: 20 };

  return (
    <div style={{ minHeight: "100vh", background: "#1a1610", color: "#e8d5b0", fontFamily: "Georgia,serif" }}>
      {/* Header */}
      <header style={{ padding: "16px 28px", borderBottom: "1px solid #3a2e1e", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#221c14" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#d4a04a,#c2852d)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#1a1610" }}>D</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#f0ddb8" }}>Customer Insights</h1>
            <p style={{ margin: 0, fontSize: 10, color: "#8a7a5a", letterSpacing: "0.08em" }}>DAYLIGHT COMPUTER</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11, color: "#8a7a5a" }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#7a9a5a", display: "inline-block" }} />
          Live | {TICKETS.length} tickets
        </div>
      </header>

      {/* Tabs */}
      <nav style={{ display: "flex", gap: 2, padding: "0 28px", borderBottom: "1px solid #3a2e1e", background: "#1e1a12" }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => { setTab(t.k); setSelTkt(null); setSelInit(null) }} style={{
            padding: "11px 18px", border: "none", cursor: "pointer",
            background: tab === t.k ? "#2a2218" : "transparent",
            color: tab === t.k ? "#d4a04a" : "#8a7a5a",
            fontSize: 13, fontFamily: "inherit",
            borderBottom: tab === t.k ? "2px solid #d4a04a" : "2px solid transparent"
          }}>{t.l}</button>
        ))}
      </nav>

      <main style={{ padding: "22px 28px", maxWidth: 1200, margin: "0 auto" }}>

        {/* OVERVIEW */}
        {tab === "overview" && <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 24 }}>
            {[{ l: "Total", v: filtered.length, c: "#d4a04a" }, { l: "Avg Sentiment", v: avgS, c: avgS >= 3 ? "#7a9a5a" : "#d4783c" }, { l: "Urgent", v: urgent, c: "#c2452d" }, { l: "Happy", v: happy, c: "#7a9a5a" }, { l: "Unhappy", v: unhappy, c: "#d4783c" }].map((k, i) => (
              <div key={i} style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: "16px 18px", borderLeft: `3px solid ${k.c}` }}>
                <p style={{ margin: 0, fontSize: 10, color: "#8a7a5a", textTransform: "uppercase", letterSpacing: "0.06em" }}>{k.l}</p>
                <p style={{ margin: "4px 0", fontSize: 28, fontWeight: 700, color: k.c, lineHeight: 1 }}>{k.v}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 24 }}>
            <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#c4a060", fontWeight: 500 }}>Sentiment Distribution</p>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={sDist}><XAxis dataKey="name" tick={{ fill: "#8a7a5a", fontSize: 9 }} axisLine={{ stroke: "#3a2e1e" }} tickLine={false} /><YAxis tick={{ fill: "#8a7a5a", fontSize: 9 }} axisLine={false} tickLine={false} /><Tooltip content={<Tip />} /><Bar dataKey="value" radius={[4, 4, 0, 0]}>{sDist.map((e, i) => <Cell key={i} fill={SC[e.s]} />)}</Bar></BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#c4a060", fontWeight: 500 }}>By Category</p>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart><Pie data={cDist} cx="50%" cy="50%" innerRadius={40} outerRadius={72} dataKey="count" stroke="#1a1610" strokeWidth={2}>{cDist.map((_, i) => <Cell key={i} fill={["#d4a04a", "#c2852d", "#7a9a5a", "#5a8aaa", "#a06a8a"][i % 5]} />)}</Pie><Tooltip content={<Tip />} /></PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1 }}>
                  {cDist.map((c, i) => (
                    <button key={i} onClick={() => setSelCat(selCat === c.name ? null : c.name)} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, cursor: "pointer", background: selCat === c.name ? "#3a2e1e" : "transparent", border: "none", borderRadius: 4, padding: "3px 6px", width: "100%", color: "#e8d5b0", fontFamily: "inherit", fontSize: 12, textAlign: "left" }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: ["#d4a04a", "#c2852d", "#7a9a5a", "#5a8aaa", "#a06a8a"][i % 5] }} /> {c.name} <span style={{ marginLeft: "auto", color: "#8a7a5a" }}>{c.count}</span>
                    </button>
                  ))}
                  {selCat && <button onClick={() => setSelCat(null)} style={{ fontSize: 10, color: "#d4a04a", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", textDecoration: "underline", padding: "2px 6px" }}>Clear</button>}
                </div>
              </div>
            </div>
          </div>

          <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
            <p style={{ margin: "0 0 12px", fontSize: 13, color: "#c4a060", fontWeight: 500 }}>6-Month Trend</p>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7a9a5a" stopOpacity={0.3} /><stop offset="100%" stopColor="#7a9a5a" stopOpacity={0} /></linearGradient>
                  <linearGradient id="gN" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c2452d" stopOpacity={0.3} /><stop offset="100%" stopColor="#c2452d" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2218" /><XAxis dataKey="m" tick={{ fill: "#8a7a5a", fontSize: 10 }} axisLine={{ stroke: "#3a2e1e" }} tickLine={false} /><YAxis tick={{ fill: "#8a7a5a", fontSize: 10 }} axisLine={false} tickLine={false} /><Tooltip content={<Tip />} />
                <Area type="monotone" dataKey="p" stroke="#7a9a5a" fill="url(#gP)" strokeWidth={2} name="Positive" />
                <Area type="monotone" dataKey="n" stroke="#c2452d" fill="url(#gN)" strokeWidth={2} name="Negative" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>}

        {/* TRIAGE */}
        {tab === "triage" && (
          <div style={{ display: "grid", gridTemplateColumns: selTkt ? "1fr 1fr" : "1fr", gap: 18 }}>
            <div>
              <h2 style={{ margin: "0 0 14px", fontSize: 16, color: "#f0ddb8" }}>Daily Queue - Feb 13</h2>
              {["critical", "high", "medium", "low"].map(lv => {
                const items = uGroups[lv]; if (!items.length) return null;
                return <div key={lv} style={{ marginBottom: 16 }}>
                  <div style={{ padding: "5px 10px", marginBottom: 6, borderLeft: `3px solid ${UC[lv]}`, background: `${UC[lv]}15`, borderRadius: "0 4px 4px 0" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: UC[lv], textTransform: "uppercase", letterSpacing: "0.06em" }}>{lv} ({items.length})</span>
                  </div>
                  {items.map(t => (
                    <button key={t.id} onClick={() => setSelTkt(t)} style={{ display: "block", width: "100%", textAlign: "left", cursor: "pointer", background: selTkt?.id === t.id ? "#2a2218" : "#221c14", border: selTkt?.id === t.id ? "1px solid #d4a04a" : "1px solid #3a2e1e", borderRadius: 6, padding: "10px 14px", marginBottom: 5, color: "#e8d5b0", fontFamily: "inherit" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                        <span style={{ fontSize: 10, color: "#6a5a3a", fontFamily: "monospace" }}>{t.id}</span>
                        <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 3, background: "#2a2218", color: "#8a7a5a" }}>{CI[t.category]}</span>
                        <span style={{ marginLeft: "auto", fontSize: 10, padding: "1px 7px", borderRadius: 8, background: `${SC[t.sentiment]}30`, color: SC[t.sentiment], fontWeight: 600 }}>{SL[t.sentiment]}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: 12, fontWeight: 500, color: "#d4c4a0" }}>{t.subject}</p>
                    </button>
                  ))}
                </div>;
              })}
            </div>
            {selTkt && (
              <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: 20, position: "sticky", top: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 15, color: "#f0ddb8", maxWidth: "85%" }}>{selTkt.subject}</h3>
                  <button onClick={() => setSelTkt(null)} style={{ background: "none", border: "none", color: "#8a7a5a", cursor: "pointer", fontSize: 16 }}>X</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                  {[{ l: "Sentiment", v: `${SL[selTkt.sentiment]} (${selTkt.sentiment}/5)`, c: SC[selTkt.sentiment] }, { l: "Emotion", v: selTkt.emotion, c: "#e8d5b0" }, { l: "Category", v: selTkt.category, c: "#e8d5b0" }, { l: "Urgency", v: selTkt.urgency.toUpperCase(), c: UC[selTkt.urgency] }].map((f, i) => (
                    <div key={i} style={{ background: "#1a1610", borderRadius: 5, padding: "8px 10px" }}>
                      <p style={{ margin: 0, fontSize: 9, color: "#6a5a3a", textTransform: "uppercase" }}>{f.l}</p>
                      <p style={{ margin: "3px 0 0", fontSize: 12, color: f.c, fontWeight: 600 }}>{f.v}</p>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#1a1610", borderRadius: 5, padding: "12px 14px" }}>
                  <p style={{ margin: 0, fontSize: 9, color: "#6a5a3a", textTransform: "uppercase", marginBottom: 4 }}>AI Summary</p>
                  <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6, color: "#c4b490" }}>{selTkt.summary}</p>
                </div>
                {(selTkt.demo?.fam || selTkt.demo?.health || selTkt.demo?.occ) && selTkt.demo.occ !== "unknown" && (
                  <div style={{ background: "#1a1610", borderRadius: 5, padding: "12px 14px", marginTop: 10, borderLeft: "3px solid #5a8aaa" }}>
                    <p style={{ margin: "0 0 6px", fontSize: 9, color: "#5a8aaa", textTransform: "uppercase" }}>Demographics</p>
                    {selTkt.demo.fam && <p style={{ margin: "0 0 3px", fontSize: 11, color: "#c4b490" }}>Family: {selTkt.demo.fam}</p>}
                    {selTkt.demo.health && <p style={{ margin: "0 0 3px", fontSize: 11, color: "#c4b490" }}>Health: {selTkt.demo.health}</p>}
                    {selTkt.demo.occ && <p style={{ margin: 0, fontSize: 11, color: "#c4b490" }}>Role: {selTkt.demo.occ}</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STRATEGIC */}
        {tab === "strategic" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 15, color: "#7a9a5a" }}>What Customers Love</h3>
              {loves.map((x, i) => (
                <div key={i} style={{ padding: 14, marginBottom: 10, background: "#1a1610", borderRadius: 5, borderLeft: "3px solid #7a9a5a" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#d4c4a0" }}>#{i + 1} {x.t}</span>
                    <span style={{ fontSize: 10, color: "#7a9a5a", fontWeight: 600 }}>{x.n} mentions</span>
                  </div>
                  <div style={{ height: 4, background: "#2a2218", borderRadius: 2, overflow: "hidden" }}><div style={{ height: "100%", width: `${(x.n / 25) * 100}%`, background: "#7a9a5a", borderRadius: 2 }} /></div>
                </div>
              ))}
            </div>
            <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 15, color: "#c2452d" }}>What Needs Fixing</h3>
              {pains.map((x, i) => (
                <div key={i} style={{ padding: "12px 14px", marginBottom: 8, background: "#1a1610", borderRadius: 5, borderLeft: `3px solid ${x.s >= 4 ? "#c2452d" : "#d4783c"}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#d4c4a0" }}>#{i + 1} {x.t}</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ fontSize: 10, color: "#8a7a5a" }}>{x.n}</span>
                      <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 8, fontWeight: 700, background: x.s >= 4 ? "#c2452d30" : "#d4783c30", color: x.s >= 4 ? "#c2452d" : "#d4783c" }}>{x.s}</span>
                    </div>
                  </div>
                  <div style={{ height: 4, background: "#2a2218", borderRadius: 2, overflow: "hidden" }}><div style={{ height: "100%", width: `${(x.n / 25) * 100}%`, background: x.s >= 4 ? "#c2452d" : "#d4783c", borderRadius: 2 }} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INSIGHTS */}
        {tab === "insights" && <>
          {/* Demographics Section */}
          <h2 style={{ margin: "0 0 18px", fontSize: 17, fontWeight: 700, color: "#f0ddb8" }}>Customer Demographics</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 22 }}>
            {[{ l: "Known Profiles", v: `${demoData.withDemo}/${TICKETS.length}`, c: "#d4a04a", sub: `${Math.round(demoData.withDemo / TICKETS.length * 100)}% coverage` },
            { l: "Family Segment", v: demoData.famCount, c: "#5a8aaa", sub: "with family info" },
            { l: "Education Segment", v: demoData.eduCount, c: "#7a9a5a", sub: "educators & students" },
            { l: "Health-Motivated", v: demoData.healthCount, c: "#a06a8a", sub: "health concerns" }].map((k, i) => (
              <div key={i} style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: "14px 16px", borderLeft: `3px solid ${k.c}` }}>
                <p style={{ margin: 0, fontSize: 10, color: "#8a7a5a", textTransform: "uppercase", letterSpacing: "0.06em" }}>{k.l}</p>
                <p style={{ margin: "4px 0 2px", fontSize: 26, fontWeight: 700, color: k.c, lineHeight: 1 }}>{k.v}</p>
                <p style={{ margin: 0, fontSize: 10, color: "#6a5a3a" }}>{k.sub}</p>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 24 }}>
            {/* Occupation Breakdown */}
            <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#c4a060", fontWeight: 500 }}>Occupation Breakdown</p>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={demoData.occArr} layout="vertical" barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2218" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "#8a7a5a", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "#c4b490", fontSize: 10 }} axisLine={false} tickLine={false} width={75} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="count" fill="#d4a04a" radius={[0, 4, 4, 0]} barSize={16} name="Tickets" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Segments Detail */}
            <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p }}>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: "#c4a060", fontWeight: 500 }}>Segment Details</p>

              {/* Health Motivations */}
              <div style={{ marginBottom: 16 }}>
                <p style={{ margin: "0 0 8px", fontSize: 11, color: "#a06a8a", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Health Motivations</p>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {demoData.healthArr.map((h, i) => (
                    <span key={i} style={{ fontSize: 11, padding: "5px 10px", background: "#1a1610", border: "1px solid #3a2e1e", borderRadius: 4, color: "#c4b490", borderLeft: "3px solid #a06a8a" }}>
                      {h.name} <span style={{ color: "#a06a8a", fontWeight: 700 }}>({h.count})</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Family Segments */}
              <div style={{ marginBottom: 16 }}>
                <p style={{ margin: "0 0 8px", fontSize: 11, color: "#5a8aaa", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Family Profiles</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {TICKETS.filter(t => t.demo?.fam).map((t, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 8px", background: "#1a1610", borderRadius: 4 }}>
                      <span style={{ fontSize: 9, color: "#6a5a3a", fontFamily: "monospace" }}>{t.id}</span>
                      <span style={{ fontSize: 11, color: "#c4b490" }}>{t.demo.fam}</span>
                      <span style={{ marginLeft: "auto", fontSize: 10, padding: "1px 6px", borderRadius: 8, background: `${SC[t.sentiment]}25`, color: SC[t.sentiment] }}>{SL[t.sentiment]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Locations */}
              {demoData.locArr.length > 0 && (
                <div>
                  <p style={{ margin: "0 0 8px", fontSize: 11, color: "#d4a04a", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Known Locations</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {demoData.locArr.map((l, i) => (
                      <span key={i} style={{ fontSize: 11, padding: "5px 10px", background: "#1a1610", border: "1px solid #3a2e1e", borderRadius: 4, color: "#c4b490", borderLeft: "3px solid #d4a04a" }}>
                        {l.name} <span style={{ color: "#d4a04a", fontWeight: 700 }}>({l.count})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Emotion Heatmap Section */}
          <h2 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700, color: "#f0ddb8" }}>Emotion × Category Heatmap</h2>
          <p style={{ margin: "0 0 18px", fontSize: 11, color: "#8a7a5a" }}>Showing emotion distribution across ticket categories. Darker cells = higher concentration.</p>
          <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p, overflowX: "auto" }}>
            {/* Header row */}
            <div style={{ display: "grid", gridTemplateColumns: `130px repeat(${heatmapData.categories.length}, 1fr)`, gap: 3, marginBottom: 3 }}>
              <div />
              {heatmapData.categories.map(c => (
                <div key={c} style={{ textAlign: "center", fontSize: 10, fontWeight: 600, color: "#c4a060", padding: "8px 4px", textTransform: "capitalize" }}>{c}</div>
              ))}
            </div>
            {/* Data rows */}
            {heatmapData.emotions.map(emo => (
              <div key={emo} style={{ display: "grid", gridTemplateColumns: `130px repeat(${heatmapData.categories.length}, 1fr)`, gap: 3, marginBottom: 3 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: emotionColors[emo], fontWeight: 600, padding: "0 4px" }}>
                  {emotionLabels[emo]}
                </div>
                {heatmapData.categories.map(cat => {
                  const val = heatmapData.grid[emo][cat];
                  const intensity = val / heatmapData.maxVal;
                  const bgColor = val === 0 ? "#1a1610" : `${emotionColors[emo]}${Math.max(Math.round(intensity * 200 + 30), 30).toString(16).padStart(2, '0')}`;
                  return (
                    <div key={cat} style={{
                      background: bgColor,
                      borderRadius: 5,
                      padding: "14px 8px",
                      textAlign: "center",
                      border: val > 0 ? `1px solid ${emotionColors[emo]}40` : "1px solid #2a2218",
                      transition: "transform 0.15s",
                      cursor: val > 0 ? "default" : "default"
                    }}>
                      <span style={{ fontSize: val > 0 ? 20 : 14, fontWeight: 700, color: val > 0 ? "#f0ddb8" : "#3a2e1e" }}>{val}</span>
                    </div>
                  );
                })}
              </div>
            ))}
            {/* Summary row */}
            <div style={{ display: "grid", gridTemplateColumns: `130px repeat(${heatmapData.categories.length}, 1fr)`, gap: 3, marginTop: 6 }}>
              <div style={{ fontSize: 10, color: "#8a7a5a", fontWeight: 600, padding: "8px 4px" }}>TOTAL</div>
              {heatmapData.categories.map(cat => {
                const total = heatmapData.emotions.reduce((sum, e) => sum + heatmapData.grid[e][cat], 0);
                return <div key={cat} style={{ textAlign: "center", fontSize: 13, fontWeight: 700, color: "#d4a04a", padding: "8px 4px", borderTop: "1px solid #3a2e1e" }}>{total}</div>;
              })}
            </div>
          </div>

          {/* Emotion Summary Bar */}
          <div style={{ background: cs.bg, border: cs.bd, borderRadius: cs.br, padding: cs.p, marginTop: 18 }}>
            <p style={{ margin: "0 0 12px", fontSize: 13, color: "#c4a060", fontWeight: 500 }}>Emotion Distribution</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {heatmapData.emotions.map(emo => {
                const total = heatmapData.categories.reduce((sum, c) => sum + heatmapData.grid[emo][c], 0);
                const pct = Math.round(total / TICKETS.length * 100);
                return (
                  <div key={emo} style={{ flex: 1, minWidth: 100, background: "#1a1610", borderRadius: 5, padding: "10px 12px", borderLeft: `3px solid ${emotionColors[emo]}` }}>
                    <p style={{ margin: "0 0 2px", fontSize: 10, color: emotionColors[emo], fontWeight: 600 }}>{emotionLabels[emo]}</p>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                      <span style={{ fontSize: 20, fontWeight: 700, color: "#f0ddb8" }}>{total}</span>
                      <span style={{ fontSize: 10, color: "#8a7a5a" }}>({pct}%)</span>
                    </div>
                    <div style={{ height: 3, background: "#2a2218", borderRadius: 2, overflow: "hidden", marginTop: 4 }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: emotionColors[emo], borderRadius: 2 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>}
      </main>

      <footer style={{ padding: "14px 28px", borderTop: "1px solid #2a2218", display: "flex", justifyContent: "space-between", fontSize: 10, color: "#5a4a30" }}>
        <span>Daylight Insights Dashboard - Hackathon MVP</span>
        <span>{TICKETS.length} tickets | AI-analyzed</span>
      </footer>
    </div>
  );
}
