import { useState, Fragment } from "react";
import TopInsights from "./TopInsights.jsx";
import UsabilityMetrics from "./UsabilityMetrics.jsx";
import CaseLibrary from "./CaseLibrary.jsx";
import KPWrapped, { WrappedEgg, useWrappedEgg, useEndOfPageHint, GiftHint } from "./KPWrapped.jsx";
import { L, engagementRows, snapshotAt, SEGMENT_NAME } from "./data/ledgerView.js";
import shotAug from "./assets/session-s01-aug2026.png";
import shotSep from "./assets/session-s01-sep2026.png";
import shotOct from "./assets/session-s09-oct2026.png";



import {
  AMBER, AMBER_INK, AMBER_L, AMBER_M, AMBER_PALE, BDR, BDR_2, BG, BLUE, BLUE_D, BLUE_DEEP, BLUE_L, BLUE_M, BLUE_PALE, BLUE_SOFT, BLUE_SOFT_2, BROWN, GREEN, GREEN_2, GREEN_INK, GREEN_L, GREEN_M, INK, INK2, INK3, NAVY, NAVY_2, ON_ACCENT, ON_DARK, ON_DARK_2, PURPLE, PURPLE_L, RED, RED_INK, RED_INK_2, RED_L, RED_M, RED_M_2, SURF, FONT, T, R, PAGE_W, SHADOW } from "./theme.js";

// ── ESTILOS DE ACCESIBILIDAD COMPARTIDOS ───────────────────
// Foco visible para teclado en todo control (no se dibuja con mouse gracias a :focus-visible),
// cursor de mano en lo clickeable y enlaces subrayados para que se vean interactivos.
const A11Y_CSS = `
  button, select, summary, [role="button"], [role="menuitem"], a[href] { cursor: pointer; }
  button:disabled { cursor: default; }
  :where(button, a[href], select, input, textarea, summary, [tabindex]):focus-visible {
    outline: 2px solid ${BLUE}; outline-offset: 2px; border-radius: 4px;
  }
  a[href] { color: ${BLUE_D}; text-decoration: underline; text-underline-offset: 2px; }
  a[href]:hover { color: ${INK}; }
  body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }
  button { transition: background-color .15s ease, border-color .15s ease, color .15s ease, box-shadow .15s ease; }
  button:not(:disabled):hover { box-shadow: 0 1px 3px rgba(16,24,40,.10); }
  button:not(:disabled):active { transform: translateY(0.5px); }
  @media (prefers-reduced-motion: reduce) { button { transition: none; } }
`;

// ── ACCESS GATE ────────────────────────────────────────────
// Client-side only: keeps the dashboard from showing up to casual/
// indexed traffic. NOT real access control — the password and all
// data still ship in the JS bundle to any browser that loads the page.
// See conversation notes if a real (server-enforced) gate is needed later.
const DASH_PASSWORD = "Knowledge2026";
const AUTH_KEY = "kp_dashboard_authed";

function PasswordGate({ children }) {
  const [authed, setAuthed] = useState(() => {
    try { return localStorage.getItem(AUTH_KEY) === "1"; } catch { return false; }
  });
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  if (authed) return children;

  const submit = (e) => {
    e.preventDefault();
    if (value === DASH_PASSWORD) {
      try { localStorage.setItem(AUTH_KEY, "1"); } catch {}
      setAuthed(true);
    } else {
      setError(true);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: BG, fontFamily: FONT }}>
      <style>{A11Y_CSS}</style>
      <form onSubmit={submit} style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "32px 28px", width: 300, boxShadow: "0 8px 24px rgba(10,35,66,0.08)" }}>
        <div style={{ fontSize: T.base, fontWeight: 600, color: INK, marginBottom: 4 }}>IDB Knowledge Platform</div>
        <div style={{ fontSize: T.sm, color: INK3, marginBottom: 18 }}>Post Go-live Key Metrics — restricted</div>
        <input
          type="password"
          autoFocus
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(false); }}
          placeholder="Password"
          aria-label="Password"
          aria-invalid={error || undefined}
          aria-describedby={error ? "gate-error" : undefined}
          style={{ width: "100%", boxSizing: "border-box", fontFamily: "inherit", fontSize: T.base, padding: "9px 12px", border: `1px solid ${error ? RED : BDR_2}`, borderRadius: R.md, marginBottom: 10 }}
        />
        {error && <div id="gate-error" role="alert" style={{ fontSize: T.sm, color: RED, marginBottom: 10 }}>Contraseña incorrecta.</div>}
        <button type="submit" style={{ width: "100%", fontFamily: "inherit", fontSize: T.md, fontWeight: 600, padding: "10px 12px", border: "none", borderRadius: R.md, cursor: "pointer", background: BLUE, color: ON_ACCENT }}>
          Entrar
        </button>
      </form>
    </div>
  );
}

// ── CONFIG — update these when you have data ─────────────
const GO_LIVE_DATE = "March 31, 2026";
const SMOKE_WINDOW = "Mar 31 – Apr 1, 2026";
const WEEK1_WINDOW = "Mar 31 – Apr 10, 2026";
const BID_TOTAL = 7287; // universo: IDB staff + consultores (antes 3,600 solo staff). Divisor de TODAS las penetraciones.

// ── SMOKE TEST DATA ───────────────────────────────────────
// true = confirmed ✓, false = issue ✗, null = pending
const SMOKE = {
  capturedSessions: true,
  uniqueUsers: true,
  internalFiltered: true,
  rageclicks: true,
  sessions: 169,
  users: 112,
  prompters: 34,
  prompts: 34,
  avgTime: "20.69s",
  dropoff: 90,
  highlighted: 239,
  copied: 26,
  rageclicksCount: 0,
  tourCompletion: 66,
  openSearch: 94,
  pillTop: "Similar projects (3)",
  pillBot: "Institutional documents (1)",
  notes: "",
};

// ── WEEK 1 DATA ───────────────────────────────────────────
const WEEK1 = {
  sessions: 757,
  users: 360,
  prompters: 125,
  prompts: 230,
  retention: 18.6,
  dropoff: 92,
  highlighted: 416,
  highlightedOpenSearch: 340,
  copied: 75,
  copiedOpenSearch: 52,
  rageclicks: 3,
  pillTop: "Similar projects (45)",
  pillBot: "Institutional documents (14)",
  tourCompletion: 55,
  thumbsUp: 3,
  thumbsDown: 1,
  countries: [
    { name: "United States (HQ)", code: "US", users: 340, pct: 58 },
    { name: "Argentina",          code: "AR", users: 24,  pct: 7  },
    { name: "Brazil",             code: "BR", users: 15,  pct: 4  },
    { name: "Uruguay",            code: "UY", users: 14,  pct: 4  },
    { name: "Peru",               code: "PE", users: 18,  pct: 3  },
    { name: "Colombia",           code: "CO", users: 11,  pct: 3  },
    { name: "Panama",             code: "PA", users: 10,  pct: 3  },
    { name: "Barbados",           code: "BB", users: 5,   pct: 1  },
    { name: "Cayman Islands",     code: "KY", users: 5,   pct: 1  },
    { name: "El Salvador",        code: "SV", users: 5,   pct: 1  },
    { name: "Mexico",             code: "MX", users: 5,   pct: 1  },
    { name: "Paraguay",           code: "PY", users: 5,   pct: 1  },
    { name: "Bolivia",            code: "BO", users: 4,   pct: 1  },
    { name: "Chile",              code: "CL", users: 4,   pct: 1  },
    { name: "Spain",              code: "ES", users: 4,   pct: 1  },
    { name: "Trinidad & Tobago",  code: "TT", users: 4,   pct: 1  },
    { name: "Dominican Republic", code: "DO", users: 3,   pct: 1  },
    { name: "Ecuador",            code: "EC", users: 3,   pct: 1  },
    { name: "Honduras",           code: "HN", users: 3,   pct: 1  },
    { name: "Belize",             code: "BZ", users: 4,   pct: 1  },
    { name: "Nicaragua",          code: "NI", users: 2,   pct: 1  },
    { name: "Bahamas",            code: "BS", users: 1,   pct: 0  },
    { name: "Canada",             code: "CA", users: 1,   pct: 0  },
    { name: "Jamaica",            code: "JM", users: 1,   pct: 0  },
    { name: "Suriname",           code: "SR", users: 1,   pct: 0  },
  ],
  prompts_sample: [
    { text: "can you please summarize the general bank wide benefits?", rating: "down" },
    { text: "dime las lecciones aprendidas que apuntan a problemas de efectividad en el desarrollo en operaciones de la división HNP", rating: "up" },
    { text: "necesito dos proyectos de SCL/MIG", rating: "up" },
  ],
  observations: [
    "Double down on Similar Projects — it is the most accessed category across all periods, organic and post-launch.",
    "The AI assistant is working — 2.7 prompts per user signals real engagement beyond a one-time trial.",
    "Week 1 beat all organic records with 757 sessions and 360 unique users. This establishes a strong baseline for Q2 reporting.",
    "Prompters are your power users — 125 out of 360 unique users (35%) used the AI assistant.",
  ],
};

// ── WEEK 1+2 DATA ─────────────────────────────────────────
const WEEK12 = {
  sessions: 1011,
  users: 439,
  prompters: 166,
  prompts: 392,
  retention: 18.6,
  dropoff: 92,
  highlighted: 497,
  highlightedOpenSearch: 408,
  copied: 88,
  copiedOpenSearch: 61,
  rageclicks: 3,
  pillTop: "Similar projects (51)",
  pillBot: "Institutional documents (15)",
  tourCompletion: 54,
  thumbsUp: 3,
  thumbsDown: 1,
  sourcePanelClicks: 26,
  window: "Mar 31 – Apr 17, 2026",
  countries: [
    { name: "United States (HQ)", code: "US", users: 340, pct: 58 },
    { name: "Argentina",          code: "AR", users: 26,  pct: 6  },
    { name: "Brazil",             code: "BR", users: 20,  pct: 5  },
    { name: "Peru",               code: "PE", users: 18,  pct: 3  },
    { name: "Uruguay",            code: "UY", users: 16,  pct: 4  },
    { name: "Colombia",           code: "CO", users: 12,  pct: 3  },
    { name: "Panama",             code: "PA", users: 10,  pct: 2  },
    { name: "Cayman Islands",     code: "KY", users: 9,   pct: 2  },
    { name: "El Salvador",        code: "SV", users: 7,   pct: 2  },
    { name: "Mexico",             code: "MX", users: 7,   pct: 1  },
    { name: "Trinidad & Tobago",  code: "TT", users: 7,   pct: 1  },
    { name: "Barbados",           code: "BB", users: 5,   pct: 1  },
    { name: "Chile",              code: "CL", users: 5,   pct: 1  },
    { name: "Paraguay",           code: "PY", users: 5,   pct: 1  },
    { name: "Spain",              code: "ES", users: 5,   pct: 1  },
    { name: "Bolivia",            code: "BO", users: 4,   pct: 0  },
    { name: "Honduras",           code: "HN", users: 4,   pct: 0  },
    { name: "Dominican Republic", code: "DO", users: 3,   pct: 0  },
    { name: "Ecuador",            code: "EC", users: 3,   pct: 0  },
    { name: "Jamaica",            code: "JM", users: 3,   pct: 0  },
    { name: "Belize",             code: "BZ", users: 4,   pct: 1  },
    { name: "Canada",             code: "CA", users: 2,   pct: 0  },
    { name: "Guatemala",          code: "GT", users: 2,   pct: 0  },
    { name: "Nicaragua",          code: "NI", users: 2,   pct: 0  },
    { name: "Suriname",           code: "SR", users: 2,   pct: 0  },
    { name: "Bahamas",            code: "BS", users: 1,   pct: 0  },
  ],
  prompts_sample: WEEK1.prompts_sample,
  observations: [
    "1,011 sessions across 2 weeks — platform sustaining strong engagement post bank-wide launch.",
    "439 unique users reached — 6.0% of 7,287 Staff & Consultants in just two weeks.",
    "166 prompters (38% of unique users) — growing share of users going deeper with the AI assistant.",
    "Retention at 18.6% — baseline established for Q2 tracking.",
  ],
};

// ── HELPERS ───────────────────────────────────────────────
function pct(n) { return n != null ? `${n}%` : null; }
function fmt(n) { return n != null ? n.toLocaleString() : null; }

// ── PLACEHOLDER ───────────────────────────────────────────
function Placeholder({ label }) {
  return (
    <span style={{ color: BDR, fontSize: T.sm, fontStyle: "italic" }}>
      {label || "pending data"}
    </span>
  );
}

// ── STATUS BADGE ──────────────────────────────────────────
function StatusBadge({ value }) {
  if (value === null) return (
    <span style={{ fontSize: T.sm, padding: "3px 10px", borderRadius: R.pill, background: BG, color: INK3, border: `1px dashed ${BDR}`, fontWeight: 500 }}>
      — pending
    </span>
  );
  return value ? (
    <span style={{ fontSize: T.sm, padding: "3px 10px", borderRadius: R.pill, background: GREEN_L, color: GREEN, fontWeight: 500 }}>
      ✓ confirmed
    </span>
  ) : (
    <span style={{ fontSize: T.sm, padding: "3px 10px", borderRadius: R.pill, background: RED_L, color: RED, fontWeight: 500 }}>
      ✗ issue
    </span>
  );
}

// ── ORGANIC BENCHMARKS (Sep 2025 – Mar 28, 2026 · 15 periods avg) ──
const BENCH = {
  sessions: 280,
  users: 102,
  dropoff: 88,
  highlighted: 204,
  prompters: 48,
  retention: 33,
  tourCompletion: 58,
  pillTop: 25,
  pillBot: 5,
  // Monthly benchmarks — recalculados el 4-nov-2026 sobre el segmento Sin DEV (copy) sjHJR3590z6j,
  // promedio de cuatro meses organicos completos: dic-2025, ene, feb y mar-2026 (1-30, sin el go-live del 31).
  // Oct/nov-2025 quedan fuera: FullStory retiene ~12 meses y ya no los sirve completos.
  // users a30wnMzqgtJk 165/116/150/248 · sessions BhsN9vxRPN7V 435/306/443/579 · prompters 3GVbGeJsPBCb 78/65/90/101
  // (FullStory, update_metric + segmento; la tendencia mensual coincide con el valor de cada mes).
  // pillPageviews, highlights, copies y sourceClicks salen del ledger (cs_queries; os_* + cs_*), mismos cuatro meses.
  // Sin recalcular (no hay fuente Sin DEV para el periodo): prompts (consola), tourCompletion (metrica de ratio,
  // update_metric no la acepta con segmento), retention, pillTop, pillBot.
  monthly: {
    sessions: 441,
    users: 170,
    prompts: 264,
    prompters: 84,
    highlights: 284,
    copies: 106,
    sourceClicks: 79,
    pillPageviews: 80,
    tourCompletion: 58,
    retention: 32,
    pillTop: 25,
    pillBot: 5,
  },
};

// ── METRIC CARD ───────────────────────────────────────────
function MetricCard({ label, value, desc, invert = false, bench }) {
  const hasValue = value != null;

  // Calculate badge: compare numeric value to bench
  let badge = null;
  if (hasValue && bench != null) {
    const numVal = parseFloat(String(value).replace(/[^0-9.]/g, ""));
    if (!isNaN(numVal) && bench > 0) {
      const ratio = numVal / bench;
      const higher = ratio >= 1;
      // For invert metrics (drop-off), higher is worse
      const isGood = invert ? !higher : higher;
      const pctDiff = Math.round(Math.abs(ratio - 1) * 100);
      const label2 = ratio >= 1 ? `↑ ${pctDiff}%` : `↓ ${pctDiff}%`;
      badge = { label: label2, isGood, bench };
    }
  }

  return (
    <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 9 }}>{label}</div>
      <div style={{ fontSize: T.kpi, fontWeight: 600, color: hasValue ? INK : BDR, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 8 }}>
        {hasValue ? value : "—"}
      </div>
      {!hasValue && <div style={{ fontSize: T.xs, color: INK3, fontStyle: "italic" }}>pending data</div>}
      {desc && hasValue && <div style={{ fontSize: T.xs, color: INK3, marginTop: 5, lineHeight: 1.5 }}>{desc}</div>}
      {badge && (
        <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill,
            background: badge.isGood ? GREEN_L : RED_L,
            color: badge.isGood ? GREEN : RED,
          }}>{badge.label} vs organic avg</span>
          <span style={{ fontSize: T.micro, color: INK3 }}>({badge.bench})</span>
        </div>
      )}
    </div>
  );
}

// ── PENETRATION BAR ───────────────────────────────────────
function PenetrationBar({ users }) {
  const hasData = users != null;
  const pct = hasData ? ((users / BID_TOTAL) * 100).toFixed(1) : 0;
  return (
    <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px", marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, flexWrap: "wrap", gap: 4 }}>
        <span style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3 }}>
          Penetración — Staff & Consultores IDB
        </span>
        <span style={{ fontSize: T.micro, color: INK3 }}>
          {hasData ? `${users.toLocaleString()} de ${BID_TOTAL.toLocaleString()}` : `— de ${BID_TOTAL.toLocaleString()}`}
        </span>
      </div>
      <div style={{ background: BG, borderRadius: R.pill, height: 8, overflow: "hidden", marginBottom: 8 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: BLUE, borderRadius: R.pill, transition: "width 0.4s ease" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontSize: T.md, fontWeight: 500, color: hasData ? BLUE_D : INK3 }}>
          {hasData ? `${pct}% del universo objetivo` : "pending data"}
        </span>
        <span style={{ fontSize: T.xs, color: AMBER }}>🚀 Go-live: {GO_LIVE_DATE}</span>
      </div>
    </div>
  );
}

// ── SMOKE TEST VIEW ───────────────────────────────────────
function SmokeTest() {
  const checks = [
    { label: "FullStory capturando sesiones correctamente", value: SMOKE.capturedSessions },
    { label: "Usuarios únicos identificados", value: SMOKE.uniqueUsers },
    { label: "Tráfico interno filtrado", value: SMOKE.internalFiltered },
    { label: "Sin rage clicks críticos en primeras 48h", value: SMOKE.rageclicks },
  ];

  const allConfirmed = checks.every(c => c.value === true);
  const hasIssue = checks.some(c => c.value === false);
  const isPending = checks.some(c => c.value === null);

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "28px 16px 56px" }}>

      {/* Status banner */}
      <div style={{
        borderRadius: R.lg, padding: "14px 20px", marginBottom: 24,
        background: allConfirmed ? GREEN_L : hasIssue ? RED_L : AMBER_L,
        border: `1px solid ${allConfirmed ? GREEN_M : hasIssue ? RED_M : AMBER_M}`,
        display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
      }}>
        <span style={{ fontSize: T.h3 }}>{allConfirmed ? "✅" : hasIssue ? "🚨" : "⏳"}</span>
        <div>
          <div style={{ fontSize: T.base, fontWeight: 500, color: allConfirmed ? GREEN : hasIssue ? RED : AMBER }}>
            {allConfirmed ? "Smoke test passed — medición OK" : hasIssue ? "Issues detectados — revisar antes de continuar" : "Smoke test en progreso — datos pendientes"}
          </div>
          <div style={{ fontSize: T.xs, color: INK3, marginTop: 2 }}>
            Go-live: {GO_LIVE_DATE} · Ventana de validación: {SMOKE_WINDOW}
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "20px 22px", marginBottom: 16 }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 16 }}>
          Checklist de validación técnica
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {checks.map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "10px 14px", background: BG, borderRadius: R.md }}>
              <span style={{ fontSize: T.md, color: INK2 }}>{c.label}</span>
              <StatusBadge value={c.value} />
            </div>
          ))}
        </div>
      </div>

      {/* First numbers */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "20px 22px", marginBottom: 16 }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 16 }}>
          Primeros números (48h)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10 }}>
          {[
            { label: "Sesiones", val: SMOKE.sessions, color: BLUE_D },
            { label: "Usuarios únicos", val: SMOKE.users, color: BLUE_D },
            { label: "Prompters", val: SMOKE.prompters, color: BLUE_D },
            { label: "Prompts enviados", val: SMOKE.prompts, color: BLUE_D },
            { label: "Avg time", val: SMOKE.avgTime, color: INK },
            { label: "Drop-off <10s", val: SMOKE.dropoff != null ? `${SMOKE.dropoff}%` : null, color: SMOKE.dropoff > 85 ? AMBER : GREEN },
            { label: "Highlights", val: SMOKE.highlighted, color: INK },
            { label: "Copies", val: SMOKE.copied, color: INK },
            { label: "Rage clicks", val: SMOKE.rageclicksCount, color: SMOKE.rageclicksCount === 0 ? GREEN : RED },
            { label: "Tour completion", val: SMOKE.tourCompletion != null ? `${SMOKE.tourCompletion}%` : null, color: INK },
          ].map((m, i) => (
            <div key={i} style={{ textAlign: "center", padding: "14px 10px", background: BG, borderRadius: R.md }}>
              <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>{m.label}</div>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: m.val != null ? m.color : BDR }}>
                {m.val != null ? m.val : "—"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Knowledge categories */}
      {(SMOKE.pillTop || SMOKE.pillBot) && (
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", marginBottom: 16 }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 14 }}>
            Knowledge Categories (48h)
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {SMOKE.pillTop && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md }}>
                <div>
                  <div style={{ fontSize: T.micro, textTransform: "uppercase", color: BLUE_D, marginBottom: 3 }}>Most accessed</div>
                  <div style={{ fontSize: T.base, fontWeight: 500, color: BLUE_D }}>{SMOKE.pillTop.replace(/\s*\(\d+\)$/, '')}</div>
                </div>
                <span style={{ fontSize: T.md, fontWeight: 500, color: BLUE_D }}>{SMOKE.pillTop.match(/\((\d+)\)/)?.[1]} interactions</span>
              </div>
            )}
            {SMOKE.pillBot && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: BG, border: `1px solid ${BDR}`, borderRadius: R.md }}>
                <div>
                  <div style={{ fontSize: T.micro, textTransform: "uppercase", color: INK3, marginBottom: 3 }}>Least accessed</div>
                  <div style={{ fontSize: T.base, fontWeight: 500, color: INK2 }}>{SMOKE.pillBot.replace(/\s*\(\d+\)$/, '')}</div>
                </div>
                <span style={{ fontSize: T.md, fontWeight: 500, color: INK3 }}>{SMOKE.pillBot.match(/\((\d+)\)/)?.[1]} interactions</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      {SMOKE.notes && (
        <div style={{ background: AMBER_L, border: `1px solid ${AMBER_M}`, borderRadius: R.lg, padding: "14px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: AMBER, marginBottom: 6 }}>Observación</div>
          <div style={{ fontSize: T.md, color: INK2, lineHeight: 1.6 }}>{SMOKE.notes}</div>
        </div>
      )}
    </div>
  );
}


// ── GEOGRAPHIC REACH ─────────────────────────────────────
function GeoMap({ data }) {
  const countries = data.countries;
  const maxUsers = Math.max(...countries.filter(c => c.code !== "US").map(c => c.users));

  const flag = (code) => {
    if (!code) return "🌐";
    return [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("");
  };

  const usData = countries.find(c => c.code === "US");
  const regional = countries.filter(c => c.code !== "US");
  const totalUsers = data.users;
  const outsideHQ = totalUsers - (usData?.users || 0);
  const outsidePct = Math.round((outsideHQ / totalUsers) * 100);

  return (
    <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", marginBottom: 16 }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>
        Geographic Reach — Users by Country
      </div>
      <div style={{ fontSize: T.xs, color: INK3, marginBottom: 16 }}>
        {totalUsers} users · {countries.length} countries · {data.window}
      </div>

      {/* HQ callout */}
      <div style={{ background: BLUE_DEEP, borderRadius: R.md, padding: "12px 16px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: T.h2 }}>{flag("US")}</span>
          <div>
            <div style={{ fontSize: T.md, fontWeight: 600, color: ON_ACCENT }}>United States (HQ)</div>
            <div style={{ fontSize: T.xs, color: ON_DARK_2 }}>{usData?.users} users</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: T.h2, fontWeight: 700, color: ON_ACCENT, letterSpacing: "-0.02em" }}>{usData?.pct}%</div>
          <div style={{ fontSize: T.micro, color: ON_DARK_2 }}>of total</div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: R.pill, height: 8, width: 120, overflow: "hidden" }}>
          <div style={{ width: `${usData?.pct}%`, height: "100%", background: ON_ACCENT, borderRadius: R.pill }} />
        </div>
      </div>

      {/* Regional bar chart */}
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
        Regional breakdown (excl. HQ)
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {regional.map((c, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: T.xl, flexShrink: 0, width: 26, textAlign: "center" }}>{flag(c.code)}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: T.sm, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                <span style={{ fontSize: T.sm, color: INK3, flexShrink: 0, marginLeft: 8, fontVariantNumeric: "tabular-nums" }}>{c.users}</span>
              </div>
              <div style={{ background: BG, borderRadius: R.pill, height: 5, overflow: "hidden" }}>
                <div style={{
                  width: `${(c.users / maxUsers) * 100}%`,
                  height: "100%",
                  background: c.users >= 20 ? BLUE_DEEP : c.users >= 10 ? BLUE_D : c.users >= 5 ? BLUE : BLUE_SOFT,
                  borderRadius: R.pill,
                }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div style={{ marginTop: 16, padding: "10px 14px", background: BLUE_L, borderRadius: R.md, border: `1px solid ${BLUE_M}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 2 }}>Total reach</div>
          <div style={{ fontSize: T.base, fontWeight: 600, color: BLUE_D }}>{countries.length} countries</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 2 }}>Users outside HQ</div>
          <div style={{ fontSize: T.base, fontWeight: 600, color: BLUE_D }}>{outsideHQ} users · {outsidePct}%</div>
        </div>
      </div>
    </div>
  );
}

// ── WEEK 1 VIEW ───────────────────────────────────────────
function Week1({ data = WEEK1 }) {
  const engagement = (data.highlighted != null && data.copied != null)
    ? data.highlighted + data.copied : null;

  const parse = str => { if (!str) return null; const m = str.match(/^(.+?)\s*\((\d+)\)$/); return m ? { name: m[1].trim(), count: parseInt(m[2]) } : { name: str, count: null }; };
  const top = parse(data.pillTop);
  const bot = parse(data.pillBot);

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "28px 16px 56px" }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>
          Post Go-live · {data === WEEK1 ? "Week 1" : "Week 1 + 2"}
        </div>
        <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>
          {data.window || WEEK1_WINDOW}
        </div>
        <div style={{ fontSize: T.sm, color: INK3 }}>
          Primer pulso post lanzamiento bank-wide · Go-live: {GO_LIVE_DATE} · Fuente: FullStory
        </div>
      </div>

      {/* Penetration */}
      <PenetrationBar users={data.users} />

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, marginBottom: 16 }}>
        <MetricCard label="Sessions" value={fmt(data.sessions)} desc={data.users ? `${data.users} unique users · one user can have multiple sessions` : null} bench={BENCH.sessions} />
        <MetricCard label="Prompters" value={fmt(data.prompters)} desc={data.prompts ? `${data.prompts} prompts sent · users who engaged with the AI assistant` : null} bench={BENCH.prompters} />
        <MetricCard label="Drop-off <10s" value={pct(data.dropoff)} desc="Sessions ending under 10s · lower is better" invert bench={BENCH.dropoff} />
        {/* Content Engagement custom card */}
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 9 }}>Content Engagement</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 8 }}>{fmt(engagement)}</div>
          {engagement != null && (
            <div style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: GREEN_L, color: GREEN }}>
                ↑ {Math.round(((engagement / (BENCH.highlighted)) - 1) * 100)}% vs organic avg
              </span>
              <span style={{ fontSize: T.micro, color: INK3 }}>({BENCH.highlighted} avg highlights)</span>
            </div>
          )}

          {/* Highlights bar */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: T.xs, color: INK2, fontWeight: 500 }}>Highlights</span>
              <span style={{ fontSize: T.xs, color: INK3 }}>{data.highlighted} total</span>
            </div>
            <div style={{ background: BG, borderRadius: R.pill, height: 8, overflow: "hidden", marginBottom: 3 }}>
              <div style={{ width: "100%", height: "100%", background: BLUE_M, borderRadius: R.pill, position: "relative" }}>
                <div style={{ width: `${(data.highlightedOpenSearch / data.highlighted) * 100}%`, height: "100%", background: BLUE, borderRadius: R.pill }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: T.micro, color: INK3 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: R.sm, background: BLUE }} />
                Open Search: {data.highlightedOpenSearch}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: R.sm, background: BLUE_M }} />
                Contextual Search: {data.highlighted - data.highlightedOpenSearch}
              </span>
            </div>
          </div>

          {/* Copies bar */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: T.xs, color: INK2, fontWeight: 500 }}>Copies</span>
              <span style={{ fontSize: T.xs, color: INK3 }}>{data.copied} total</span>
            </div>
            <div style={{ background: BG, borderRadius: R.pill, height: 8, overflow: "hidden", marginBottom: 3 }}>
              <div style={{ width: "100%", height: "100%", background: AMBER_M, borderRadius: R.pill, position: "relative" }}>
                <div style={{ width: `${(data.copiedOpenSearch / data.copied) * 100}%`, height: "100%", background: AMBER, borderRadius: R.pill }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, fontSize: T.micro, color: INK3 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: R.sm, background: AMBER }} />
                Open Search: {data.copiedOpenSearch}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: R.sm, background: AMBER_M }} />
                Contextual Search: {data.copied - data.copiedOpenSearch}
              </span>
            </div>
          </div>
        </div>
        <MetricCard label="Tour Completion" value={pct(data.tourCompletion)} desc="Users who finished the onboarding tour" bench={BENCH.tourCompletion} />
        <MetricCard label="Retention Rate" value={data.retention != null ? `${data.retention}%` : null} desc="Users who returned after their first visit · biweekly" bench={BENCH.retention} />
        {data.sourcePanelClicks != null && (
          <MetricCard label="Source panel clicks" value={fmt(data.sourcePanelClicks)} desc="Clicks on source panel in Knowledge Assistant" />
        )}
        {(data.thumbsUp != null || data.thumbsDown != null) && (
          <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 9 }}>Response Feedback</div>
            <div style={{ display: "flex", gap: 20, marginBottom: 7 }}>
              <div>
                <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, lineHeight: 1 }}>👍 {data.thumbsUp ?? "—"}</div>
              </div>
              <div>
                <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, lineHeight: 1 }}>👎 {data.thumbsDown ?? "—"}</div>
              </div>
            </div>
            <div style={{ fontSize: T.xs, color: INK3, marginBottom: 8 }}>AI assistant responses rated</div>
            <div style={{ padding: "8px 12px", background: AMBER_L, border: `1px solid ${AMBER_M}`, borderRadius: R.md, fontSize: T.micro, color: AMBER_INK, lineHeight: 1.5 }}>
              ⚠ Volume is still low to derive conclusions. This indicator will become meaningful from the second period onward.
            </div>
          </div>
        )}
      </div>

      {/* Sample Prompts */}
      {data.prompts_sample?.length > 0 && (
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", marginBottom: 16 }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 14 }}>
            Sample Prompts — Response Feedback
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {data.prompts_sample.map((p, i) => {
              const icon = p.rating === "up" ? "👍" : p.rating === "down" ? "👎" : "👍👎";
              const bg = p.rating === "up" ? GREEN_L : p.rating === "down" ? RED_L : AMBER_L;
              const border = p.rating === "up" ? GREEN_M : p.rating === "down" ? RED_M : AMBER_M;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: bg, border: `1px solid ${border}`, borderRadius: R.md }}>
                  <span style={{ fontSize: T.lg, flexShrink: 0 }}>{icon}</span>
                  <span style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, fontStyle: "italic" }}>"{p.text}"</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Geographic map */}
      <GeoMap data={data} />

      {/* Knowledge categories */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", marginBottom: 16 }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 14 }}>
          Knowledge Categories
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[{ item: top, isTop: true, label: "Most accessed", bench: BENCH.pillTop }, { item: bot, isTop: false, label: "Least accessed", bench: BENCH.pillBot }].map(({ item, isTop, label, bench }) => {
            const benchBadge = item?.count != null ? (() => {
              const ratio = item.count / bench;
              const pctDiff = Math.round(Math.abs(ratio - 1) * 100);
              const higher = ratio >= 1;
              return { label: higher ? `↑ ${pctDiff}%` : `↓ ${pctDiff}%`, isGood: higher };
            })() : null;
            return (
              <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: isTop ? BLUE_L : BG, border: `1px solid ${isTop ? BLUE_M : BDR}`, borderRadius: R.md, gap: 8 }}>
                <div>
                  <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: isTop ? BLUE_D : INK3, marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: T.base, fontWeight: 500, color: isTop ? BLUE_D : INK2 }}>
                    {item ? item.name : <span style={{ color: BDR, fontStyle: "italic", fontWeight: 400 }}>pending data</span>}
                  </div>
                  {benchBadge && (
                    <div style={{ marginTop: 5, display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: benchBadge.isGood ? GREEN_L : RED_L, color: benchBadge.isGood ? GREEN : RED }}>
                        {benchBadge.label} vs organic avg
                      </span>
                      <span style={{ fontSize: T.micro, color: INK3 }}>({bench} avg)</span>
                    </div>
                  )}
                </div>
                {item?.count != null && (
                  <span style={{ fontSize: T.md, fontWeight: 500, color: isTop ? BLUE_D : INK3 }}>{item.count} interactions</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── LAUNCH TIMELINE ───────────────────────────────────────
function LaunchTimeline({ defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  const milestones = [
    {
      date: "Sep 2025",
      tag: "Release MVP",
      color: BLUE_D,
      stats: ["~192 users/month (organic baseline)", "~502 sessions/month (organic baseline)", "~538 content engagement events/month"],
      note: "Closed release — organic discovery, no bank-wide communication. The Sep–Mar organic period sets the baseline all post-launch metrics are compared against.",
    },
    {
      date: "Mar 31, 2026",
      tag: "Bank-wide Go-live",
      color: NAVY_2,
      stats: ["360 users in week 1", "757 sessions in week 1", "491 content engagement events in week 1"],
      note: "Highest single-week adoption to date.",
      impact: [
        { label: "Sessions ×3.3 in April (1,632 vs 502 avg)", dir: "up" },
        { label: "Users ×3 (584 vs 170 avg)", dir: "up" },
        { label: "Retention — the share of users who come back within 2 weeks — averaged ~32% during the organic period. After go-live it fell to 10.9%: an influx of one-time explorers diluted the loyal base", dir: "down" },
      ],
    },
    {
      date: "Mar 30 – May 6, 2026",
      tag: "New Learner Campaign (LWA)",
      color: GREEN_2,
      stats: ["60 LWA users in April", "56 lessons started", "100% reviewed before completing"],
      note: "Launched Mar 30, activity peaks Apr 8–9, closed May 6.",
      impact: [
        { label: "LWA users ×2.6 in April (60 vs 23 in March)", dir: "up" },
        { label: "Execution-phase lessons jumped 8 → 40", dir: "up" },
        { label: "Quality peak: 100% of lessons reviewed before completion", dir: "up" },
        { label: "Post-campaign decline: 37 users in May → 14 in June, 0 completions", dir: "down" },
        { label: "Pattern suggests LWA usage is campaign-driven, not yet self-sustaining", dir: "down" },
      ],
    },
    {
      date: "May–Jun 2026",
      tag: "Country Roadshows 🇨🇴🇧🇷🇨🇷🇵🇦",
      color: BLUE_DEEP,
      stats: ["360 users in June", "1,052 sessions in May · 1,019 in June", "871 content engagement events in June", "1,025 prompts in June (↑64% vs May)"],
      note: "Country-level activation sessions. User change measured in the weeks following each event:",
      impact: [
        { label: "Colombia (May 26–27): +11 users in the following weeks (24→35)", dir: "up" },
        { label: "Brazil (Jun 1): +54 users (20→74)", dir: "up" },
        { label: "Costa Rica (Jun 8): +14 users (9→23)", dir: "up" },
        { label: "Panama (Jun 10): −2 users (12→10) — attendance didn't convert to usage", dir: "down" },
        { label: "CSAT fell 76.5% → 58.3% in June — technical incident (API/400 errors)", dir: "down" },
      ],
    },
    {
      date: "Jul 17, 2026",
      tag: "Awareness Session (online)",
      color: PURPLE,
      stats: ["40 users connected live", "Online activation session"],
      note: "First virtual awareness session — 40 people connected on Friday, July 17.",
      impact: [
        { label: "CSAT recovered to 100% in July (4 responses, avg 4.75/5)", dir: "up" },
        { label: "Latency improved to 26s median (↓30% vs June)", dir: "up" },
        { label: "Approaching a 5,000-prompt cumulative milestone (4,344 by end of July)", dir: "up" },
      ],
    },
  ];

  return (
    <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: open ? "20px 24px" : "14px 24px" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ fontFamily: "inherit", display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0, marginBottom: open ? 20 : 0 }}
      >
        <span style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3 }}>
          🗓 Launch Timeline — {milestones.length} key milestones
        </span>
        <span style={{ fontSize: T.xs, color: BLUE_D, fontWeight: 500 }}>{open ? "▴ Hide" : "▾ Show"}</span>
      </button>
      {open && (
      <div style={{ position: "relative" }}>
        {/* Vertical line */}
        <div style={{ position: "absolute", left: 68, top: 0, bottom: 0, width: 2, background: BDR }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {milestones.map((m, i) => (
            <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              {/* Date label */}
              <div style={{ width: 60, flexShrink: 0, textAlign: "right" }}>
                <span style={{ fontSize: T.micro, fontWeight: 600, color: INK3, lineHeight: 1.3 }}>{m.date}</span>
              </div>
              {/* Dot */}
              <div style={{ flexShrink: 0, width: 16, height: 16, borderRadius: "50%", background: m.color, border: `3px solid ${SURF}`, boxShadow: `0 0 0 2px ${m.color}`, marginTop: 1, zIndex: 1 }} />
              {/* Content */}
              <div style={{ flex: 1, paddingBottom: 4 }}>
                <div style={{ fontSize: T.sm, fontWeight: 600, color: INK, marginBottom: 6 }}>{m.tag}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  {m.stats.map((s, j) => (
                    <span key={j} style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{s}</span>
                  ))}
                </div>
                <p style={{ fontSize: T.xs, color: INK3, lineHeight: 1.5, margin: "0 0 8px 0", fontFamily: FONT }}>{m.note}</p>
                {m.impact && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    {m.impact.map((imp, k) => (
                      <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                        <span style={{ fontSize: T.micro, flexShrink: 0, marginTop: 1 }}>
                          {imp.dir === "up" ? "📈" : imp.dir === "down" ? "📉" : "▪️"}
                        </span>
                        <span style={{ fontSize: T.micro, color: imp.dir === "up" ? GREEN : imp.dir === "down" ? RED : INK3, lineHeight: 1.4, fontFamily: FONT }}>
                          {imp.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}

// ── CAMBIO DE BASE · octubre 2026 ────────────────────────────
// Open Search y Contextual (abril-septiembre) leen data/kp_ledger.csv, via src/data/kpLedger.json (generado) y
// src/data/ledgerView.js. TODAS las metricas de evento del ledger usan el segmento "Sin DEV (copy)"
// (sjHJR3590z6j), que excluye al equipo interno (DEV). Antes salian de metricas de FullStory sin ese filtro.
// highlighted / copied = Open Search + Contextual (cs_highlight_detail + cs_highlight_cards / cs_copy). Contextual ya no se deriva
// como "total - Open Search": esa resta mezclaba superficies y heredaba al equipo.
// Para cargar un mes nuevo: node scripts/add-month.mjs (ver README). No editar estos numeros a mano.
// Los valores de reportes publicados antes de octubre 2026 pueden diferir: ver la nota en Content Engagement.
// ── MONTHLY REPORT ────────────────────────────────────────
// April 2026 data — mes completo. El comentario viejo decia "partial — through Apr 21", pero users (588) coincide con la entrada del embudo del mes completo y pillPageviews sale del ledger (mes completo).
const APRIL = {
  sessions: 1632,
  users: 584, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 588 sin segmento
  prompters: 218, // Sin DEV, reexpresado 4-nov-2026; antes 226 sin segmento
  prompts: 552,              // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 429
  avgTime: "16.31s",
  dropoff: 92,
  retention: 10.9,
  first_time: 411,        // Sin DEV — firstSeen en rango + visito /home de produccion
  returningUsers: 173,    // Sin DEV — users (584) menos nuevos (411)
  highlighted: L("2026-04", "os_highlight") + L("2026-04", "cs_highlight_detail") + L("2026-04", "cs_highlight_cards"),  // ledger os_highlight + cs_highlight_detail + cs_highlight_cards · Sin DEV (copy)
  highlightedOpenSearch: L("2026-04", "os_highlight"),  // ledger os_highlight · Sin DEV (copy)
  copied: L("2026-04", "os_copy") + L("2026-04", "cs_copy"),  // ledger os_copy + cs_copy · Sin DEV (copy)
  copiedOpenSearch: L("2026-04", "os_copy"),  // ledger os_copy · Sin DEV (copy)
  sourceClicks: L("2026-04", "os_source_panel"),  // ledger os_source_panel (solo OS) · Sin DEV (copy)
  pillPageviews: L("2026-04", "cs_queries"),  // ledger cs_queries · Sin DEV (copy)
  pillTop: "Similar projects (78)",
  pillBot: "Institutional documents (20)",
  openSearchVisits: 663,
  tourCompletion: 55,
  thumbsUp: 1,
  thumbsDown: 3,
  topCountry: "Argentina",
  topCountryCode: "AR",
  totalCountries: 34,
  countries: [
    { name: "United States (HQ)", code: "US", users: 341, pct: 58 },
    { name: "Brazil",             code: "BR", users: 37,  pct: 6  },
    { name: "Argentina",          code: "AR", users: 28,  pct: 5  },
    { name: "Colombia",           code: "CO", users: 24,  pct: 4  },
    { name: "Panama",             code: "PA", users: 19,  pct: 3  },
    { name: "Peru",               code: "PE", users: 18,  pct: 3  },
    { name: "Uruguay",            code: "UY", users: 18,  pct: 3  },
    { name: "Paraguay",           code: "PY", users: 15,  pct: 3  },
    { name: "El Salvador",        code: "SV", users: 11,  pct: 2  },
    { name: "Cayman Islands",     code: "KY", users: 10,  pct: 2  },
    { name: "Ecuador",            code: "EC", users: 8,   pct: 1  },
    { name: "Honduras",           code: "HN", users: 8,   pct: 1  },
    { name: "Chile",              code: "CL", users: 7,   pct: 1  },
    { name: "Guatemala",          code: "GT", users: 7,   pct: 1  },
    { name: "Mexico",             code: "MX", users: 7,   pct: 1  },
    { name: "Trinidad & Tobago",  code: "TT", users: 7,   pct: 1  },
    { name: "Barbados",           code: "BB", users: 6,   pct: 1  },
    { name: "Bolivia",            code: "BO", users: 6,   pct: 1  },
    { name: "Spain",              code: "ES", users: 6,   pct: 1  },
    { name: "Costa Rica",         code: "CR", users: 5,   pct: 1  },
    { name: "Jamaica",            code: "JM", users: 5,   pct: 1  },
    { name: "Belize",             code: "BZ", users: 4,   pct: 1  },
    { name: "Bahamas",            code: "BS", users: 3,   pct: 1  },
    { name: "Canada",             code: "CA", users: 3,   pct: 1  },
    { name: "Dominican Republic", code: "DO", users: 3,   pct: 1  },
    { name: "Nicaragua",          code: "NI", users: 3,   pct: 1  },
    { name: "Suriname",           code: "SR", users: 3,   pct: 1  },
    { name: "Guyana",             code: "GY", users: 1,   pct: 0  },
    { name: "Haiti",              code: "HT", users: 1,   pct: 0  },
    { name: "Switzerland",        code: "CH", users: 1,   pct: 0  },
  ],
  promptGalleryClicks: 42,
  recentSearchClicks: 21,
  newSearchClicks: 4,
  lwa: {
    visits: 154,
    uniqueUsers: 60,
    usersCreated: 5,
    lessonsStartedTotal: 56,
    lessonsStartedExecution: 40,
    lessonsStartedPCR: 16,
    edited: 11,
    completed: 11,
    avgTime: "23m 40s",
    copiesButton: 4,
    copiesCursor: 9,
    copiesCombined: 13,
    pctReviewed: 100,
  },
};

function Monthly() {
  const MONTH = "April 2026";

  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";

  // ── reusable card ──
  const MCard = (p) => <MonthMetricCard {...p} variant="april" />;

  // ── section wrapper ──
  const Section = ({ title, emoji, children }) => (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
        {emoji} {title}
      </div>
      {children}
    </div>
  );

  const Grid = ({ cols = "repeat(auto-fit, minmax(160px, 1fr))", children }) => (
    <div style={{ display: "grid", gridTemplateColumns: cols, gap: 10 }}>{children}</div>
  );

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "28px 16px 56px" }}>

      {/* Header */}
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
          <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>{MONTH}</div>
          <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"],
              ["Month", MONTH],
              ["Sessions", APRIL.sessions],
              ["Users reached", APRIL.users],
              ["New users", APRIL.first_time],
              ["Prompters", APRIL.prompters],
              ["Prompts sent", APRIL.prompts],
              ["Highlights total", APRIL.highlighted],
              ["Highlights Open Search", APRIL.highlightedOpenSearch],
              ["Highlights Contextual Search", APRIL.highlighted - APRIL.highlightedOpenSearch],
              ["Copies total", APRIL.copied],
              ["Copies Open Search", APRIL.copiedOpenSearch],
              ["Copies Contextual Search", APRIL.copied - APRIL.copiedOpenSearch],
              ["Source panel clicks", APRIL.sourceClicks],
              ["Pill pageviews", APRIL.pillPageviews],
              ["Most used pill", APRIL.pillTop],
              ["Least used pill", APRIL.pillBot],
              ["Open Search visits", APRIL.openSearchVisits],
              ["Tour completion %", APRIL.tourCompletion + "%"],
              ["Retention %", APRIL.retention != null ? APRIL.retention + "%" : ""],
              ["CSAT", "75%"],
              ["Thumbs up", APRIL.thumbsUp],
              ["Thumbs down", APRIL.thumbsDown],
              ["Prompt Gallery clicks", APRIL.promptGalleryClicks],
              ["Recent Search clicks", APRIL.recentSearchClicks],
              ["New Search clicks", APRIL.newSearchClicks],
              ["LWA visits", APRIL.lwa.visits],
              ["LWA unique users", APRIL.lwa.uniqueUsers],
              ["LWA users who created lessons", APRIL.lwa.usersCreated],
              ["LWA lessons started total", APRIL.lwa.lessonsStartedTotal],
              ["LWA lessons started Execution", APRIL.lwa.lessonsStartedExecution],
              ["LWA lessons started PCR", APRIL.lwa.lessonsStartedPCR],
              ["LWA lessons completed", APRIL.lwa.completed],
              ["LWA lessons edited", APRIL.lwa.edited],
              ["LWA avg time to save", APRIL.lwa.avgTime],
              ["LWA copies combined", APRIL.lwa.copiesCombined],
              ["LWA copies via button", APRIL.lwa.copiesButton],
              ["LWA copies via cursor", APRIL.lwa.copiesCursor],
              ["LWA % reviewed before completing", APRIL.lwa.pctReviewed + "%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `KP_Monthly_${MONTH.replace(/ /g, "_")}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2, display: "flex", alignItems: "center", gap: 6 }}
        >
          ↓ Export CSV
        </button>
      </div>

      <TopInsights month="2026-04" />

      {/* Cumulative metrics since Sep 2025 */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px", marginBottom: 24 }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to Apr 30, 2026
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: "1,357" },
            { label: "Prompters", value: "587" },
            { label: "Prompts sent", value: "2,279" },
            { label: "Avg prompts · Apr", value: "1.9" },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: "18.6%" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>
      <Section emoji="📊" title="General Usability (April)">
        <Grid>
          <MCard meta="users" label="Users reached" value={String(APRIL.users)} desc="Unique people who used KP at least once in April" accent bench={BENCH.monthly.users} />
          <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(APRIL.prompters)} desc={`${Math.round(APRIL.prompters/APRIL.users*100)}% of users reached`} accent bench={BENCH.monthly.prompters} />
          <MCard meta="firstTime" label="New users" value={String(APRIL.first_time)} desc={`First-time visitors · other ${APRIL.users - APRIL.first_time} are returning from the organic period`} />
          <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Returning users</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 6 }}>{APRIL.returningUsers}</div>
            <div style={{ fontSize: T.micro, color: INK3, marginBottom: 6, lineHeight: 1.4 }}>Already knew KP before April — first seen in an earlier month</div>
            <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D }}>{Math.round(APRIL.returningUsers/APRIL.users*100)}% of users reached</span>
          </div>
          {/* Penetration — custom card with bar */}
          <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, color: BLUE_D, marginBottom: 10 }}>{Math.round(APRIL.users/BID_TOTAL*100*10)/10}%</div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
              <div style={{ width: `${Math.round(APRIL.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
            </div>
            <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span>{APRIL.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
            </div>
            <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants who used KP this month</div>
          </div>
          <MCard meta="tourCompletion" label="% Onboarding completed" value={`${APRIL.tourCompletion}%`} desc="Users who finished the tour" bench={BENCH.monthly.tourCompletion} />
          <MCard meta="sessions" label="Sessions" value={APRIL.sessions.toLocaleString()} desc="Total for the period" bench={BENCH.monthly.sessions} />
          <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-04").toFixed(1)} s`} desc="Per page view" />
          <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-04"))} desc={`${Math.round(snapshotAt("frequent_users", "2026-04") / APRIL.users * 100)}% of users reached · ≥4 visits in 28 days`} />
          <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-04"))} desc={`${Math.round(snapshotAt("power_users", "2026-04") / APRIL.users * 100)}% of users reached · ≥8 visits in 28 days`} />
          <MCard meta="csat" label="CSAT — Customer Satisfaction Score" value="75%" desc="out of 5 responses" />
        </Grid>

      </Section>

      {/* Compact geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px", marginTop: 10 }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {APRIL.users.toLocaleString()} users · {APRIL.totalCountries} countries
        </div>
        {/* HQ bar — full width */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>340 · 58%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: "58%", height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        {/* All regional countries — 3 columns */}
        {(() => {
          const regional = APRIL.countries.filter(c => c.code !== "US");
          const maxUsers = regional[0].users;
          const flag = (code) => [...code.toUpperCase()].map(ch => String.fromCodePoint(ch.charCodeAt(0) + 127397)).join("");
          return (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 16px" }}>
              {regional.map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
                  <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                      <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                      <span style={{ fontSize: T.micro, color: INK3, flexShrink: 0, marginLeft: 4, fontVariantNumeric: "tabular-nums" }}>{c.users}</span>
                    </div>
                    <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                      <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%",
                        background: c.users >= 100 ? BLUE_DEEP : c.users >= 40 ? BLUE_D : c.users >= 15 ? BLUE : BLUE_SOFT,
                        borderRadius: R.pill }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          Country data reflects session location by IP. Users who accessed the platform from multiple countries within the period may appear in more than one country.
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "24px 0" }} />

      <Section emoji="🔍" title="Contextual Search (April)">
        <Grid cols="repeat(auto-fit, minmax(200px, 1fr))">
          <MCard meta="pillPageviews" label="Queries (pill views)" value={String(APRIL.pillPageviews)} desc="Total visits across all contextual search pills" accent bench={BENCH.monthly.pillPageviews} />
          <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-04"))} desc="People who opened at least one knowledge category · from the ledger" />
          <MCard label="Most used pill — Similar projects" value="56" desc="interactions" small bench={BENCH.monthly.pillTop} />
          <MCard label={<>Least used pill —<br/>Institutional docs</>} value="20" desc="interactions" small bench={BENCH.monthly.pillBot} />
        </Grid>
      </Section>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "24px 0" }} />

      <Section emoji="🤖" title="Knowledge Assistant — Open Search (April)">
        <Grid>
          <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(APRIL.prompters)} desc={`${Math.round(APRIL.prompters/APRIL.users*100)}% of users reached`} accent bench={BENCH.monthly.prompters} />
          <MCard meta="prompts" label="Prompts sent" value={String(APRIL.prompts)} desc="Median: 1 per prompter" accent bench={BENCH.monthly.prompts} />
          <MCard meta="sourceClicks" label="Source panel clicks" value={String(APRIL.sourceClicks)} desc="Clicks on source panel" />
          <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Response Feedback</div>
            <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
              <div>
                <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, letterSpacing: "-0.03em", lineHeight: 1 }}>👍 {APRIL.thumbsUp}</div>
              </div>
              <div>
                <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, letterSpacing: "-0.03em", lineHeight: 1 }}>👎 {APRIL.thumbsDown}</div>
              </div>
            </div>
            <div style={{ fontSize: T.micro, color: INK3, marginTop: 8 }}>AI responses rated by users</div>
          </div>
          <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(APRIL.promptGalleryClicks)} />
          <MCard meta="recentSearch" label="Recent Search clicks" value={String(APRIL.recentSearchClicks)} />
          <MCard meta="newSearch" label="New Search clicks" value={String(APRIL.newSearchClicks)} />
        </Grid>
      </Section>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "24px 0" }} />

      {/* ── CONTENT ENGAGEMENT ── */}
      <Section emoji="📄" title="Content Engagement (April)">
      <ContentEngagementCard
        rows={engagementRows("2026-04")}
        note={"Downloads tracking began in June."}
      />
      </Section>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "24px 0" }} />

      {/* ── LWA ── */}
      <Section emoji="📝" title="Lessons Writing Assistant — LWA (April)">

        {/* Context block */}
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "12px 16px", marginBottom: 14 }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 6 }}>Context — Q1 2026 Institutional baseline</div>
          <p style={{ fontSize: T.sm, color: BLUE_D, lineHeight: 1.6, margin: 0 }}>
            During Q1 2026, <strong>784 lessons</strong> were created across <strong>452 operations</strong> registered in the Client Portal — independent of the KP platform. This provides important context: LWA usage within KP represents an emerging channel alongside existing institutional lesson-creation practices.
          </p>
        </div>
        <Grid cols="repeat(auto-fit, minmax(150px, 1fr))">
          <MCard label="LWA visits" value={String(APRIL.lwa.visits)} accent />
          <MCard label="Unique users" value={String(APRIL.lwa.uniqueUsers)} accent />
        </Grid>

        <div style={{ fontSize: T.micro, color: INK3, marginBottom: 10, marginTop: 16, fontStyle: "italic" }}>Usage & Completion</div>
        <Grid cols="repeat(auto-fit, minmax(150px, 1fr))">
          <MCard label="Users who created lessons" value={String(APRIL.lwa.usersCreated)} />
          <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Lessons started</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{APRIL.lwa.lessonsStartedTotal}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{APRIL.lwa.lessonsStartedExecution} Execution</span>
              <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BG, color: INK3, fontWeight: 500 }}>{APRIL.lwa.lessonsStartedPCR} PCR</span>
            </div>
          </div>
          <MCard label="Lessons completed" value={String(APRIL.lwa.completed)} desc="Clicked 'Complete lesson'" accent />
          <MCard label="% Reviewed before completing" value={`${APRIL.lwa.pctReviewed}%`} desc="Quality: with prior edits" />
        </Grid>

        <div style={{ fontSize: T.micro, color: INK3, marginBottom: 10, marginTop: 16, fontStyle: "italic" }}>Effort & Perceived value</div>
        <Grid cols="repeat(auto-fit, minmax(160px, 1fr))">
          <MCard label="Avg. time to save" value={APRIL.lwa.avgTime} small desc="From first click to final save" />
          <MCard label="Lessons edited" value={String(APRIL.lwa.edited)} desc="In unique sessions" />
          <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Combined copies</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{APRIL.lwa.copiesCombined}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{APRIL.lwa.copiesButton} via button</span>
              <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BG, color: INK3, fontWeight: 500 }}>{APRIL.lwa.copiesCursor} via cursor</span>
            </div>
          </div>
        </Grid>
      </Section>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <FunnelSection f={FUNNELS.april} />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "24px 0" }} />

      {/* Signal */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", borderLeft: `3px solid ${BLUE}` }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Prompt engagement
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          Most prompters sent a single prompt in April (median: 1). A smaller group is developing recurring use. Watch the share of repeat prompters as the key stickiness indicator in coming months.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — LWA quality
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: 0, fontFamily: FONT }}>
          100% of lessons were reviewed before completion in April — up from 3% in March. Average time to save dropped to 23m 40s, suggesting users are getting more efficient with the tool while maintaining quality.
        </p>
      </div>

    </div>
  );
}

// ── MAY 2026 DATA ─────────────────────────────────────────
// Partial — May 31, 2026
const MAY = {
  sessions: 1052,
  users: 344, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 363 sin segmento
  first_time: 175,        // Sin DEV — firstSeen en rango + visito /home de produccion
  prompters: 123, // Sin DEV, reexpresado 4-nov-2026; antes 133 sin segmento
  prompts: 456,              // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 625
  avgTime: "20.2s",
  dropoff: 87,
  retention: 16,
  returningUsers: 169,    // Sin DEV — users (344) menos nuevos (175)
  highlighted: L("2026-05", "os_highlight") + L("2026-05", "cs_highlight_detail") + L("2026-05", "cs_highlight_cards"),  // ledger os_highlight + cs_highlight_detail + cs_highlight_cards · Sin DEV (copy)
  highlightedOpenSearch: L("2026-05", "os_highlight"),  // ledger os_highlight · Sin DEV (copy)
  copied: L("2026-05", "os_copy") + L("2026-05", "cs_copy"),  // ledger os_copy + cs_copy · Sin DEV (copy)
  copiedOpenSearch: L("2026-05", "os_copy"),  // ledger os_copy = 58 · Sin DEV (copy). Con el equipo daba 99; antes del 2026-09-25 decia 411, imposible (mayor que copied)
  sourceClicks: L("2026-05", "os_source_panel"),  // ledger os_source_panel (solo OS) · Sin DEV (copy)
  pillPageviews: L("2026-05", "cs_queries"),  // ledger cs_queries · Sin DEV (copy)
  pillTop: "Similar Projects (40)",
  pillBot: "Literature (10)",
  openSearchVisits: 144,
  tourCompletion: 52,
  csat: "82.4%",
  thumbsUp: 1,
  thumbsDown: 2,
  promptGalleryClicks: 17,
  recentSearchClicks: 10,
  newSearchClicks: 17,
  totalCountries: 27,
  lwa: {
    visits: 98,
    uniqueUsers: 37,
    usersCreated: 8,
    lessonsStartedTotal: 44,
    lessonsStartedExecution: 36,
    lessonsStartedPCR: 8,
    edited: 4,
    completed: 17,
    avgTime: "4m 55s",
    copiesButton: 1,
    copiesCursor: 11,
    copiesCombined: 12,
    pctReviewed: 24,
  },
  countries: [
    { name: "United States (HQ)", code: "US", users: 194, pct: 53 },
    { name: "Colombia",           code: "CO", users: 35,  pct: 10 },
    { name: "Brazil",             code: "BR", users: 20,  pct: 6  },
    { name: "Argentina",          code: "AR", users: 15,  pct: 4  },
    { name: "Panama",             code: "PA", users: 12,  pct: 3  },
    { name: "Peru",               code: "PE", users: 11,  pct: 3  },
    { name: "Costa Rica",         code: "CR", users: 9,   pct: 2  },
    { name: "El Salvador",        code: "SV", users: 9,   pct: 2  },
    { name: "Paraguay",           code: "PY", users: 9,   pct: 2  },
    { name: "Nicaragua",          code: "NI", users: 7,   pct: 2  },
    { name: "Barbados",           code: "BB", users: 6,   pct: 2  },
    { name: "Uruguay",            code: "UY", users: 6,   pct: 2  },
    { name: "Bolivia",            code: "BO", users: 4,   pct: 1  },
    { name: "Cayman Islands",     code: "KY", users: 4,   pct: 1  },
    { name: "Ecuador",            code: "EC", users: 4,   pct: 1  },
    { name: "Mexico",             code: "MX", users: 4,   pct: 1  },
    { name: "Belize",             code: "BZ", users: 3,   pct: 1  },
    { name: "Chile",              code: "CL", users: 3,   pct: 1  },
    { name: "Guatemala",          code: "GT", users: 3,   pct: 1  },
    { name: "Spain",              code: "ES", users: 3,   pct: 1  },
    { name: "Trinidad & Tobago",  code: "TT", users: 3,   pct: 1  },
    { name: "Bahamas",            code: "BS", users: 2,   pct: 1  },
    { name: "Dominican Republic", code: "DO", users: 2,   pct: 1  },
    { name: "Honduras",           code: "HN", users: 2,   pct: 1  },
    { name: "Guyana",             code: "GY", users: 1,   pct: 0  },
    { name: "Haiti",              code: "HT", users: 1,   pct: 0  },
    { name: "Jamaica",            code: "JM", users: 1,   pct: 0  },
  ],
};

// ── MAY MONTHLY VIEW ──────────────────────────────────────
function MayMonthly() {
  const MONTH = "May 2026";
  const [showAllCountries, setShowAllCountries] = useState(false);

  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";

  const MCard = MonthMetricCard;

  const regional = MAY.countries.filter(c => c.code !== "US");
  const usData = MAY.countries.find(c => c.code === "US");
  const maxUsers = regional[0].users;
  const outsideHQ = MAY.users - usData.users;

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
          <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>{MONTH}</div>
          <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"],
              ["Month", MONTH],
              ["Sessions", MAY.sessions],
              ["Users reached", MAY.users],
              ["New users", MAY.first_time],
              ["Prompters", MAY.prompters],
              ["Prompts sent", MAY.prompts ?? ""],
              ["Highlights total", MAY.highlighted],
              ["Highlights Open Search", MAY.highlightedOpenSearch],
              ["Highlights Contextual Search", MAY.highlighted - MAY.highlightedOpenSearch],
              ["Copies total", MAY.copied],
              ["Copies Open Search", MAY.copiedOpenSearch],
              ["Copies Contextual Search", MAY.copied - MAY.copiedOpenSearch],
              ["Source panel clicks", MAY.sourceClicks],
              ["Pill pageviews", MAY.pillPageviews],
              ["Most used pill", MAY.pillTop],
              ["Least used pill", MAY.pillBot],
              ["Open Search visits", MAY.openSearchVisits],
              ["Tour completion %", MAY.tourCompletion + "%"],
              ["Retention %", MAY.retention != null ? MAY.retention + "%" : ""],
              ["Thumbs up", MAY.thumbsUp],
              ["Thumbs down", MAY.thumbsDown],
              ["Prompt Gallery clicks", MAY.promptGalleryClicks],
              ["Recent Search clicks", MAY.recentSearchClicks],
              ["New Search clicks", MAY.newSearchClicks],
              ["LWA visits", MAY.lwa.visits],
              ["LWA unique users", MAY.lwa.uniqueUsers],
              ["LWA users who created lessons", MAY.lwa.usersCreated],
              ["LWA lessons started total", MAY.lwa.lessonsStartedTotal],
              ["LWA lessons started Execution", MAY.lwa.lessonsStartedExecution],
              ["LWA lessons started PCR", MAY.lwa.lessonsStartedPCR],
              ["LWA lessons completed", MAY.lwa.completed],
              ["LWA lessons edited", MAY.lwa.edited],
              ["LWA avg time to save", MAY.lwa.avgTime],
              ["LWA copies combined", MAY.lwa.copiesCombined],
              ["LWA copies via button", MAY.lwa.copiesButton],
              ["LWA copies via cursor", MAY.lwa.copiesCursor],
              ["LWA % reviewed before completing", MAY.lwa.pctReviewed + "%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_May_2026.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2, display: "flex", alignItems: "center", gap: 6 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-05" />

      {/* Cumulative totals */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to Jun 1, 2026
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: "1,574" },
            { label: "Prompters", value: "673" },
            { label: "Prompts sent", value: "2,904" },
            { label: "Avg prompts · May", value: "4.7" },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: "21.6%" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      <LaunchTimeline />

      {/* ── GENERAL USABILITY ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, marginTop: 8 }}>📊 General Usability (May)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="users" label="Users reached" value={String(MAY.users)} desc="Unique people who used KP at least once in May" accent bench={BENCH.monthly.users} momentum={APRIL.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(MAY.prompters)} desc={`${Math.round(MAY.prompters/MAY.users*100)}% of users reached`} accent momentum={APRIL.prompters} />
        <MCard meta="firstTime" label="New users" value={String(MAY.first_time)} desc={`First-time visitors · other ${MAY.users - MAY.first_time} are returning from prior months`} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Returning users</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 6 }}>{MAY.returningUsers}</div>
          <div style={{ fontSize: T.micro, color: INK3, marginBottom: 6, lineHeight: 1.4 }}>Already knew KP before May — first seen in an earlier month</div>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D }}>{Math.round(MAY.returningUsers/MAY.users*100)}% of users reached</span>
        </div>
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(MAY.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(MAY.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{MAY.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants who used KP this month</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${MAY.tourCompletion}%`} desc="Users who finished the tour" bench={BENCH.monthly.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={MAY.sessions.toLocaleString()} desc="Total for the period" bench={BENCH.monthly.sessions} momentum={APRIL.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-05").toFixed(1)} s`} desc="Per page view" />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-05"))} desc={`${Math.round(snapshotAt("frequent_users", "2026-05") / MAY.users * 100)}% of users reached · ≥4 visits in 28 days`} momentum={snapshotAt("frequent_users", "2026-04")} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-05"))} desc={`${Math.round(snapshotAt("power_users", "2026-05") / MAY.users * 100)}% of users reached · ≥8 visits in 28 days`} momentum={snapshotAt("power_users", "2026-04")} />
      </div>

      {/* CSAT block */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6 }}>CSAT — Customer Satisfaction Score</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1 }}>76.5%</div>
            <div style={{ fontSize: T.xs, color: INK3, marginTop: 4 }}>17 responses · May 2026</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ padding: "8px 12px", background: GREEN_L, border: `1px solid ${GREEN_M}`, borderRadius: R.md, fontSize: T.xs, color: GREEN_INK }}>
            👍 <strong>Most valued:</strong> "Found quickly · Content clear · Simple and smooth · Useful for work" — most repeated combo on 5★ responses
          </div>
          <div style={{ padding: "8px 12px", background: RED_L, border: `1px solid ${RED_M}`, borderRadius: R.md, fontSize: T.xs, color: RED_INK }}>
            👎 <strong>Least valued:</strong> "Didn't find what I needed" · "Experience felt slow" · "I cannot search" — points to <strong>search relevance/discoverability</strong>, not technical errors
          </div>
        </div>
      </div>

      {/* Geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {MAY.users.toLocaleString()} users · {MAY.totalCountries} countries
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usData.pct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usData.pct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => {
            const aprUsers = { CO: 24 }[c.code];
            const diff = aprUsers != null ? c.users - aprUsers : null;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
                <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2, alignItems: "center" }}>
                    <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                      {diff != null && (
                        <span style={{ fontSize: T.micro, fontWeight: 600, padding: "1px 5px", borderRadius: R.pill, background: diff >= 0 ? GREEN_L : RED_L, color: diff >= 0 ? GREEN : RED }}>
                          {diff >= 0 ? "+" : ""}{diff}
                        </span>
                      )}
                      <span style={{ fontSize: T.micro, color: INK3, marginLeft: 4 }}>{c.users}</span>
                    </span>
                  </div>
                  <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                    <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 15 ? BLUE_DEEP : c.users >= 8 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.pill, cursor: "pointer", background: SURF, color: BLUE_D }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          Country data reflects session location by IP. Users who accessed the platform from multiple countries within the period may appear in more than one country. Green badge shows change vs April for Colombia — country roadshow held in May.
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTEXTUAL SEARCH ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔍 Contextual Search (May)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(MAY.pillPageviews)} desc="Total visits across all contextual search pills" accent bench={BENCH.monthly.pillPageviews} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-05"))} desc="People who opened at least one knowledge category · from the ledger" momentum={snapshotAt("cs_category_users", "2026-04")} />
        <MCard label="Most used pill — Similar Projects" value="40" desc="interactions" small bench={BENCH.monthly.pillTop} />
        <MCard label={<>Least used pill —<br/>Literature</>} value="10" desc="interactions" small bench={BENCH.monthly.pillBot} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── KNOWLEDGE ASSISTANT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🤖 Knowledge Assistant — Open Search (May)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(MAY.prompters)} desc={`${Math.round(MAY.prompters/MAY.users*100)}% of users reached`} accent momentum={APRIL.prompters} />
        <MCard meta="prompts" label="Prompts sent" value={MAY.prompts != null ? String(MAY.prompts) : null} desc="Median: 1 per prompter" accent momentum={MAY.prompts ? APRIL.prompts : null} />
        <MCard meta="latency" label="Latency" value="1m 02s" desc="Avg response time in Open Search" small />
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(MAY.sourceClicks)} desc="Clicks on source panel" momentum={APRIL.sourceClicks} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Response Feedback</div>
          <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, letterSpacing: "-0.03em", lineHeight: 1 }}>👍 {MAY.thumbsUp}</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, letterSpacing: "-0.03em", lineHeight: 1 }}>👎 {MAY.thumbsDown}</div>
          </div>
          <div style={{ fontSize: T.micro, color: INK3, marginTop: 8 }}>AI responses rated by users</div>
        </div>
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(MAY.promptGalleryClicks)} momentum={APRIL.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(MAY.recentSearchClicks)} momentum={APRIL.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(MAY.newSearchClicks)} momentum={APRIL.newSearchClicks} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTENT ENGAGEMENT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📄 Content Engagement (May)</div>
      <ContentEngagementCard
        rows={engagementRows("2026-05")}
        note={"Downloads tracking began in June."}
      />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── LWA ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📝 Lessons Writing Assistant — LWA (May)</div>

      {/* Context block */}
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "12px 16px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 6 }}>Context — Q1 2026 Institutional baseline</div>
        <p style={{ fontSize: T.sm, color: BLUE_D, lineHeight: 1.6, margin: 0 }}>
          During Q1 2026, <strong>784 lessons</strong> were created across <strong>452 operations</strong> registered in the Client Portal — independent of the KP platform. This provides important context: LWA usage within KP represents an emerging channel alongside existing institutional lesson-creation practices.
        </p>
      </div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Adoption</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <MCard label="LWA visits" value={String(MAY.lwa.visits)} accent />
        <MCard label="Unique users" value={String(MAY.lwa.uniqueUsers)} accent />
      </div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Usage & Completion</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <MCard label="Users who created lessons" value={String(MAY.lwa.usersCreated)} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Lessons started</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{MAY.lwa.lessonsStartedTotal}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{MAY.lwa.lessonsStartedExecution} Execution</span>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BG, color: INK3, fontWeight: 500 }}>{MAY.lwa.lessonsStartedPCR} PCR</span>
          </div>
        </div>
        <MCard label="Lessons completed" value={String(MAY.lwa.completed)} desc="Clicked 'Complete lesson'" accent />
        <MCard label="% Reviewed before completing" value={`${MAY.lwa.pctReviewed}%`} desc="Quality: with prior edits" />
      </div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Effort & Perceived value</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard label="Avg. time to save" value={MAY.lwa.avgTime} small desc="From first click to final save" />
        <MCard label="Lessons edited" value={String(MAY.lwa.edited)} desc="In unique sessions" />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Combined copies</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{MAY.lwa.copiesCombined}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{MAY.lwa.copiesButton} via button</span>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BG, color: INK3, fontWeight: 500 }}>{MAY.lwa.copiesCursor} via cursor</span>
          </div>
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <FunnelSection f={FUNNELS.may} />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* Signal */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", borderLeft: `3px solid ${BLUE}` }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Pill engagement
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          Similar Projects returned as the most accessed pill in May with 40 interactions, after Lessons Learned briefly led in an earlier period. Literature appeared as the least used pill for the first time — a broader distribution of content categories signals growing platform exploration.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — LWA efficiency
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: 0, fontFamily: FONT }}>
          Average time to save a lesson dropped sharply to 4m 55s in May (from 23m 40s in April), while completions rose to 17. Users are getting faster with the tool.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginTop: 16, marginBottom: 8 }}>
          Signal — Country roadshow effect
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: 0, fontFamily: FONT }}>
          Colombia held a country roadshow in May, and its user count rose to 35 (+11 vs April's 24) — the clearest country-level lift of the month. This pattern will be worth tracking as other countries hold their own roadshows in subsequent months.
        </p>
      </div>

    </div>
  );
}

// ── JUNE 2026 DATA ────────────────────────────────────────
// Final — June 2026
const JUNE = {
  sessions: 1019,
  users: 360, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 379 sin segmento
  first_time: 202,        // Sin DEV — firstSeen en rango + visito /home de produccion
  prompters: 151, // Sin DEV, reexpresado 4-nov-2026; antes 160 sin segmento
  prompts: 542,              // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 1025
  avgTime: "20.37s",
  dropoff: 86,
  returningUsers: 158,    // Sin DEV — users (360) menos nuevos (202)
  highlighted: L("2026-06", "os_highlight") + L("2026-06", "cs_highlight_detail") + L("2026-06", "cs_highlight_cards"),  // ledger os_highlight + cs_highlight_detail + cs_highlight_cards · Sin DEV (copy)
  highlightedOpenSearch: L("2026-06", "os_highlight"),  // ledger os_highlight · Sin DEV (copy)
  copied: L("2026-06", "os_copy") + L("2026-06", "cs_copy"),  // ledger os_copy + cs_copy · Sin DEV (copy)
  copiedOpenSearch: L("2026-06", "os_copy"),  // ledger os_copy · Sin DEV (copy)
  sourceClicks: L("2026-06", "os_source_panel"),  // ledger os_source_panel (solo OS) · Sin DEV (copy)
  pillPageviews: L("2026-06", "cs_queries"),  // ledger cs_queries · Sin DEV (copy)
  pillTop: "Similar Projects (85)",
  pillBot: "Data (27)",
  openSearchVisits: 342,
  tourCompletion: 44,
  thumbsUp: 0,
  thumbsDown: 1,
  promptGalleryClicks: 30,
  recentSearchClicks: 13,
  newSearchClicks: 1,
  totalCountries: 29,
  lwa: {
    visits: 22,
    uniqueUsers: 14,
    usersCreated: 0,
    lessonsStartedTotal: 6,
    lessonsStartedExecution: 5,
    lessonsStartedPCR: 1,
    edited: 0,
    completed: 0,
    avgTime: "—",
    copiesButton: 0,
    copiesCursor: 0,
    copiesCombined: 0,
    pctReviewed: 0,
  },
  countries: [
    { name: "United States (HQ)", code: "US", users: 174, pct: 46 },
    { name: "Brazil",             code: "BR", users: 74,  pct: 20 },
    { name: "Costa Rica",         code: "CR", users: 23,  pct: 6  },
    { name: "Colombia",           code: "CO", users: 17,  pct: 4  },
    { name: "Uruguay",            code: "UY", users: 16,  pct: 4  },
    { name: "Argentina",          code: "AR", users: 15,  pct: 4  },
    { name: "Panama",             code: "PA", users: 10,  pct: 3  },
    { name: "Barbados",           code: "BB", users: 7,   pct: 2  },
    { name: "Dominican Republic", code: "DO", users: 6,   pct: 2  },
    { name: "Ecuador",            code: "EC", users: 5,   pct: 1  },
    { name: "Spain",              code: "ES", users: 4,   pct: 1  },
    { name: "Honduras",           code: "HN", users: 4,   pct: 1  },
    { name: "Mexico",             code: "MX", users: 4,   pct: 1  },
    { name: "Bolivia",            code: "BO", users: 3,   pct: 1  },
    { name: "Paraguay",           code: "PY", users: 3,   pct: 1  },
    { name: "Peru",               code: "PE", users: 3,   pct: 1  },
    { name: "Trinidad & Tobago",  code: "TT", users: 3,   pct: 1  },
    { name: "Bahamas",            code: "BS", users: 2,   pct: 1  },
    { name: "Belize",             code: "BZ", users: 2,   pct: 1  },
    { name: "Cayman Islands",     code: "KY", users: 2,   pct: 1  },
    { name: "Chile",              code: "CL", users: 2,   pct: 1  },
    { name: "El Salvador",        code: "SV", users: 2,   pct: 1  },
    { name: "France",             code: "FR", users: 2,   pct: 1  },
    { name: "Guatemala",          code: "GT", users: 2,   pct: 1  },
    { name: "Jamaica",            code: "JM", users: 2,   pct: 1  },
    { name: "United Kingdom",     code: "GB", users: 2,   pct: 1  },
    { name: "Haiti",              code: "HT", users: 1,   pct: 0  },
    { name: "Saint Martin",       code: "MF", users: 1,   pct: 0  },
    { name: "Suriname",           code: "SR", users: 1,   pct: 0  },
  ],
};

// ── JUNE MONTHLY VIEW ─────────────────────────────────────
function JuneMonthly() {
  const MONTH = "June 2026";
  const [showAllCountries, setShowAllCountries] = useState(false);
  const SIGNAL_STYLE = { fontSize: T.md, color: INK2, lineHeight: 1.6, margin: 0, fontFamily: FONT };
  const SIGNAL_STYLE_MB = { fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT };

  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";

  const MCard = MonthMetricCard;

  const regional = JUNE.countries.filter(c => c.code !== "US");
  const usData = JUNE.countries.find(c => c.code === "US");
  const maxUsers = regional[0].users;

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
          <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>{MONTH}</div>
          <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"],
              ["Month", MONTH],
              ["Sessions", JUNE.sessions],
              ["Users reached", JUNE.users],
              ["New users", JUNE.first_time],
              ["Prompters", JUNE.prompters],
              ["Prompts sent", JUNE.prompts ?? ""],
              ["Highlights total", JUNE.highlighted],
              ["Highlights Open Search", JUNE.highlightedOpenSearch],
              ["Highlights Contextual Search", JUNE.highlighted - JUNE.highlightedOpenSearch],
              ["Copies total", JUNE.copied],
              ["Copies Open Search", JUNE.copiedOpenSearch],
              ["Copies Contextual Search", JUNE.copied - JUNE.copiedOpenSearch],
              ["Source panel clicks", JUNE.sourceClicks],
              ["Pill pageviews", JUNE.pillPageviews],
              ["Most used pill", JUNE.pillTop],
              ["Least used pill", JUNE.pillBot],
              ["Open Search visits", JUNE.openSearchVisits],
              ["Tour completion %", JUNE.tourCompletion + "%"],
              ["Returning users", JUNE.returningUsers],
              ["Thumbs up", JUNE.thumbsUp],
              ["Thumbs down", JUNE.thumbsDown],
              ["Prompt Gallery clicks", JUNE.promptGalleryClicks],
              ["Recent Search clicks", JUNE.recentSearchClicks],
              ["New Search clicks", JUNE.newSearchClicks],
              ["LWA visits", JUNE.lwa.visits],
              ["LWA unique users", JUNE.lwa.uniqueUsers],
              ["LWA users who created lessons", JUNE.lwa.usersCreated],
              ["LWA lessons started total", JUNE.lwa.lessonsStartedTotal],
              ["LWA lessons started Execution", JUNE.lwa.lessonsStartedExecution],
              ["LWA lessons started PCR", JUNE.lwa.lessonsStartedPCR],
              ["LWA lessons completed", JUNE.lwa.completed],
              ["LWA lessons edited", JUNE.lwa.edited],
              ["LWA avg time to save", JUNE.lwa.avgTime],
              ["LWA copies combined", JUNE.lwa.copiesCombined],
              ["LWA % reviewed before completing", JUNE.lwa.pctReviewed + "%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_June_2026.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2, display: "flex", alignItems: "center", gap: 6 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-06" />

      {/* Cumulative totals */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to Jun 30, 2026
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: "1,734" },
            { label: "Prompters", value: "746" },
            { label: "Prompts sent", value: "3,929" },
            { label: "Avg prompts · Jun", value: "6.4" },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: "23.8%" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      <LaunchTimeline />

      {/* ── GENERAL USABILITY ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, marginTop: 8 }}>📊 General Usability (June)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="users" label="Users reached" value={String(JUNE.users)} desc="Unique people who used KP at least once in June" accent bench={BENCH.monthly.users} momentum={MAY.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(JUNE.prompters)} desc={`${Math.round(JUNE.prompters/JUNE.users*100)}% of users reached`} accent momentum={MAY.prompters} />
        <MCard meta="firstTime" label="New users" value={String(JUNE.first_time)} desc={`First-time visitors · other ${JUNE.users - JUNE.first_time} are returning from prior months`} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Returning users</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 6 }}>{JUNE.returningUsers}</div>
          <div style={{ fontSize: T.micro, color: INK3, marginBottom: 6, lineHeight: 1.4 }}>Already knew KP before June — first seen in an earlier month</div>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D }}>{Math.round(JUNE.returningUsers/JUNE.users*100)}% of users reached</span>
        </div>
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(JUNE.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(JUNE.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{JUNE.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants who used KP this month</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${JUNE.tourCompletion}%`} desc="Users who finished the tour" bench={BENCH.monthly.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={JUNE.sessions.toLocaleString()} desc="Total for the period" bench={BENCH.monthly.sessions} momentum={MAY.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-06").toFixed(1)} s`} desc="Per page view" />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-06"))} desc={`${Math.round(snapshotAt("frequent_users", "2026-06") / JUNE.users * 100)}% of users reached · ≥4 visits in 28 days`} momentum={snapshotAt("frequent_users", "2026-05")} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-06"))} desc={`${Math.round(snapshotAt("power_users", "2026-06") / JUNE.users * 100)}% of users reached · ≥8 visits in 28 days`} momentum={snapshotAt("power_users", "2026-05")} />
      </div>

      {/* CSAT block */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6 }}>CSAT — Customer Satisfaction Score</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1 }}>58.3%</div>
          <div style={{ fontSize: T.xs, color: INK3, marginTop: 4, display: "flex", alignItems: "center", gap: 8 }}>
            <span>12 responses · June 2026</span>
            <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: RED_L, color: RED }}>↓ 18.2pp vs May</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ padding: "8px 12px", background: GREEN_L, border: `1px solid ${GREEN_M}`, borderRadius: R.md, fontSize: T.xs, color: GREEN_INK }}>
            👍 <strong>Most valued:</strong> same pattern as May — "Found quickly · Content clear · Simple and smooth · Useful for work" on 5★ responses
          </div>
          <div style={{ padding: "8px 12px", background: RED_L, border: `1px solid ${RED_M}`, borderRadius: R.md, fontSize: T.xs, color: RED_INK }}>
            👎 <strong>Least valued — technical failures, not UX:</strong> frequent crashes requiring restart, API connection issue, authorization failure, and a specific <strong>400 error on TC RG-T4150</strong>. Two additional comments on content clarity and not finding what was needed.
          </div>
          <div style={{ padding: "8px 12px", background: AMBER_L, border: `1px solid ${AMBER_M}`, borderRadius: R.md, fontSize: T.xs, color: AMBER_INK }}>
            ⚠ <strong>Recommendation:</strong> log the 400 error / TC RG-T4150 as a separate technical ticket — it is not general product feedback and should not be treated as a UX signal.
          </div>
        </div>
      </div>

      {/* Geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {JUNE.users.toLocaleString()} users · {JUNE.totalCountries} countries
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usData.pct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usData.pct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => {
            const mayUsers = { BR: 20, CR: 9, PA: 12, CO: 35 }[c.code];
            const diff = mayUsers != null ? c.users - mayUsers : null;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
                <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2, alignItems: "center" }}>
                    <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                      {diff != null && (
                        <span style={{ fontSize: T.micro, fontWeight: 600, padding: "1px 5px", borderRadius: R.pill, background: diff >= 0 ? GREEN_L : RED_L, color: diff >= 0 ? GREEN : RED }}>
                          {diff >= 0 ? "+" : ""}{diff}
                        </span>
                      )}
                      <span style={{ fontSize: T.micro, color: INK3, marginLeft: 4 }}>{c.users}</span>
                    </span>
                  </div>
                  <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                    <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 30 ? BLUE_DEEP : c.users >= 10 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.pill, cursor: "pointer", background: SURF, color: BLUE_D }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          Country data reflects session location by IP. Users who accessed the platform from multiple countries within the period may appear in more than one country. Green/red badges show change vs May for Brazil, Costa Rica, and Panama (June roadshows) and Colombia (May roadshow, now normalizing).
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTEXTUAL SEARCH ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔍 Contextual Search (June)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(JUNE.pillPageviews)} desc="Total visits across all contextual search pills" accent bench={BENCH.monthly.pillPageviews} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-06"))} desc="People who opened at least one knowledge category · from the ledger" momentum={snapshotAt("cs_category_users", "2026-05")} />
        <MCard label="Most used pill — Similar Projects" value="82" desc="interactions" small bench={BENCH.monthly.pillTop} />
        <MCard label={<>Least used pill —<br/>Data</>} value="27" desc="interactions" small bench={BENCH.monthly.pillBot} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── KNOWLEDGE ASSISTANT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🤖 Knowledge Assistant — Open Search (June)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(JUNE.prompters)} desc={`${Math.round(JUNE.prompters/JUNE.users*100)}% of users reached`} accent momentum={MAY.prompters} />
        <MCard meta="prompts" label="Prompts sent" value={JUNE.prompts != null ? String(JUNE.prompts) : null} desc="Median: 1 per prompter" accent momentum={JUNE.prompts ? MAY.prompts : null} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Latency</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 6 }}>37s</div>
          <div style={{ fontSize: T.micro, color: INK3, lineHeight: 1.4, marginBottom: 6 }}>Avg response time in Open Search</div>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: GREEN_L, color: GREEN }}>
            ↓40% vs last month (1m 02s)
          </span>
        </div>
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(JUNE.sourceClicks)} desc="Clicks on source panel" momentum={MAY.sourceClicks} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Response Feedback</div>
          <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, letterSpacing: "-0.03em", lineHeight: 1 }}>👍 {JUNE.thumbsUp}</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, letterSpacing: "-0.03em", lineHeight: 1 }}>👎 {JUNE.thumbsDown}</div>
          </div>
          <div style={{ fontSize: T.micro, color: INK3, marginTop: 8 }}>AI responses rated by users</div>
        </div>
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(JUNE.promptGalleryClicks)} momentum={MAY.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(JUNE.recentSearchClicks)} momentum={MAY.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(JUNE.newSearchClicks)} momentum={MAY.newSearchClicks} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTENT ENGAGEMENT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📄 Content Engagement (June)</div>
      <ContentEngagementCard
        rows={engagementRows("2026-06", 7)}
        note={"Downloads: 5 Word · 2 Excel."}
      />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── LWA ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📝 Lessons Writing Assistant — LWA (June)</div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Adoption</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <MCard label="LWA visits" value={String(JUNE.lwa.visits)} accent />
        <MCard label="Unique users" value={String(JUNE.lwa.uniqueUsers)} accent />
      </div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Usage & Completion</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <MCard label="Users who created lessons" value={String(JUNE.lwa.usersCreated)} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Lessons started</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{JUNE.lwa.lessonsStartedTotal}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{JUNE.lwa.lessonsStartedExecution} Execution</span>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BG, color: INK3, fontWeight: 500 }}>{JUNE.lwa.lessonsStartedPCR} PCR</span>
          </div>
        </div>
        <MCard label="Lessons completed" value={String(JUNE.lwa.completed)} desc="Clicked 'Complete lesson'" accent />
        <MCard label="% Reviewed before completing" value={`${JUNE.lwa.pctReviewed}%`} desc="Quality: with prior edits" />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <FunnelSection f={FUNNELS.june} />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* Signal */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", borderLeft: `3px solid ${BLUE}` }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Geographic shift
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          Brazil, Costa Rica, and Panama held country roadshows in June. Brazil surged to 74 users (+54 vs May) and Costa Rica jumped to 23 (+14) — a clear roadshow effect. Panama, however, dipped slightly (10, −2 vs May), suggesting attendance didn't translate to platform usage the same way. Colombia's earlier roadshow in May explains its high baseline (35 users) and the apparent normalization to 16 this month.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — LWA slowdown
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          LWA activity dropped sharply in June — 22 visits, 0 completions, and 0 lessons created, compared to 98 visits and 17 completions in May. This is a confirmed final figure. The drop likely reflects the summer period and the absence of a structured country session driving LWA usage, as was the case in April and May.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — CSAT shift: relevance → technical
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: 0, fontFamily: FONT }}>
          CSAT dropped 18.2pp from May (76.5%) to June (58.3%), but the <em>nature</em> of the complaints changed. May's negative feedback pointed to search relevance and discoverability ("didn't find what I needed," "cannot search") — a product/UX issue. June's negative feedback names concrete technical failures: crashes, an API connection issue, an authorization failure, and a specific 400 error on TC RG-T4150. This reframes part of the CSAT drop as a technical incident rather than a product gap, and should be tracked separately from general satisfaction trends.
        </p>
      </div>

    </div>
  );
}

// ── JULY 2026 DATA ────────────────────────────────────────
// Final — full month, segmento Sin DEV (vía Fullstory MCP, cerrado 2026-08-18)
const JULY = {
  sessions: 1226,
  users: 237, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 250 sin segmento
  first_time: 86,        // Sin DEV — segmento firstSeen en rango + visito /home de produccion. El 156 anterior era org-wide, sin segmento: otra poblacion
  prompters: 97, // Sin DEV, reexpresado 4-nov-2026; antes 109 sin segmento
  prompts: 415,              // consola de admin; la vista recalculada del 1-dic-2026 da lo mismo (415)
  avgTime: "20.43s",
  dropoff: 85,
  returningUsers: 151,    // Sin DEV — users (237) menos nuevos (86). Recurrentes de meses anteriores
  highlighted: L("2026-07", "os_highlight") + L("2026-07", "cs_highlight_detail") + L("2026-07", "cs_highlight_cards"),  // ledger os_highlight + cs_highlight_detail + cs_highlight_cards · Sin DEV (copy)
  highlightedOpenSearch: L("2026-07", "os_highlight"),  // ledger os_highlight · Sin DEV (copy)
  copied: L("2026-07", "os_copy") + L("2026-07", "cs_copy"),  // ledger os_copy + cs_copy · Sin DEV (copy)
  copiedOpenSearch: L("2026-07", "os_copy"),  // ledger os_copy · Sin DEV (copy)
  sourceClicks: L("2026-07", "os_source_panel"),  // ledger os_source_panel (solo OS) · Sin DEV (copy)
  sourceClicksBC: 0, // LD4uHOPIDS8l — verificado: 0 usuarios en julio 2026
  pillPageviews: L("2026-07", "cs_queries"),  // ledger cs_queries · Sin DEV (copy)
  pillTop: "Lessons Learned (46)",
  pillBot: "Institutional Documents (10)",
  openSearchVisits: 258,
  tourCompletion: 44,
  thumbsUp: 3,
  thumbsDown: 1,
  promptGalleryClicks: 11,
  recentSearchClicks: 26,
  newSearchClicks: 0,
  wordDownloads: 6,
  excelDownloads: 3,
  totalCountries: 31,
  countries: [
    { name: "United States (HQ)", code: "US", users: 139, pct: 41 },
    { name: "Colombia",           code: "CO", users: 37, pct: 11 },
    { name: "Netherlands",        code: "NL", users: 30, pct: 9  }, // REVISAR: atípico para BID, posible VPN/tráfico no humano
    { name: "Brazil",             code: "BR", users: 16, pct: 5  },
    { name: "Uruguay",            code: "UY", users: 12, pct: 4  },
    { name: "Argentina",          code: "AR", users: 11, pct: 3  },
    { name: "Bolivia",            code: "BO", users: 9,  pct: 3  },
    { name: "Mexico",             code: "MX", users: 9,  pct: 3  },
    { name: "Panama",             code: "PA", users: 9,  pct: 3  },
    { name: "Barbados",           code: "BB", users: 7,  pct: 2  },
    { name: "El Salvador",        code: "SV", users: 7,  pct: 2  },
    { name: "Peru",               code: "PE", users: 7,  pct: 2  },
    { name: "Costa Rica",         code: "CR", users: 6,  pct: 2  },
    { name: "Ecuador",            code: "EC", users: 6,  pct: 2  },
    { name: "Spain",              code: "ES", users: 6,  pct: 2  },
    { name: "Suriname",           code: "SR", users: 5,  pct: 1  },
    { name: "Dominican Republic", code: "DO", users: 4,  pct: 1  },
    { name: "Guyana",             code: "GY", users: 4,  pct: 1  },
    { name: "Paraguay",           code: "PY", users: 4,  pct: 1  },
    { name: "Trinidad & Tobago",  code: "TT", users: 4,  pct: 1  },
    { name: "Cayman Islands",     code: "KY", users: 3,  pct: 1  },
    { name: "France",             code: "FR", users: 3,  pct: 1  },
    { name: "Bahamas",            code: "BS", users: 2,  pct: 1  },
    { name: "Chile",              code: "CL", users: 2,  pct: 1  },
    { name: "Haiti",              code: "HT", users: 2,  pct: 1  },
    { name: "Italy",              code: "IT", users: 2,  pct: 1  },
    { name: "Belize",             code: "BZ", users: 1,  pct: 0  },
    { name: "Guatemala",          code: "GT", users: 1,  pct: 0  },
    { name: "Honduras",           code: "HN", users: 1,  pct: 0  },
    { name: "Jamaica",            code: "JM", users: 1,  pct: 0  },
    { name: "Sweden",             code: "SE", users: 1,  pct: 0  },
  ],
  lwa: {
    visits: 25,
    uniqueUsers: 6,
    usersCreated: 1,
    lessonsStartedTotal: 15,
    lessonsStartedExecution: 8,
    lessonsStartedPCR: 7,
    edited: 39,   // corregido post-cierre: el métrico Edit Lessons (1Ycz3dnUUHFS / 3tZHsdliag7A) devuelve 39, no 0
    completed: 2,
    avgTime: "14m 24s",
    copiesButton: 0,
    copiesCursor: 1,
    copiesCombined: 1,
    pctReviewed: 0,
  },
};

// ── JULY MONTHLY VIEW ─────────────────────────────────────
function JulyMonthly() {
  const MONTH = "July 2026";
  const [showAllCountries, setShowAllCountries] = useState(false);
  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
  const regional = JULY.countries.filter(c => c.code !== "US");
  const usData = JULY.countries.find(c => c.code === "US");
  const maxUsers = regional[0].users;

  const MCard = MonthMetricCard;

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
          <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>{MONTH}</div>
          <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"],
              ["Month", MONTH],
              ["Sessions", JULY.sessions],
              ["Users reached", JULY.users],
              ["Prompters", JULY.prompters],
              ["Prompts sent", JULY.prompts ?? "pending"],
              ["Highlights total", JULY.highlighted],
              ["Highlights Open Search", JULY.highlightedOpenSearch],
              ["Copies total", JULY.copied],
              ["Copies Open Search", JULY.copiedOpenSearch],
              ["Source panel clicks (OS)", JULY.sourceClicks],
              ["Word downloads", JULY.wordDownloads],
              ["Excel downloads", JULY.excelDownloads],
              ["Pill pageviews", JULY.pillPageviews],
              ["Most used pill", JULY.pillTop],
              ["Least used pill", JULY.pillBot],
              ["Open Search visits", JULY.openSearchVisits],
              ["Tour completion %", JULY.tourCompletion + "%"],
              ["Thumbs up", JULY.thumbsUp],
              ["Thumbs down", JULY.thumbsDown],
              ["Prompt Gallery clicks", JULY.promptGalleryClicks],
              ["Recent Search clicks", JULY.recentSearchClicks],
              ["New Search clicks", JULY.newSearchClicks],
              ["LWA visits", JULY.lwa.visits],
              ["LWA unique users", JULY.lwa.uniqueUsers],
              ["LWA users who created lessons", JULY.lwa.usersCreated],
              ["LWA lessons started total", JULY.lwa.lessonsStartedTotal],
              ["LWA lessons started Execution", JULY.lwa.lessonsStartedExecution],
              ["LWA lessons started PCR", JULY.lwa.lessonsStartedPCR],
              ["LWA lessons completed", JULY.lwa.completed],
              ["LWA avg time to save", JULY.lwa.avgTime],
              ["LWA copies combined", JULY.lwa.copiesCombined],
              ["LWA % reviewed before completing", JULY.lwa.pctReviewed + "%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_July_2026.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2, display: "flex", alignItems: "center", gap: 6 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-07" />

      {/* Cumulative totals (through June — July pending) */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to Jul 31, 2026
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: "1,818" },
            { label: "Prompters", value: "796" },
            { label: "Prompts sent", value: "4,344" },
            { label: "Avg prompts · Jul", value: "3.8" },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: "24.9%" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      <LaunchTimeline />

      {/* ── GENERAL USABILITY ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, marginTop: 8 }}>📊 General Usability (July)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="users" label="Users reached" value={String(JULY.users)} desc="Unique people who used KP at least once in July" accent bench={BENCH.monthly.users} momentum={JUNE.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(JULY.prompters)} desc={`${Math.round(JULY.prompters/JULY.users*100)}% of users reached`} accent momentum={JUNE.prompters} />
        <MCard meta="firstTime" label="New users" value={String(JULY.first_time)} desc={`First-time visitors · other ${JULY.users - JULY.first_time} are returning from prior months`} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Returning users</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 6 }}>{JULY.returningUsers}</div>
          <div style={{ fontSize: T.micro, color: INK3, marginBottom: 6, lineHeight: 1.4 }}>Already knew KP before July — first seen in an earlier month</div>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D }}>{Math.round(JULY.returningUsers/JULY.users*100)}% of users reached</span>
        </div>
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(JULY.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(JULY.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{JULY.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants who used KP this month</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${JULY.tourCompletion}%`} desc="Users who finished the tour" bench={BENCH.monthly.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={String(JULY.sessions)} desc="Total for the period" bench={BENCH.monthly.sessions} momentum={JUNE.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-07").toFixed(1)} s`} desc="Per page view" />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-07"))} desc={`${Math.round(snapshotAt("frequent_users", "2026-07") / JULY.users * 100)}% of users reached · ≥4 visits in 28 days`} momentum={snapshotAt("frequent_users", "2026-06")} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-07"))} desc={`${Math.round(snapshotAt("power_users", "2026-07") / JULY.users * 100)}% of users reached · ≥8 visits in 28 days`} momentum={snapshotAt("power_users", "2026-06")} />
      </div>

      {/* CSAT block */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6 }}>CSAT — Customer Satisfaction Score</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1 }}>100%</div>
          <div style={{ fontSize: T.xs, color: INK3, marginTop: 4, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span>4 responses · avg 4.75 / 5 ★ · July 2026</span>
            <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: GREEN_L, color: GREEN }}>↑ 41.7pp vs June</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ padding: "8px 12px", background: GREEN_L, border: `1px solid ${GREEN_M}`, borderRadius: R.md, fontSize: T.xs, color: GREEN_INK }}>
            👍 <strong>All 4 responses positive:</strong> "Encontré rápidamente lo que buscaba" · "A plataforma foi útil para meu trabalho" · "The platform was useful for my work" · "El contenido fue claro"
          </div>
          <div style={{ padding: "8px 12px", background: AMBER_L, border: `1px solid ${AMBER_M}`, borderRadius: R.md, fontSize: T.xs, color: AMBER_INK }}>
            ⚠ <strong>Small sample:</strong> only 4 responses so far — strong recovery from June's technical incident (58.3%), but not yet representative. Expect the figure to settle as more responses arrive.
          </div>
        </div>
      </div>

      {/* Geo */}
      {(() => {
        const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
        const regional = JULY.countries.filter(c => c.code !== "US");
        const usData = JULY.countries.find(c => c.code === "US");
        const maxUsers = regional[0].users;
        return (
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {JULY.users.toLocaleString()} users · {JULY.totalCountries} countries
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usData.pct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usData.pct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
              <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                  <span style={{ fontSize: T.micro, color: INK3, flexShrink: 0, marginLeft: 4 }}>{c.users}</span>
                </div>
                <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                  <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 8 ? BLUE_DEEP : c.users >= 4 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.pill, cursor: "pointer", background: SURF, color: BLUE_D }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          Country data reflects session location by IP. Users who accessed the platform from multiple countries within the period may appear in more than one country. New this month: Italy 🇮🇹, Belize 🇧🇿 and Honduras 🇭🇳.
        </div>
      </div>
        );
      })()}

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTEXTUAL SEARCH ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔍 Contextual Search (July)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(JULY.pillPageviews)} desc="Total visits across all contextual search pills" accent bench={BENCH.monthly.pillPageviews} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-07"))} desc="People who opened at least one knowledge category · from the ledger" momentum={snapshotAt("cs_category_users", "2026-06")} />
        <MCard label="Most used pill — Lessons Learned" value="37" desc="interactions · leading for the first time in a full month 🆕" small bench={BENCH.monthly.pillTop} />
        <MCard label={<>Least used pill —<br/>Institutional Docs</>} value="10" desc="interactions" small bench={BENCH.monthly.pillBot} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── KNOWLEDGE ASSISTANT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🤖 Knowledge Assistant — Open Search (July)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(JULY.prompters)} desc={`${Math.round(JULY.prompters/JULY.users*100)}% of users reached`} accent momentum={JUNE.prompters} />
        <MCard meta="prompts" label="Prompts sent" value={String(JULY.prompts)} desc="Median: 1 per prompter" accent momentum={JUNE.prompts} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Latency (median)</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 6 }}>27s</div>
          <div style={{ fontSize: T.micro, color: INK3, lineHeight: 1.4, marginBottom: 6 }}>Median response time in Open Search</div>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: GREEN_L, color: GREEN }}>↓27% vs June (37s)</span>
        </div>
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(JULY.sourceClicks)} desc="Clicks on source panel" momentum={JUNE.sourceClicks} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Response Feedback</div>
          <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, letterSpacing: "-0.03em", lineHeight: 1 }}>👍 {JULY.thumbsUp}</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, letterSpacing: "-0.03em", lineHeight: 1 }}>👎 {JULY.thumbsDown}</div>
          </div>
          <div style={{ fontSize: T.micro, color: INK3, marginTop: 8 }}>AI responses rated by users</div>
        </div>
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(JULY.promptGalleryClicks)} momentum={JUNE.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(JULY.recentSearchClicks)} momentum={JUNE.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(JULY.newSearchClicks)} momentum={JUNE.newSearchClicks} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTENT ENGAGEMENT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📄 Content Engagement (July)</div>
      <ContentEngagementCard
        rows={engagementRows("2026-07", 9)}
        note={"Downloads: 6 Word · 3 Excel."}
      />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── LWA ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📝 Lessons Writing Assistant — LWA (July)</div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Adoption</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <MCard label="LWA users" value={String(JULY.lwa.uniqueUsers)} accent momentum={JUNE.lwa.uniqueUsers} />
        <MCard label="LWA visits" value={String(JULY.lwa.visits)} accent momentum={JUNE.lwa.visits} />
      </div>

      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic" }}>Usage & Completion</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
        <MCard label="Users who created lessons" value={String(JULY.lwa.usersCreated)} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Lessons started</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{JULY.lwa.lessonsStartedTotal}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BLUE_L, color: BLUE_D, fontWeight: 500 }}>{JULY.lwa.lessonsStartedExecution} Execution</span>
            <span style={{ fontSize: T.micro, padding: "2px 8px", borderRadius: R.pill, background: BG, color: INK3, fontWeight: 500 }}>{JULY.lwa.lessonsStartedPCR} PCR</span>
          </div>
        </div>
        <MCard label="Lessons completed" value={String(JULY.lwa.completed)} desc="Clicked 'Complete lesson'" accent />
        <MCard label="Avg. time to save" value={JULY.lwa.avgTime} small desc="From first click to final save" />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <FunnelSection f={FUNNELS.july} />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* Signal */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", borderLeft: `3px solid ${BLUE}` }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Adoption holds without a physical event
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          July's only activation was a single online awareness session (40 attendees, Jul 17) — no country roadshow. Yet 251 users and 36% within-month return held steady, and cumulative penetration reached 25% of staff and consultants. Evidence that a lightweight, low-cost online format can sustain engagement is the most strategically useful finding of the month: it points to a more scalable activation model than country-by-country roadshows.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Volume dipped, loyal base held
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          July saw fewer users than prior months (237 vs 360 in June), explained by the northern-hemisphere summer and the absence of a physical roadshow. What matters is where the drop landed: acquisition slowed, but recurrence held — 91 users returned for 2+ sessions (36% of those reached), in line with prior months, and cumulative penetration still reached 25% of staff and consultants. The loyal base did not erode; the real test is whether volume recovers on its own as staff return in August, or needs another activation to lift.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Two channels, not a migration
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: "0 0 16px 0", fontFamily: FONT }}>
          Open Search has been the dominant channel since release — that is not new: it carries between 81% and 92% of content engagement in every month from April to July. Contextual search peaked at 255 pill pageviews in June. In July both channels fell with the smaller summer volume — pill pageviews to 95 (-63%) and Open Search extraction by 45% — and the split moved to 81/19 from 84/16 in June, the least Open-Search-heavy of the four months.
        </p>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>
          Signal — Technical trust restored
        </div>
        <p style={{ fontSize: T.md, color: INK2, lineHeight: 1.6, margin: 0, fontFamily: FONT }}>
          Latency dropped to a 27s median (↓27% vs June, its third consecutive improvement) and CSAT recovered to 100% with no technical complaints, reversing June's API-incident dip. The sample is small (4 responses), so the exact figure will move — but the direction, paired with the latency trend, indicates the reliability issues that shaped June's feedback have been addressed.
        </p>
      </div>

    </div>
  );
}

// ── METRIC METADATA (August) ──────────────────────────────
// Fuente única de verdad para los tooltips. Si cambia un metric_id o su
// definición en FullStory, se actualiza ACÁ y el dashboard sigue solo.
// Espejo de KP-MCP-metrics-checklist.md.
const META = {
  users:            { id: "a30wnMzqgtJk", src: "mcp",     def: "Unique users with any activity in the period (MAU). Its FullStory name is \"First time visitors\", but it is NOT a count of new users." },
  activeTime:       { id: "vpWvDQswlPB4", src: "ledger",  def: "Average active time on page per page view (not per session, despite the FullStory name \"Promedio de Tiempo Activo x Sesión\"), segment Sin DEV (copy). An average: never summed across months." },
  frequentUsers:    { id: null, src: "ledger",  def: "Frequent users: people outside the team with at least 4 visits to the KP home page in the 28 days up to the month-end, so about one visit a week or more. Counted from a FullStory segment; the team accounts are removed by hand." },
  powerUsers:       { id: null, src: "ledger",  def: "Power users: people outside the team with at least 8 visits to the KP home page in the 28 days up to the month-end, so two visits a week or more. Always a subset of frequent users." },
  sessions:         { id: "BhsN9vxRPN7V", src: "mcp",     def: "Total sessions in the period, all environments, build team included. Users and prompters are on the Sin DEV segment; sessions are not, because that segment only keeps sessions that load the KP home and would drop two thirds of real sessions (restated Nov 4, 2026)." },
  prompters:        { id: "3GVbGeJsPBCb", src: "mcp",     def: "Unique users who sent at least one prompt." },
  tourCompletion:   { id: "iN3brKBr4rlY", src: "mcp",     def: "Share of users who finished the onboarding tour. Returned with decimals and rounded to the nearest integer." },
  categoryUsers:    { id: "RdCIdS4OrJhB", src: "ledger",  def: "Unique users who opened at least one knowledge category in Contextual Search (Data, Lessons Learned, Literature, Similar Projects, Institutional Documents or WLA) in the month, segment Sin DEV (copy). People, not page views; never summed across months. Counts opening a category page, not a click on one specific button." },
  pillPageviews:    { id: null,           src: "ledger",  def: "Total pageviews across all contextual search pills (ledger cs_queries, segment Sin DEV (copy)). Counts EVENTS — does not add up with the per-pill metrics, which count sessions." },
  sourceClicks:     { id: null,           src: "ledger",  def: "Clicks on the source panel in Open Search (ledger os_source_panel, segment Sin DEV (copy))." },
  contentEngagement:{ id: null,           src: "ledger",  def: "Derived from the monthly ledger (data/kp_ledger.csv), segment Sin DEV (copy), which excludes the internal team (DEV): highlights + copies + source-panel clicks + Global Search (chips and search bar) + downloads. Open Search and Contextual are separate ledger metrics, not a subtraction. Downloads are not in the ledger by month and are loaded by hand." },
  promptGallery:    { id: "lkwqkKIJQ25E", src: "mcp",     def: "Clicks on the Prompt Gallery." },
  recentSearch:     { id: "nfcBnYjQSAfT", src: "mcp",     def: "Clicks on Recent Search." },
  newSearch:        { id: "tU5aopeDHc1k", src: "mcp",     def: "Clicks on New Search." },
  countries:        { id: "417063426",    src: "mcp",     def: "Unique users grouped by country. Percentages are computed over the metric's own total, excluding the \"Unknown\" row." },
  prompts:          { id: null,           src: "pending", def: "Prompts sent. No FullStory metric covers this — must be loaded manually at close." },
  latency:          { id: null,           src: "manual",  def: "Average response time, from the admin console — not a median, and not from FullStory, which has no metric for it. Earlier months were labelled median; the source reports an average." },
  firstTime:        { id: null,           src: "segment", def: "Users whose FullStory First Seen date falls inside the month AND who visited the production /home — the same two conditions as the Sin DEV segment. Built as a segment, not a metric: compute_metric cannot express First Seen. Recipe and IDs in the checklist §4." },
  returningUsers:   { id: null,           src: "derived", def: "Users reached minus new users, both on the Sin DEV population. People who already knew KP before this month. NOT the same as users with 2+ sessions in the month — that is a different measure and is not what this shows." },
  csat:             { id: null,           src: "manual",  def: "Satisfied responses (rating ≥ 4) ÷ total responses, top-2 box on a 1–5 scale. Collected manually. Read the sample size on the card before the percentage — on a handful of responses each one moves it by tens of points." },
  lessonsGenerated: { id: "uQY9Vcp2aFmr", src: "mcp",     def: "People who clicked Create draft (Question-Set-Create-Draft-Button) to start a lesson. A click, not a finished lesson, so it is the best signal available rather than a production count. Counted as unique people on the production site (knowledgeplatform.iadb.org), removing the build team's accounts by hand. The saved metric ffbLsADU0Swu carries the Sin DEV segment and reads 0, so it is not used." },
  lwaShare:         { id: "XOTexx0kvoot", src: "mcp",     def: "People who confirmed sharing a lesson (Share-Dialog-Button-Share). Counted as unique people on the production site (knowledgeplatform.iadb.org), removing the build team's accounts by hand. The saved metric IHPlQ1WT1zEz carries the Sin DEV segment and reads 0, so it is not used." },
  lwaCopy:          { id: "ftgvZBjF6Olb", src: "mcp",     def: "People who copied the generated lesson (Lesson-Generated-View-Button-Copy-Header). Counted as unique people on the production site (knowledgeplatform.iadb.org), removing the build team's accounts by hand. The saved metric b46xecCQyFod carries the Sin DEV segment and reads 0, so it is not used." },
  lwaView:          { id: "DEUvO54X9yRk", src: "mcp",     def: "People who opened a lesson from the catalogue (Lessons-Catalogue-Button-View). Counted as unique people on the production site (knowledgeplatform.iadb.org), removing the build team's accounts by hand. The saved metric o7uGz8LnXgZY carries the Sin DEV segment and reads 0, so it is not used." },
  lwaSharedView:    { id: "9AKvRFRstvbl", src: "mcp",     def: "People who opened a lesson shared with them (Lessons-Catalogue-Shared-Button-View). Counted as unique people on the production site (knowledgeplatform.iadb.org), removing the build team's accounts by hand. The saved metric gEJ1qqiZ2Df9 carries the Sin DEV segment and reads 0, so it is not used." },
};
const SRC_LABEL = { ledger: "Ledger · Sin DEV (copy)", mcp: "FullStory · live", console: "Admin console · manual", manual: "Manual", pending: "Pending — no metric" };

// ── AUGUST 2026 DATA ──────────────────────────────────────
// Final — full month, segmento Sin DEV (vía Fullstory MCP, cerrado 2026-09-01)
const AUGUST = {
  sessions: 1260,
  users: 271, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 287 sin segmento
  prompters: 110,         // live via MCP (metric 3GVbGeJsPBCb) // Sin DEV, reexpresado 4-nov-2026; antes 117 sin segmento
  prompts: 256,           // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 634
  returningUsers: 146,    // Sin DEV — users (271) menos nuevos (125). Recurrentes de meses anteriores
  first_time: 125,        // Sin DEV — segmento firstSeen en rango + visito /home de produccion. Ver §4 del checklist para la receta
  tourCompletion: 51,     // live via MCP (iN3brKBr4rlY) — 50.93 redondeado
  pillPageviews: L("2026-08", "cs_queries"),  // ledger cs_queries · Sin DEV (copy)
  sourceClicks: L("2026-08", "os_source_panel"),  // ledger os_source_panel (solo OS) · Sin DEV (copy)
  sourceClicksBC: 1,      // live via MCP (LD4uHOPIDS8l) — unique users, no eventos
  thumbsUp: 1,            // live via MCP (AtpRWyuThJUq)
  thumbsDown: 0,          // live via MCP (x6Z3q26RMOra)
  promptGalleryClicks: 12, // live via MCP (lkwqkKIJQ25E)
  recentSearchClicks: 4,  // live via MCP (nfcBnYjQSAfT)
  newSearchClicks: 0,     // live via MCP (tU5aopeDHc1k)
  highlighted: L("2026-08", "os_highlight") + L("2026-08", "cs_highlight_detail") + L("2026-08", "cs_highlight_cards"),  // ledger os_highlight + cs_highlight_detail + cs_highlight_cards · Sin DEV (copy)
  highlightedOpenSearch: L("2026-08", "os_highlight"),  // ledger os_highlight · Sin DEV (copy)
  copied: L("2026-08", "os_copy") + L("2026-08", "cs_copy"),  // ledger os_copy + cs_copy · Sin DEV (copy)
  copiedOpenSearch: L("2026-08", "os_copy"),  // ledger os_copy · Sin DEV (copy)
  wordDownloads: 3,       // live via MCP (3EkjBy6jYByB)
  excelDownloads: 3,      // live via MCP (FIw2VjBWkJ6J)
  // LWA: mismo criterio que septiembre -- personas fuera del equipo, en produccion.
  // En agosto no hubo ninguna: el unico que creo lecciones fue una cuenta del equipo.
  lwa: {
    creators: 0,
    copied: 0,
    shared: 0,
    viewed: 0,
    sharedViewed: 0,
    withTeam: { creators: 1, created: 4, shared: 0, copied: 0, viewed: 0, sharedViewed: 0 },
  },
  latency: "31s",        // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 29s
  csat: "40%",            // manual — 5 respuestas (3,5,1,1,4) · top-2 box 2/5 · avg 2.80 (full month, closed 2026-09-07)
  totalCountries: 31,     // 32 medidos menos Paises Bajos: el mismo monitor automatico
  // que septiembre, verificado el 1-oct-2026. 32 sesiones en agosto, todas Groningen /
  // Linux / 1 segundo / host de test np-t, disparando ~16:54 UTC a diario. Cero sesiones
  // holandesas en produccion. La tabla de paises es org-wide y todos los hosts: suma 378.
  countries: [
    { name: "United States (HQ)",              code: "US", users: 199, pct: 53 },
    { name: "Colombia",                        code: "CO", users: 25, pct: 7 },
    { name: "Argentina",                       code: "AR", users: 17, pct: 4 },
    { name: "Brazil",                          code: "BR", users: 17, pct: 4 },
    { name: "Uruguay",                         code: "UY", users: 12, pct: 3 },
    { name: "Peru",                            code: "PE", users: 11, pct: 3 },
    { name: "Mexico",                          code: "MX", users: 10, pct: 3 },
    { name: "Panama",                          code: "PA", users: 10, pct: 3 },
    { name: "Costa Rica",                      code: "CR", users: 9, pct: 2 },
    { name: "Spain",                           code: "ES", users: 9, pct: 2 },
    { name: "Bolivia",                         code: "BO", users: 8, pct: 2 },
    { name: "Ecuador",                         code: "EC", users: 6, pct: 2 },
    { name: "Suriname",                        code: "SR", users: 6, pct: 2 },
    { name: "Cayman Islands",                  code: "KY", users: 5, pct: 1 },
    { name: "Trinidad & Tobago",               code: "TT", users: 5, pct: 1 },
    { name: "Chile",                           code: "CL", users: 4, pct: 1 },
    { name: "El Salvador",                     code: "SV", users: 3, pct: 1 },
    { name: "Guatemala",                       code: "GT", users: 3, pct: 1 },
    { name: "Barbados",                        code: "BB", users: 2, pct: 1 },
    { name: "Belize",                          code: "BZ", users: 2, pct: 1 },
    { name: "Honduras",                        code: "HN", users: 2, pct: 1 },
    { name: "Jamaica",                         code: "JM", users: 2, pct: 1 },
    { name: "Nicaragua",                       code: "NI", users: 2, pct: 1 },
    { name: "Paraguay",                        code: "PY", users: 2, pct: 1 },
    { name: "Austria",                         code: "AT", users: 1, pct: 0 },
    { name: "Dominican Republic",              code: "DO", users: 1, pct: 0 },
    { name: "Germany",                         code: "DE", users: 1, pct: 0 },
    { name: "Guyana",                          code: "GY", users: 1, pct: 0 },
    { name: "Ireland",                         code: "IE", users: 1, pct: 0 },
    { name: "Korea, Rep.",                     code: "KR", users: 1, pct: 0 },
    { name: "Sweden",                          code: "SE", users: 1, pct: 0 },
  ],
};

// ── CONTENT ENGAGEMENT (compartido) ───────────────────────
// Una sola tabla componente x superficie. Reemplaza el patron anterior, que
// mostraba los mismos numeros dos veces: una linea de formula arriba y un
// EngagementCard con barras justo debajo.
function ContentEngagementCard({ rows, note, split }) {
  // Todo se deriva de las filas (que salen del ledger): sin totales escritos a mano que se desfasen.
  const openSearch = rows.reduce((a, r) => a + r[1], 0);
  const contextual = rows.reduce((a, r) => a + r[2], 0);
  const total = openSearch + contextual;
  const pctOS = Math.round(openSearch / total * 100);
  return (
    <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "18px 20px" }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
        <span>Total content engagement</span><MetricInfo m={META.contentEngagement} />
      </div>
      <div style={{ fontSize: T.display, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1 }}>{total.toLocaleString()}</div>
      <div style={{ fontSize: T.xs, color: BLUE, lineHeight: 1.5, marginTop: 6, marginBottom: 16 }}>
        Times someone took content away — highlighted it, copied it, opened a source, or downloaded it.
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: T.micro, fontWeight: 600, gap: 8 }}>
        <span style={{ color: BLUE_D }}>Open Search · {openSearch.toLocaleString()} ({pctOS}%)</span>
        <span style={{ color: INK3 }}>Contextual · {contextual.toLocaleString()} ({100 - pctOS}%)</span>
      </div>
      <div style={{ display: "flex", borderRadius: R.pill, overflow: "hidden", height: 10, marginBottom: 16 }}>
        <div style={{ width: `${pctOS}%`, background: BLUE_D }} />
        <div style={{ width: `${100 - pctOS}%`, background: BLUE_SOFT_2 }} />
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: T.xs, minWidth: 260 }}>
          <thead>
            <tr style={{ color: BLUE, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: T.micro }}>
              <th style={{ textAlign: "left", padding: "0 0 6px 0", fontWeight: 500 }}></th>
              <th style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>Open Search</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>Contextual</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>Total</th>
            </tr>
          </thead>
          <tbody style={{ color: INK2 }}>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${BLUE_M}` }}>
                <td style={{ padding: "6px 0", whiteSpace: "nowrap" }}>{r[0]}</td>
                <td style={{ padding: "6px 0 6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{r[1]}</td>
                <td style={{ padding: "6px 0 6px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{r[2]}</td>
                <td style={{ padding: "6px 0 6px 8px", textAlign: "right", fontWeight: 600, color: BLUE_D, fontVariantNumeric: "tabular-nums" }}>{r[1] + r[2]}</td>
              </tr>
            ))}
            <tr style={{ borderTop: `2px solid ${BLUE_M}`, fontWeight: 600, color: BLUE_D }}>
              <td style={{ padding: "7px 0" }}>Total</td>
              <td style={{ padding: "7px 0 7px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{openSearch.toLocaleString()}</td>
              <td style={{ padding: "7px 0 7px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{contextual.toLocaleString()}</td>
              <td style={{ padding: "7px 0 7px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{total.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
      </div>
      {note && <div style={{ fontSize: T.micro, color: BLUE, marginTop: 10, fontStyle: "italic" }}>{note}</div>}
      {split && <div style={{ fontSize: T.micro, color: BLUE, marginTop: 4, fontStyle: "italic" }}>{split}</div>}
      <div style={{ fontSize: T.micro, color: BLUE, marginTop: 8, lineHeight: 1.5, borderTop: `1px solid ${BLUE_M}`, paddingTop: 8 }}>
        Open Search and Contextual figures use the {SEGMENT_NAME} segment, which excludes the internal team (DEV). Reports published before October 2026 may show different values.
      </div>
    </div>
  );
}

// ── FUNNEL CHART ──────────────────────────────────────────
// Barras decrecientes: cada paso muestra cuenta, % del paso 1, y caida vs el
// paso anterior. Pensado para leerse en pantalla angosta.
// ── DATOS DE EMBUDO ───────────────────────────────
// Fuente unica de los embudos de cada mes. Antes vivian hardcodeados dentro de
// AugustMonthly, que es como se ponen viejos sin que nada falle: el cierre
// mensual reescribe el objeto del mes y los embudos se quedaban en el mes
// anterior mostrando cara de actuales.
//
// OJO al cerrar un mes: un embudo de FullStory tiene el rango CONGELADO en su
// definicion. compute_funnel no alcanza — hay que reconstruirlo con build_funnel
// y fechas nuevas. Los ids de los embudos guardados estan en
// KP-MCP-metrics-checklist.md §2bis, y el procedimiento en
// .claude/skills/kp-monthly-close/SKILL.md paso 4.
//
// Las pills son distintas: salen de metricos single_number que SI se recomputan
// pasando el rango, sin reconstruir nada.
const FUNNELS = {
  april: {
    openSearch: {
      title: "Open Search",
      intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV.",
      steps: [
        { label: "Opens KP", n: 588 },
        { label: "Runs a search", n: 226, time: "33s" },
        { label: "Highlights content", n: 69, time: "3m 20s" },
        { label: "Copies it", n: 39, time: "2.2s" },
      ],
      derived: {
        label: "Opens the source panel",
        n: 21,
        from: 1,
        time: "3m 3s",
        note: "Verification, not extraction: 21 of the 226 who searched opened the source panel. It is a separate exit from the same step, not a stage on the way to copying.",
      },
      note: "6.6% end to end. The first full month after go-live, and the widest top of funnel of the whole series: 588 people entered KP, more than twice August's figure. 38% of them ran a search.",
    },
    contextual: {
      title: "Contextual search · pills",
      intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
      steps: [
        { label: "Opens KP", n: 588 },
        { label: "Opens a pill", n: 62, time: "44s" },
        { label: "Highlights content", n: 7, time: "8m 44s" },
        { label: "Copies it", n: 4, time: "1.8s" },
      ],
      derived: {
        label: "Opens a source",
        n: 0,
        from: 1,
        note: "Nobody who opened a pill in April went on to click a source link.",
      },
      note: "0.7% end to end — ten times worse than Open Search from the same entry point. The median of 8m 44s between opening a pill and highlighting anything is the slowest of the series: people opened the pills and then took a long time to find something worth marking.",
    },
    synthesis: [{
      lead: "Reading the two together.",
      body: "April sets the pattern that holds all year. Of the same 588 people, Open Search pulls 38% into a query and the pills pull 10.5%. End to end the gap is ten to one, 6.6% against 0.7%. Nothing that happened in the four months since changed the shape of this — only its size.",
    }],
  },
  may: {
    openSearch: {
      title: "Open Search",
      intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV.",
      steps: [
        { label: "Opens KP", n: 360 },
        { label: "Runs a search", n: 132, time: "30s" },
        { label: "Highlights content", n: 59, time: "4m 49s" },
        { label: "Copies it", n: 36, time: "1.7s" },
      ],
      compare: [588, 226, 69, 39],
      compareLabel: "April",
      derived: {
        label: "Opens the source panel",
        n: 13,
        from: 1,
        time: "7m 34s",
        note: "13 of the 132 who searched. The share holds near 10% even as entries fall by two fifths.",
      },
      note: "10.0% end to end, up from 6.6% in April. Worth reading carefully: entries dropped from 588 to 360 while copies barely moved, 39 to 36. The rate improved mostly because the casual traffic left, not because more people extracted.",
    },
    contextual: {
      title: "Contextual search · pills",
      intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
      steps: [
        { label: "Opens KP", n: 360 },
        { label: "Opens a pill", n: 28, time: "1m 16s" },
        { label: "Highlights content", n: 11, time: "7m 24s" },
        { label: "Copies it", n: 6, time: "2.8s" },
      ],
      compare: [588, 62, 7, 4],
      compareLabel: "April",
      derived: {
        label: "Opens a source",
        n: 1,
        from: 1,
        time: "2m 41s",
        note: "One user out of the 28 who opened a pill.",
      },
      note: "1.7% end to end, up from 0.7%. Pill openings fell by more than half (62 → 28) but highlights rose (7 → 11) and copies rose (4 → 6). The smaller group that did open a pill in May was markedly more deliberate.",
    },
    synthesis: [{
      lead: "Reading the two together.",
      body: "The month where both surfaces improved their rate while losing volume. Open Search: 37% activation, 10.0% end to end. Pills: 7.8% activation, 1.7% end to end. May is the low point in traffic for the entire series and, at the same time, its most efficient month per visitor on the contextual side.",
    }],
  },
  june: {
    openSearch: {
      title: "Open Search",
      intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV.",
      steps: [
        { label: "Opens KP", n: 378 },
        { label: "Runs a search", n: 160, time: "34s" },
        { label: "Highlights content", n: 61, time: "2m 53s" },
        { label: "Copies it", n: 37, time: "1.5s" },
      ],
      compare: [360, 132, 59, 36],
      compareLabel: "May",
      derived: {
        label: "Opens the source panel",
        n: 12,
        from: 1,
        time: "4m 13s",
        note: "12 of the 160 who searched — 7.5%, the lowest share of the series, in the month with the most searchers.",
      },
      note: "9.8% end to end, holding May's level on slightly more traffic. Activation is the best of the series at 42% — of every 100 people who entered KP in June, 42 ran a search.",
    },
    contextual: {
      title: "Contextual search · pills",
      intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
      steps: [
        { label: "Opens KP", n: 378 },
        { label: "Opens a pill", n: 69, time: "1m 7s" },
        { label: "Highlights content", n: 18, time: "3m 24s" },
        { label: "Copies it", n: 10, time: "2.3s" },
      ],
      compare: [360, 28, 11, 6],
      compareLabel: "May",
      derived: {
        label: "Opens a source",
        n: 1,
        from: 1,
        time: "2m 26s",
        note: "One user out of the 69 who opened a pill — the widest pill month of the series, and still a single source click.",
      },
      note: "2.6% end to end — the best contextual month by a distance, and the only one in double digits for copies (10). Pill openings peaked at 69 and the time from opening to highlighting halved against May.",
    },
    synthesis: [{
      lead: "Reading the two together.",
      body: "June is the strongest month of the series for the pills, and the ratio between surfaces narrows to under four to one, from ten to one in April. Both surfaces peak together: 42% activation on Open Search and 18% on the pills, out of the same 378 people. It is the clearest evidence that the two channels rise with overall activity rather than competing for it.",
    }],
  },
  july: {
    openSearch: {
      title: "Open Search",
      intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV.",
      steps: [
        { label: "Opens KP", n: 248 },
        { label: "Runs a search", n: 109, time: "26s" },
        { label: "Highlights content", n: 47, time: "2m 28s" },
        { label: "Copies it", n: 30, time: "2.4s" },
      ],
      compare: [378, 160, 61, 37],
      compareLabel: "June",
      derived: {
        label: "Opens the source panel",
        n: 11,
        from: 1,
        time: "3m 59s",
        note: "11 of the 109 who searched, 10.1%. Steady as a share while entries hit the summer low.",
      },
      note: "12.1% end to end — the highest of the series. But entries fell to 248, the summer low, and copies fell too, from 37 to 30. The rate is a peak; the absolute number of people taking something away is not.",
    },
    contextual: {
      title: "Contextual search · pills",
      intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
      steps: [
        { label: "Opens KP", n: 248 },
        { label: "Opens a pill", n: 37, time: "56s" },
        { label: "Highlights content", n: 5, time: "2m 30s" },
        { label: "Copies it", n: 2, time: "47.6s" },
      ],
      compare: [378, 69, 18, 10],
      compareLabel: "June",
      derived: {
        label: "Opens a source",
        n: 0,
        from: 1,
        note: "Nobody who opened a pill in July went on to click a source link.",
      },
      note: "0.8% end to end, back to April's level after June's peak. Highlights collapsed from 18 to 5. The 47.6s median between highlighting and copying is an outlier against every other month, which sits between 1.5s and 3.1s — on numbers this small it is a curiosity, not a signal.",
    },
    synthesis: [{
      lead: "Reading the two together.",
      body: "July shows why an end-to-end rate must never be read on its own. Open Search hits its best conversion of the year, 12.1%, in the month with the fewest entries. The people who did show up in the northern summer were the committed ones; the rate rose because the casual visitors were absent, not because the product converted better.",
    }],
  },
  august: {
    openSearch: {
      title: "Open Search",
      intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV.",
      steps: [
        { label: "Opens KP", n: 281 },
        { label: "Runs a search", n: 116, time: "23s" },
        { label: "Highlights content", n: 43, time: "2m 12s" },
        { label: "Copies it", n: 24, time: "1.6s" },
      ],
      compare: [248, 109, 47, 30],
      compareLabel: "July",
      derived: {
        label: "Opens the source panel",
        n: 11,
        from: 1,
        time: "3m 4s",
        note: "11 of the 116 who searched, 9.5%. Across the five complete months this share stays between 7.5% and 10.1% — remarkably steady, and now clearly steadier than the copy rate above it, which just broke its own floor.",
      },
      note: "8.5% end to end, against 12.1% in July. The top of the funnel finished well above July — 281 entries against 248, 116 searches against 109 — but copies landed at 24 against 30, and that last step is what keeps the rate below July's. The month grew at the entrance and shrank at the exit.",
    },
    contextual: {
      title: "Contextual search · pills",
      intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
      steps: [
        { label: "Opens KP", n: 281 },
        { label: "Opens a pill", n: 37, time: "51s" },
        { label: "Highlights content", n: 9, time: "5m 26s" },
        { label: "Copies it", n: 3, time: "1.0s" },
      ],
      compare: [248, 37, 5, 2],
      compareLabel: "July",
      derived: {
        label: "Opens a source",
        n: 1,
        from: 1,
        time: "9m 32s",
        note: "One user out of the 37 who opened a pill. Three users in five months, all of them through the Lessons Learned card: the Literature and Institutional Documents source links registered zero users over the whole period.",
      },
      note: "1.1% end to end. Open Search converts eight times better from the same entry point — the gap was fifteen times in July. Note also that the pills' own copy button registered zero users: the few who do copy select the text by hand instead.",
    },
    synthesis: [
      {
        lead: "Reading the two together.",
        body: "Both surfaces start from the same 281 people. Open Search pulls 41% of them into a query; the pills pull 13%. But the real gap opens after that: of those who search, 21% end up copying something, against 8% of those who open a pill. The pills are not just less used — they convert worse per visit.",
      },
      {
        lead: "Reading the five months together.",
        body: "For four months the story was that the extraction base was stickier than the traffic: entries fell from 588 in April to 248 in July while copies barely moved, 39 to 30, which is why the end-to-end rate climbed from 6.6% to 12.1% — the denominator was shrinking faster than the numerator. August breaks that. Entries recovered to 281, up 13% on July, and copies fell to 24 — the first month below the floor of 30 that had held since go-live, and the lowest of the series. For the first time the numerator shrank while the denominator grew, which is why the rate dropped back to 8.5%. Read against the four months before it, this is the first sign that more traffic is not bringing more extraction with it, and it is the number to watch in September.",
      },
    ],
    pills: {
      title: "Which pill converts · Apr 1 – Aug 31, 2026",
      intro: "The same contextual funnel, one pill at a time. Measured over the full five months rather than August alone: August has 37 pill openings in total, and splitting those five ways yields nothing readable. All five share the same entry point (1,287 users), so the columns are comparable across rows.",
      rows: [
        { pill: "Lessons Learned",         opens: 112, highlight: 29, copy: 12 },
        { pill: "Similar Projects",        opens: 110, highlight: 27, copy: 10 },
        { pill: "Literature",              opens: 77,  highlight: 20, copy: 4 },
        { pill: "Institutional Documents", opens: 59,  highlight: 18, copy: 4 },
        { pill: "Data",                    opens: 48,  highlight: 14, copy: 2 },
      ],
      note: "Rows are not mutually exclusive: one person can open several pills. Highlight and copy are counted anywhere in the session after the pill opens, so they are attributed to the pill by sequence, not by location on the page — read them as directional.",
      takeaways: [{
        lead: "The differentiator is not the click, it is what happens after.",
        body: "Getting from a pill to a highlight is remarkably flat across all five — between 25% and 31% — and the two least-used pills, Data and Institutional Documents, actually lead on it. The separation appears at the last step: of those who highlight, 41% copy in Lessons Learned and 37% in Similar Projects, against 22% in Institutional Documents, 20% in Literature and 14% in Data. Lessons Learned and Similar Projects are both the most opened and the best at converting. Data looks like the weakest on both counts, but see the month-by-month table below before reading it that way.",
      }],
    },
    pillMonthly: {
      title: "Pill opens by month",
      intro: "Unique users who opened each pill, month by month. Only the opening step breaks down this far: the best month for the whole contextual surface has 10 copies in total, so a copy rate per pill per month would be noise, not measurement.",
      months: ["Apr", "May", "Jun", "Jul", "Aug*"],
      rows: [
        { pill: "Similar Projects",        values: [42, 12, 38, 12, 19] },
        { pill: "Lessons Learned",         values: [37, 14, 34, 21, 15] },
        { pill: "Literature",              values: [22, 9,  27, 10, 12] },
        { pill: "Institutional Documents", values: [14, 10, 19, 9,  11] },
        { pill: "Data",                    values: [0,  3,  19, 12, 14] },
      ],
      note: "* August is the closed full month. Segment Sin DEV. Monthly figures do not sum to the pooled totals above: someone who opens a pill in two different months counts once in the pooled figure and twice here.",
      takeaways: [
        {
          lead: "Data is not the weakest pill — it is the newest.",
          body: "It had zero users in April and three in May before jumping to 19 in June. Its pooled numbers are penalised by a month in which it effectively did not exist, so the 4.2% copy rate above understates it; judge it from June onward, where it sits level with Institutional Documents.",
        },
        {
          lead: "Nobody comes back to Data.",
          body: "Its five monthly figures add up to 48 and its pooled total is also 48 — meaning not one person opened it in two different months. Similar Projects has 13 such repeat month-appearances and Lessons Learned 9. Data gets opened once and not returned to, which is a different problem from not being found.",
        },
        {
          lead: "The pills move together, not against each other.",
          body: "Every one of the five peaks in June and bottoms out in May, and the ranking barely changes. That points at overall platform traffic driving contextual usage, not at any pill winning attention from the others.",
        },
      ],
    },
    lwaShare: {
      title: "Sharing a lesson · full year · ALL traffic, not Sin DEV",
      intro: "Sep 1, 2025 → Aug 31, 2026, counted as events. Unlike every other figure on this page, this block is NOT filtered to Sin DEV — and that is the point: under Sin DEV every step below is zero. Not one user outside the excluded accounts has ever opened the lessons catalogue or the share dialog. What the bars show is what the remaining traffic did, which is the product and development accounts the segment removes.",
      steps: [
        { label: "Opens the share dialog", n: 148 },
        { label: "Searches for a recipient", n: 61 },
        { label: "Picks a recipient", n: 28 },
        { label: "Confirms the share", n: 0 },
      ],
      note: "Two separate readings, and they must not be mixed. For the population this dashboard measures, the zero on Share is reach: the catalogue is never opened, so the feature is never even attempted — that is a distribution problem, not a bug. Within the excluded traffic, though, something still looks wrong: not one completed share in twelve months, with 28 recipient selections and only 8 explicit cancels, while every other control in the dialog is instrumented and firing. Worth ruling out a broken or unreachable confirm button by hand, but it is not evidence about users.",
    },
    lwa: {
      title: "Lessons Writing Assistant · full year",
      intro: "Sep 1, 2025 → Aug 31, 2026. Unique users, across sessions (writing a lesson is not a one-sitting task), segment Sin DEV.",
      steps: [
        { label: "Starts a lesson", n: 102 },
        { label: "Completes it", n: 15, time: "36m 34s" },
      ],
      note: "In twelve months, 102 people started a lesson and 15 finished one — a median of 37 minutes apart, and none of those completions in July or August. Read both figures as upper bounds: the funnel puts no constraint on which environment the clicks happen in, and 9 of the 24 sessions that register a completion are on localhost or a staging URL rather than production. The Sin DEV segment does not filter those out. An earlier version of this funnel forced a draft-generation step in between and reported zero completions; only 2 users ever pass through that button, which strangled the funnel rather than measuring it.",
    },
  },
  september: {
    openSearch: {
      title: "Open Search",
      intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV.",
      steps: [
        { label: "Opens KP", n: 288 },
        { label: "Runs a search", n: 130, time: "29s" },
        { label: "Highlights content", n: 47, time: "2m 11s" },
        { label: "Copies it", n: 31, time: "2.6s" },
      ],
      compare: [281, 116, 43, 24],
      compareLabel: "August",
      derived: {
        label: "Opens the source panel",
        n: 7,
        from: 1,
        time: "7m 35s",
        note: "7 of the 130 who searched, 5.4% — the lowest share of the six months, against 9.5% in August. The range had held between 7.5% and 10.1% since April; September is the first month below it.",
      },
      note: "10.8% end to end, against 8.5% in August and 12.1% in July. The entrance barely moved (288 against 281), so the recovery is all downstream: 130 people searched against 116, and two thirds of those who highlighted went on to copy — 66% against 56%. Copies are back to 31, above the floor of 30 that August broke.",
    },
    contextual: {
      title: "Contextual search · pills",
      intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
      steps: [
        { label: "Opens KP", n: 288 },
        { label: "Opens a pill", n: 34, time: "1m 1s" },
        { label: "Highlights content", n: 8, time: "2m 3s" },
        { label: "Copies it", n: 6, time: "1.1s" },
      ],
      compare: [281, 37, 9, 3],
      compareLabel: "August",
      derived: {
        label: "Opens a source",
        n: 0,
        from: 1,
        note: "Nobody who opened a pill in September clicked a source link. Still three users in six months, all of them through the Lessons Learned card.",
      },
      note: "2.1% end to end, against 1.1% in August. Open Search converts five times better from the same entry point, down from eight. Pill openings (34 against 37) and highlights (8 against 9) barely moved: the whole difference is that 6 of the 8 who highlighted went on to copy, against 3 of 9. At these counts one person is a point of rate — read it as stable, not improved.",
    },
    synthesis: [
      {
        lead: "Reading the two together.",
        body: "Both surfaces start from the same 288 people. Open Search pulls 45% of them into a query, up from 41%; the pills pull 12%, from 13%. Of those who search, 24% end up copying something, against 21% in August; of those who open a pill, 18%, against 8%. The gap between the two surfaces narrowed in September, but on the contextual side that is six people.",
      },
      {
        lead: "August's warning did not hold.",
        body: "August closed with copies below the floor for the first time while entries grew, and flagged it as the number to watch. September answers it: entries rose 2% and the people who completed the funnel rose 29%, from 24 to 31, so the rate went back to 10.8%. Over the six months copies run 39, 36, 37, 30, 24, 31 — August reads as a dip, not a break. One caution on the headline: counted in events, copies rose 62% and highlights 109% (see Content Engagement above), while the people who got through this funnel rose 29%. They are different populations, but the gap fits what the session sweep found — a few people doing a great deal each, not many people doing a little more.",
      },
    ],
  },
};

FUNNELS.october = {
  openSearch: {
    title: "Open Search",
    intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV. October (Oct 1–31).",
    steps: [
      { label: "Opens KP", n: 227 },
      { label: "Runs a search", n: 63, time: "32s" },
      { label: "Highlights content", n: 23, time: "3m 26s" },
      { label: "Copies it", n: 16, time: "2.2s" },
    ],
    compare: [288, 130, 47, 31],
    compareLabel: "September (full month)",
    derived: {
      label: "Opens the source panel",
      n: 3,
      from: 1,
      time: "3m 0s",
      note: "3 of the 63 who searched, 4.8% — just under September's 5.4%, the lowest the metric has been.",
    },
    note: "7.0% end to end (16 of 227), against 10.8% in September. The drop is at the first step: 28% of those who enter search, against 45%. After that the funnel holds — 37% of searchers highlight (36% in September) and 70% of those who highlight copy (66% in September).",
  },
  contextual: {
    title: "Contextual search · pills",
    intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above, so the two are directly comparable.",
    steps: [
      { label: "Opens KP", n: 227 },
      { label: "Opens a pill", n: 43, time: "1m 26s" },
      { label: "Highlights content", n: 11, time: "52s" },
      { label: "Copies it", n: 3, time: "1.0s" },
    ],
    compare: [288, 34, 8, 6],
    compareLabel: "September (full month)",
    derived: {
      label: "Opens a source",
      n: 0,
      from: 1,
      note: "Nobody who opened a pill in October clicked a source link.",
    },
    note: "1.3% end to end (3 of 227), against 2.1% in September. Pill openings ended ahead — 43 people, 19% of those who enter, against 34 and 12% — and highlights are 11 against September's 8, but only 3 copied against 6.",
  },
  synthesis: [
    {
      lead: "Reading the two together.",
      body: "Both surfaces start from the same 227 people. Open Search pulls 28% of them into a query, down from 45% in September; the pills pull 19%, up from 12%. Once someone searches, the rest of the path behaves as it did in September, so the change is in how many start, not in what happens after.",
    },
  ],
};

function FunnelChart({ steps, compare, compareLabel, note, derived }) {
  const top = steps[0].n || 1;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {steps.map((st, i) => {
        const pct = st.n / top * 100;
        const drop = i > 0 ? (st.n / steps[i - 1].n * 100) : null;
        const cmp = compare ? compare[i] / compare[0] * 100 : null;
        const delta = cmp != null && i > 0 ? pct - cmp : null;
        return (
          <div key={i}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: T.sm, color: INK2, fontWeight: i === 0 || i === steps.length - 1 ? 600 : 400 }}>{st.label}</span>
              <span style={{ fontSize: T.sm, color: INK, fontWeight: 500, whiteSpace: "nowrap" }}>
                {st.n} <span style={{ color: INK3, fontWeight: 400 }}>· {Math.round(pct)}%</span>
              </span>
            </div>
            <div style={{ background: BG, borderRadius: R.sm, height: 18, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${Math.max(pct, 0.8)}%`, height: "100%", background: i === steps.length - 1 ? BLUE_D : BLUE, borderRadius: R.sm, transition: "width .3s" }} />
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 3, fontSize: T.micro, color: INK3 }}>
              {drop != null && <span>{Math.round(drop)}% of previous step</span>}
              {st.time && <span>· {st.time} median</span>}
              {delta != null && (
                <span style={{ color: delta < 0 ? RED : GREEN, fontWeight: 600 }}>
                  · {delta > 0 ? "+" : ""}{delta.toFixed(1)} pp vs {compareLabel}
                </span>
              )}
            </div>
          </div>
        );
      })}
      {/* Linea de derivacion: una salida alternativa del paso `derived.from`,
          no un paso mas del embudo. Ver KP-MCP-metrics-checklist.md §4. */}
      {derived && (
        <div style={{ marginTop: 2, paddingLeft: 12, borderLeft: `2px solid ${BDR}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontSize: T.xs, color: INK2 }}>↳ {derived.label}</span>
            <span style={{ fontSize: T.xs, color: INK, fontWeight: 500, whiteSpace: "nowrap" }}>
              {derived.n} <span style={{ color: INK3, fontWeight: 400 }}>· {Math.round(derived.n / steps[derived.from].n * 100)}% of “{steps[derived.from].label}”</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 3, fontSize: T.micro, color: INK3 }}>
            <span>alternative exit — not on the path to copying</span>
            {derived.time && <span>· {derived.time} median</span>}
          </div>
          {derived.note && <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5, marginTop: 3 }}>{derived.note}</div>}
        </div>
      )}
      {note && <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5, marginTop: 2 }}>{note}</div>}
    </div>
  );
}

// ── PILL BREAKDOWN ───────────────────────────────
// Desglose del embudo contextual por pill. Una fila por pill, ordenadas por
// aperturas. La barra representa la conversion apertura -> copia, que es la
// unica columna comparable entre pills (las aperturas dependen del trafico).
function PillBreakdown({ rows, note }) {
  const max = Math.max(...rows.map(r => r.copy / r.opens));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: T.sm, minWidth: 290 }}>
          <thead>
            <tr style={{ color: INK3, fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              <th style={{ textAlign: "left", padding: "0 0 6px", fontWeight: 500 }}>Pill</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 10px", fontWeight: 500 }}>Opens</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 10px", fontWeight: 500 }}>Highlight</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 10px", fontWeight: 500 }}>Copy</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>Copy rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const rate = r.copy / r.opens * 100;
              return (
                <tr key={i} style={{ borderTop: `1px solid ${BDR}` }}>
                  <td style={{ padding: "7px 0", color: INK, fontWeight: 500 }}>{r.pill}</td>
                  <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: INK2, fontVariantNumeric: "tabular-nums" }}>{r.opens}</td>
                  <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: INK2, fontVariantNumeric: "tabular-nums" }}>{r.highlight}</td>
                  <td style={{ padding: "7px 0 7px 10px", textAlign: "right", color: INK2, fontVariantNumeric: "tabular-nums" }}>{r.copy}</td>
                  <td style={{ padding: "7px 0 7px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                    {/* La barra va de fondo dentro de la celda: comunica la
                        proporcion sin costar ancho, que en movil no sobra. */}
                    <div style={{
                      background: `linear-gradient(to right, ${BLUE_M} ${rate / (max * 100) * 100}%, ${BG} ${rate / (max * 100) * 100}%)`,
                      borderRadius: R.sm, padding: "3px 6px", color: INK, fontWeight: 500, textAlign: "right",
                    }}>{rate.toFixed(1)}%</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {note && <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>{note}</div>}
    </div>
  );
}

// ── PILL x MES ───────────────────────────────────
// Aperturas por pill y por mes (usuarios unicos, Sin DEV). El sombreado de
// cada celda es relativo al maximo de toda la matriz, para que se lea de un
// vistazo donde esta el volumen sin tener que comparar numero por numero.
function PillMonthlyTable({ months, rows, note }) {
  const max = Math.max(...rows.flatMap(r => r.values));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: T.sm, minWidth: 280 }}>
          <thead>
            <tr style={{ color: INK3, fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              <th style={{ textAlign: "left", padding: "0 0 6px", fontWeight: 500 }}>Pill</th>
              {months.map((m, i) => (
                <th key={i} style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${BDR}` }}>
                <td style={{ padding: "7px 0", color: INK, fontWeight: 500 }}>{r.pill}</td>
                {r.values.map((v, j) => (
                  <td key={j} style={{ padding: "4px 0 4px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                    <div style={{
                      // La intensidad va solo en el fondo: el numero conserva su contraste (antes la opacidad lo apagaba).
                      background: v === 0 ? "transparent" : `color-mix(in srgb, ${BLUE_M} ${Math.round(25 + (v / max) * 75)}%, ${SURF})`,
                      borderRadius: R.sm, padding: "3px 5px",
                      color: v === 0 ? INK3 : INK, fontWeight: v === 0 ? 400 : 500,
                    }}>{v}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>{note}</div>}
    </div>
  );
}

// ── SECCION DE EMBUDOS ───────────────────────────
// Render completo de la seccion a partir de un objeto de FUNNELS. Los bloques
// de conclusiones se modelan como {lead, body} para que los datos sigan siendo
// datos planos y no JSX: asi el cierre mensual reescribe strings, no markup.
// ── QUALITATIVE · BARRIDO DE SESIONES ─────────────────────
// Muestreo estratificado sobre los embudos del mes (no aleatorio: a este
// volumen una muestra al azar da mayoria de rebotes). Protocolo y esquema de
// codificacion en .claude/skills/kp-monthly-close/SKILL.md.
// ANONIMIZADO: sin nombre, sin mail, sin ciudad. Los links van a FullStory,
// que pide login — la identidad solo la ve quien ya tiene acceso.
const QUALITATIVE = {
  september: {
    kicker: "Qualitative — session sweep",
    title: "What people actually do here · Sep 1–22",
    intro: "Ten sessions read end to end across two passes, sampled across the funnel strata: people who searched and copied, people who searched and left, people who opened a pill and stopped. Plus the month's two survey responses. Patterns to verify, not measurement — no percentages are drawn from ten sessions.",
    shot: {
      src: shotSep,
      alt: "The Knowledge Platform mid-session: a long research protocol pasted as the prompt, instructing the assistant to answer only from IDB Group documents and cite each with title, operation number, country and date; the answer comes back as a table, and the Sources Overview panel is open on the right listing more than a dozen loan proposals and completion reports from across the region.",
      session: "S-01",
      place: "US",
      url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6876446644364478952:5154621503159138924:1788376325917",
      caption: "One frame from the deepest session of the month. What sits in the prompt box is not a question but a research protocol, pasted in: cite every document with title, operation number, country and date. The answer comes back as a table, with a dozen operations listed in the sources panel.",
      redaction: "The user's profile photo has been replaced with a blank disc. Nothing else is altered. No name, email or city appears in the frame; the document codes are published IDB operation numbers.",
    },
    themes: [
      {
        tag: "New use case",
        tone: "green",
        title: "They bring their own document",
        body: "Four of the ten sessions pasted text straight out of work in progress instead of typing a question: a risk matrix worked through entry by entry across nine risks, a client government's list of objectives, a quoted clause from a policy document, and a research protocol re-run over eleven topics.",
        quote: "«dame lecciones y recomendaciones ante este supuesto: …» — repeated, once per risk in the matrix",
        soWhat: "KP is being used to fill in documents, not to search. That asks for two things: paste or upload a document and answer per item, and a way to re-run one framing over a list. It also explains the extraction jump — a few very heavy sessions, not more people.",
        sessions: [{ id: "S-11", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/5712976374407001993:556048473952844245:1789726951070", place: "Spain" }, { id: "S-12", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8171411454864858635:7305213050275078542:1790004635993", place: "Brazil" }, { id: "S-13", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7884492215783631903:7574466123050554104:1790088813299", place: "Colombia" }, { id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6876446644364478952:5154621503159138924:1788376325917", place: "US" }],
      },
      {
        tag: "Coverage gap",
        tone: "amber",
        title: "A ceiling they cannot see past",
        body: "Two users hit the same wall from different directions. One asked for twenty more completion reports and was told none were new; the other, via the survey, reports that each answer draws on about fifteen chunks, so follow-ups never reach new documents.",
        quote: "«each answer draws on about 15 chunks, so follow-ups cannot page to new documents.»",
        soWhat: "Neither user can tell whether the limit is the corpus or the retrieval — and that distinction is the AI team's to make. Both asked for the same fix: the ranked document list, exportable and filterable by type.",
        sessions: [{ id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6876446644364478952:5154621503159138924:1788376325917", place: "US" }],
      },
      {
        tag: "Bug",
        tone: "red",
        title: "A passage credited to the wrong document",
        body: "From the survey, the one three-star response of the month, from someone researching procurement lessons. They praise the source lists with page numbers, then report that the summary sometimes attributes a passage to the wrong document inside a single answer.",
        quote: "«the summary sometimes attributes a passage to the wrong document in the same answer.»",
        soWhat: "Citations are why this product is trusted for research, and a misattribution is worse than a missing source: confidently wrong, and it survives being copied into a bank document. Reproduce it before the close. The respondent offered to walk through their use case — worth taking up.",
        sessions: [],
      },
      {
        tag: "Friction",
        tone: "amber",
        title: "The clipboard is still doing the product's job",
        body: "Third month with this finding, now with the mechanism visible: dead clicks land on the body of the answer, ten or more times per heavy session, immediately before the user selects that same text by hand and copies it. They are clicking what they want to take, and it is not clickable.",
        soWhat: "A copy affordance on each recommendation block converts an intent users are expressing constantly and failing at. Smaller than an export feature, and the sessions show exactly where it goes.",
        sessions: [{ id: "S-11", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/5712976374407001993:556048473952844245:1789726951070", place: "Spain" }, { id: "S-12", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8171411454864858635:7305213050275078542:1790004635993", place: "Brazil" }, { id: "S-05", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/1101650464059151204:613502868302385563:1788962855045", place: "US" }, { id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6876446644364478952:5154621503159138924:1788376325917", place: "US" }],
      },
      {
        tag: "Friction",
        tone: "amber",
        title: "The tour interrupts work, and this month it cost a session",
        body: "A user picked a Prompt Gallery suggestion, sent it, and the tour opened over the answer. Nine clicks on Next, one on Done, session over — the answer never read. Two more users skipped the tour within seconds of arriving.",
        soWhat: "Never open the tour over an in-flight query. The fix has been available since August and now has a lost session attached. It also keeps inflating tour completion, at 42% this month, by counting dismissals.",
        sessions: [{ id: "S-14", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/1287693989177158946:2490411062525382262:1790097332800", place: "Colombia" }, { id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6876446644364478952:5154621503159138924:1788376325917", place: "US" }, { id: "S-02", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/1101650464059151204:613502868302385563:1788962855045", place: "Chile · mobile" }],
      },
      {
        tag: "Bug",
        tone: "red",
        title: "Two different failures on load",
        body: "The contextual pills failed to load for one user, with a technical-difficulties banner; they left with nothing. A second session opened with three authentication errors renewing its token, then three minutes of nothing before the first action.",
        soWhat: "Both are invisible in every metric on this dashboard — a session that never gets going still counts as a session. Worth measuring the pill error rate before the pills are opened to all projects.",
        sessions: [{ id: "S-03", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/9143185190976305052:2226269787813896416:1788453965577", place: "US" }, { id: "S-04", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6390604598236346002:8279628477281202381:1788967392967", place: "Uruguay" }, { id: "S-15", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2141187557737431716:8870461315029057820:1790028856859", place: "Uruguay" }],
      },
      {
        tag: "Opportunity",
        tone: "green",
        title: "The contextual surface works when you arrive from a project card",
        body: "The clean contextual session went home carousel, project card, Similar projects, dropdown to Lessons learned, several cards read, one copied. No failure, no confusion about the surface itself.",
        soWhat: "Five months of poor contextual conversion have been read as a problem with the pills. The gap may be upstream, in how people reach them. Test the entry point before investing in the surface.",
        sessions: [{ id: "S-15", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2141187557737431716:8870461315029057820:1790028856859", place: "Uruguay" }],
      },
    ],
    alsoNoted: [
      "Mobile exists and does not work. The one mobile session: question typed in Spanish, never sent, 87 seconds, two auth errors on load.",
      "The feedback survey is being dismissed, not answered — the deepest session closed it twice. One concrete reason CSAT sits at two or three responses a month.",
      "Switching language mid-session sends you back to the start of the list. In a three-language bank, that is a reason not to switch.",
    ],
  },
  october: {
    kicker: "Qualitative — session sweep",
    title: "What people actually do here · 13 sessions, Oct 1–31",
    intro: "Main idea: people use KP to look up a specific operation, and what gets in their way is waiting and sign-in errors. Thirteen sessions read end to end: nine from Oct 1–27 and four added at the close from Oct 28–31, picked from people who searched or opened a pill. A pattern to check, not a measurement.",
    shot: {
      src: shotOct,
      alt: "The Knowledge Platform in Portuguese. The user asks whether there is a Portuguese version. The assistant answers that it only has the English loan proposal for the operation, names the executing agency and guarantor, and offers to summarise or extract the key points in Portuguese. The answer above it ends with a link to the operational sources overview.",
      session: "S-09",
      place: "Brazil · PT",
      url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6710784331649232724:2982347701974588883:1791381202326",
      caption: "One frame from S-09, the clearest case of the month's main pattern. The user came with an operation code and is now on the usual follow-ups: is there a Portuguese version? The assistant says plainly that it only has the English document, says what it does have, and offers a Portuguese summary instead of inventing a translation.",
      redaction: "The user's initials in the two avatars have been replaced with blank discs. Nothing else is altered. No name, email or city appears in the frame; the operation code is a published IDB number.",
    },
    themes: [
      {
        tag: "New use case",
        tone: "green",
        title: "They arrive with an operation code, not a question",
        body: "3 of 13 typed or pasted a code, then asked the same follow-ups: is it approved, is there a Portuguese version, who leads it.",
        soWhat: "Answer those three up front whenever someone enters a code.",
        sessions: [{ id: "S-02", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7700339469860114377:5876844348762331830:1791398332814", place: "US" }, { id: "S-08", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/4499951521660917701:1374514661962380456:1792099300379", place: "Uruguay" }, { id: "S-09", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6710784331649232724:2982347701974588883:1791381202326", place: "Brazil" }],
      },
      {
        tag: "Friction",
        tone: "amber",
        title: "They wait a long time for answers",
        body: "In 4 of 13 sessions, minutes pass between a question and the next action. One ended on a one-word reply; in another the user waited two and a half minutes on a country-strategy question and went back to browsing projects.",
        soWhat: "The console average is 22s, so the wait is not the typical answer: it is the long ones. Look at those slow, open-ended questions first.",
        sessions: [{ id: "S-03", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3833206081754427652:2386757367342388586:1793126326370", place: "ES" }, { id: "S-02", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7700339469860114377:5876844348762331830:1791398332814", place: "US" }, { id: "S-06", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3022122187867622856:6077310078458139911:1793041068147", place: "US" }, { id: "S-10", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7014775597424000811:1323484305986912", place: "Panama" }],
      },
      {
        tag: "Bug",
        tone: "red",
        title: "Sign-in errors on load",
        body: "6 of 13 sessions logged authentication errors in their first seconds (token refresh failing). The page reloaded and they carried on, so no metric shows it.",
        soWhat: "Same error as in September. Count it and pass the error text to whoever owns sign-in.",
        sessions: [{ id: "S-03", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3833206081754427652:2386757367342388586:1793126326370", place: "ES" }, { id: "S-06", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3022122187867622856:6077310078458139911:1793041068147", place: "US" }, { id: "S-09", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6710784331649232724:2982347701974588883:1791381202326", place: "Brazil" }, { id: "S-10", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7014775597424000811:1323484305986912", place: "Panama" }, { id: "S-11", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8244086041508871258:5030671919959505585", place: "US" }, { id: "S-13", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3481753423836574330:6024231333231114119", place: "US" }],
      },
      {
        tag: "Opportunity",
        tone: "green",
        title: "Pills are a quick look, not a destination",
        body: "Of 5 pill sessions, three were quick looks. The two longer ones were tours: one person stepped through every pill of two projects in five minutes and copied one card; another sat four minutes on a Data pill and left with nothing copied.",
        soWhat: "A link from the pill to the Assistant, carrying the project, would give the quick lookers a next step.",
        sessions: [{ id: "S-05", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3342387239912624474:7173635749571822276:1793117543535", place: "US" }, { id: "S-07", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8381765414344869013:6520275666541052331:1792614109997", place: "Brazil" }, { id: "S-06", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3022122187867622856:6077310078458139911:1793041068147", place: "US" }, { id: "S-12", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6897932329812509550:8723128915685074442", place: "US" }, { id: "S-13", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3481753423836574330:6024231333231114119", place: "US" }],
      },
      {
        tag: "Bug",
        tone: "red",
        title: "A Data pill opened on an error page",
        body: "In 1 of 13 sessions, opening the Data pill of a project in preparation landed on the technical-difficulties page. The user clicked back to home and tried another project.",
        soWhat: "One case. Check whether Data pills fail for projects in preparation before reading the Data pill numbers.",
        sessions: [{ id: "S-10", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7014775597424000811:1323484305986912", place: "Panama" }],
      },
    ],
    alsoNoted: [
      "No way to edit the last question: one user copied it, pasted it back and re-sent it three times.",
      "The tour was skipped or closed in five sessions within seconds; three of thirteen finished it. In one it appeared after the user had already typed a question.",
      "All thirteen were on desktop. No mobile in this sample.",
    ],
    note: "Closed Nov 4 over the full month: S-01 to S-09 from Oct 1–27, S-10 to S-13 from Oct 28–31 (product team excluded by email before reading). The screenshot was reviewed and the avatars blanked. Sessions show country only. The links need a FullStory login.",
  },
  august: {
    kicker: "Qualitative — session sweep",
    title: "What people actually do here · sampled Aug 1–28",
    intro: "Ten sessions read end to end, drawn from the first 28 days of the closed month and sampled across the funnels above: some who searched and copied, some who searched and left, some who opened a pill and stopped. Read for what people came to do, what they took away, and what got in the way.",
    shot: {
      src: shotAug,
      alt: "The Knowledge Platform mid-session, in Portuguese: the user asks which publication had the most downloads this year, the assistant answers that it cannot determine it from the available excerpts and offers two alternatives instead, with numbered citations, and the sources panel is open on the right listing the exact pages behind the answer.",
      session: "S-01",
      place: "US · PT",
      url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7565401595892116325:8957290326761001086:1787593501626",
      caption: "One frame from S-01, working in Portuguese. Asked which publication had the most downloads this year, the assistant says plainly that it cannot determine that from the excerpts it has, and offers two things it can do instead — then cites the passages that back the statement, with the sources panel open on the right at page level. It is not the product at its most impressive, and that is why it is here: the most common failure mode of a tool like this is inventing a ranking, and this is what declining to do so looks like.",
      redaction: "The user's profile photo has been replaced with a blank disc in the two places it appeared. Nothing else is altered. No name, email or city appears in the frame; the document codes are published IDB operation numbers.",
    },
    themes: [
      {
        tag: "New use case",
        tone: "green",
        title: "They are drafting documents, not searching",
        body: "One user pasted their own draft of a Technical Cooperation document into the search box and asked KP to write sections of it — first the complementarity paragraph, then the strategic alignment section, pasting institutional policy codes in one at a time to anchor it. Six turns, a language switch mid-way, and two copies out. Another asked for a synthesis of the whole publications catalogue.",
        quote: "«Genera el párrafo de complementariedad para el TC…» → «Now write the strategic alignment section for this tc» → «make it in english»",
        soWhat: "The funnel counts this as a search. It is not search — it is co-drafting operational documents. If the pattern holds, there is a second product inside KP that is neither measured nor designed for, and for that cohort copying is the success metric, not a middle step.",
        sessions: [{ id: "S-02", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2087297882966389573:6903920404006871149:1787589165062", place: "US" }, { id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7565401595892116325:8957290326761001086:1787593501626", place: "US · PT" }],
      },
      {
        tag: "Coverage gap",
        tone: "amber",
        title: "They ask for internal documents by code, and come up empty",
        body: "A first-time user asked the same institutional code three different ways in ninety seconds, then gave up and copied their own question rather than an answer. Others went looking for a country office reference and for the latest thematic framework document the same way. One more had to spell an acronym out for the assistant: after asking what datasets were available for “ddp”, they followed up with “i'm refering to development data partnership”.",
        quote: "«What is the AM-130?» → «there is not a policy for IDB with the number AM-130?» → «how about a policy AM130?»",
        soWhat: "People expect KP to resolve institutional identifiers. That is a corpus decision, not an interface one: either those documents get indexed, or the answer should say plainly that they are out of scope instead of leaving the user to rephrase three times.",
        sessions: [{ id: "S-04", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8776490989051868405:8723719147691481278:1787229869553", place: "Trinidad & Tobago" }, { id: "S-05", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6636408624766522658:741274092150010840:1787587515051", place: "US" }, { id: "S-02", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2087297882966389573:6903920404006871149:1787589165062", place: "US" }, { id: "S-10", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8192601472824594449:7614234428696124370:1787670466294", place: "US" }],
      },
      {
        tag: "Friction",
        tone: "amber",
        title: "The tour fires on top of work in progress",
        body: "One user typed a query, hit search, and only then did the guided tour appear — a dead click on the overlay, then nine consecutive Next presses to clear it. Another finished the tour, returned home, and restarted it by accident. A third had to hit Skip tour in the middle of composing a question. A fourth, in the final week, was interrupted twice in the same session — once before typing and once fifty seconds after, mid-query, taking eight more Next presses to clear.",
        soWhat: "It reframes tour completion at 44%: some of those completions are people dismissing a modal that covered their screen. Changing the trigger so it never interrupts an in-flight query is cheap and removes friction from the first minute.",
        sessions: [{ id: "S-05", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6636408624766522658:741274092150010840:1787587515051", place: "US" }, { id: "S-06", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/5524894797722372646:3737740748395617114:1787608366913", place: "US" }, { id: "S-04", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8776490989051868405:8723719147691481278:1787229869553", place: "Trinidad & Tobago" }, { id: "S-10", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8192601472824594449:7614234428696124370:1787670466294", place: "US" }],
      },
      {
        tag: "Bug",
        tone: "red",
        title: "The source panel button does not answer the first click",
        body: "Four dead clicks in a row on the sources overview control. The user then highlighted the text — the is-this-a-button-or-just-words gesture — and only on the sixth attempt did the panel open.",
        soWhat: "This is the same control behind the source-panel line added to the funnels above. August's 9 of 86 may be measuring how hard the button is to hit as much as how much people want sources. Worth fixing before reading that series as a behavioural signal.",
        sessions: [{ id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7565401595892116325:8957290326761001086:1787593501626", place: "US · PT" }],
      },
      {
        tag: "Opportunity",
        tone: "blue",
        title: "When the panel does open, people verify page by page",
        body: "One user opened the sources panel and stayed in it for over four minutes, moving back and forth between page 22 and page 23 of the same project completion report — each one twice, with long pauses in between. It is the deepest single use of any surface in the sample.",
        soWhat: "Sources are not a decorative citation strip: at least some people read them at page level to check the answer against the document. Read together with the dead-click finding above, that argues for fixing the way in rather than reconsidering the feature — the users who do get in use it hard.",
        sessions: [{ id: "S-09", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7270254094798170140:617292026168710387:1787765990166", place: "US" }],
      },
      {
        tag: "Opportunity",
        tone: "blue",
        title: "They re-run their own query by hand, through the clipboard",
        body: "One user highlighted their own question on screen, copied it, pasted it into the follow-up box and changed the ending — narrowing the same search by region. They repeated that cycle four times, and downloaded a response along the way. Two more did the same in the final week: one swapped “publications” for “PCRs” to re-scope an identical question, the other re-ran a dataset query and exported the answer to XLSX.",
        soWhat: "There is no way to edit and re-run a query. Iterative refinement is already happening, done by hand with copy and paste. An edit-and-ask-again affordance is among the cheapest changes with a direct return in the funnel.",
        sessions: [{ id: "S-03", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/1324103570649541372:6138236451682504889:1787250249769", place: "US" }, { id: "S-09", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7270254094798170140:617292026168710387:1787765990166", place: "US" }, { id: "S-10", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8192601472824594449:7614234428696124370:1787670466294", place: "US" }],
      },
    ],
    alsoNoted: [
      "Genuinely multilingual, and people switch mid-session: Portuguese, Spanish and English all appeared in ten sessions, and one user queried in Spanish then asked for the answer in English. Input language does not predict output language.",
      "The pills behave like navigation, not like a destination. Three sessions opened a pill from a project card and ended there or moved on — one left the tab parked for sixteen minutes. That fits the 1-of-32 in the contextual funnel: it is a link inside the project, not a surface where extraction happens.",
      "Two sessions opened with silent authentication errors in the console (token refresh timing out). No visible failure, but one of them was followed by mouse thrashing — worth checking whether it delays the first answer.",
    ],
    note: "Method: 10 sessions, segment Sin DEV, sampled across funnel strata (completed / dropped after search / opened a pill and stopped); eight from Aug 1–24 and two added from the Aug 25–28 window, which surfaced no new failure mode — the two new sessions reinforced the coverage, friction and clipboard findings and added the page-level source reading. Directional, not representative — at this sample size these are patterns worth checking, never percentages. Anonymised: no names, no emails, no cities. Session links open in FullStory and require an account.",
  },
};

// ── COHORTES DE RETENCION ─────────────────────────────────
// Cada cohorte son los usuarios vistos por primera vez en ese mes (mismo
// segmento que first_time). Las columnas son cuantos de esos siguen activos
// N meses despues. Receta en el skill, §3bis.
const COHORTS = {
  october: {
    title: "Retention by cohort · Apr–Oct 2026",
    intro: "Each row is the group of people who used KP for the first time in that month. The columns count how many of that same group came back one, two, three… months later. Segment Sin DEV; coming back means a visit to the KP home in that later month. September and October columns added at the October close (Nov 4).",
    cols: ["M+1", "M+2", "M+3", "M+4", "M+5", "M+6"],
    rows: [
      { cohort: "April",     size: 411, values: [62, 36, 31, 31, 36, 25] },
      { cohort: "May",       size: 175, values: [23, 15, 17, 12, 12, null] },
      { cohort: "June",      size: 202, values: [27, 23, 18, 10, null, null] },
      { cohort: "July",      size: 86,  values: [8, 7, 7, null, null, null] },
      { cohort: "August",    size: 125, values: [16, 8, null, null, null, null] },
      { cohort: "September", size: 110, values: [13, null, null, null, null, null] },
      { cohort: "October",   size: 79,  values: [null, null, null, null, null, null] },
    ],
    note: "October's own cohort has no month after it yet. Percentages are of each cohort's own size. Control: rebuilding July and October with their own month as the window gives 86 and 79, the published new-user counts. Sizes for August and September are the published new-user counts (the segment gives 107 for September; see the September view).",
    takeaways: [
      {
        lead: "The first-month slide stopped after July.",
        body: "Second-month return was 15% for April, 13% for May and June, 9% for July — and then 13% for August and 12% for September. July looks like the low point, not the start of a trend.",
      },
      {
        lead: "October was a weak month for every cohort at once.",
        body: "April's cohort went from 36 in September to 25 in October, June's from 18 to 10, August's from 16 to 8. When every row drops in the same month, the cause is the month (October had 209 users against 267 in September), not the age of the cohort.",
      },
      {
        lead: "The floor is still there.",
        body: "About one in sixteen of April's intake is still coming back six months later. Whoever survives the first two months tends to stay; the second visit remains the place to push.",
      },
    ],
  },
  august: {
    title: "Retention by cohort · Apr–Aug 2026",
    intro: "Each row is the group of people who used KP for the first time in that month. The columns count how many of that same group came back one, two, three and four months later. Segment Sin DEV; coming back means a visit to the KP home in that later month.",
    cols: ["M+1", "M+2", "M+3", "M+4"],
    rows: [
      { cohort: "April",  size: 411, values: [62, 36, 31, 31] },
      { cohort: "May",    size: 175, values: [23, 15, 17, null] },
      { cohort: "June",   size: 202, values: [27, 23, null, null] },
      { cohort: "July",   size: 86,  values: [8, null, null, null] },
    ],
    note: "August's own cohort has no month after it yet, so it has no row. Percentages are of each cohort's own size, which is why a smaller absolute number can be a higher rate.",
    takeaways: [
      {
        lead: "The first month is where they are lost, and it is getting worse.",
        body: "Of every hundred people who arrive, roughly ninety never come back the following month — and the trend is downward: 15% of April's cohort returned in May, 13% of May's in June, 13% of June's in July, and only 9% of July's in August. Whatever is happening in the first visit is converting fewer people to a second one now than it did at launch.",
      },
      {
        lead: "But the curve flattens, and that floor is the real asset.",
        body: "April's cohort drops from 15% to 9% to 7.5% and then stops: the same 31 people are still there in both July and August. May's even ticks up, from 15 in July to 17 in August. So the loss is front-loaded — whoever survives the first two months tends to stay. About one in thirteen of every intake becomes permanent.",
      },
      {
        lead: "What this says about where to push.",
        body: "Reach is not the constraint: 1,943 people, 27% of staff and consultants, have already used KP at least once. The constraint is the second visit. Moving first-month retention from 9% to 15% would add more monthly users than another two hundred first-timers would, because the first-timers mostly leave and the retained ones compound.",
      },
    ],
  },
};

function Takeaways({ items, style }) {
  return (
    <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.6, ...style }}>
      {items.map((t, i) => (
        <Fragment key={i}>
          {i > 0 && <><br /><br /></>}
          <strong>{t.lead}</strong> {t.body}
        </Fragment>
      ))}
    </div>
  );
}

FUNNELS.november = {
  openSearch: {
    title: "Open Search",
    intro: "Someone asks a question in the search box, then takes content away. Unique users, same session, segment Sin DEV. Full month, Nov 1–30 (funnel 285810872).",
    steps: [
      { label: "Opens KP", n: 213 },
      { label: "Runs a search", n: 57, time: "29s" },
      { label: "Highlights content", n: 19, time: "1m 38s" },
      { label: "Copies it", n: 14, time: "1.2s" },
    ],
    compare: [227, 63, 23, 16],
    compareLabel: "October (full month)",
    note: "6.6% end to end (14 of 213), close to October's 7.0%. 27% of those who enter run a search (28% in October), a third of searchers highlight and three in four of those copy. November had an access incident during which Open Search returned no results, so part of the gap after the search is that, not the product.",
  },
  contextual: {
    title: "Contextual search · pills",
    intro: "Someone opens a pill — Similar Projects, Lessons Learned, Literature, Institutional Documents or Data — then takes content away. Same entry point as above (funnel 2064499775).",
    steps: [
      { label: "Opens KP", n: 213 },
      { label: "Opens a pill", n: 31, time: "1m 11s" },
      { label: "Highlights content", n: 8, time: "36s" },
      { label: "Copies it", n: 3, time: "1.6s" },
    ],
    compare: [227, 43, 11, 3],
    compareLabel: "October (full month)",
    note: "15% of those who enter open a pill (19% in October); 8 highlight and 3 copy, the same 3 as October. The pills are opened and read; very little is taken away.",
  },
  synthesis: [
    { lead: "Reading the two together.", body: "Both start from the same 213 people. Open Search pulls 27% into a query and the pills 15%, both a little below October. Extraction holds: 14 people copied from Open Search (16 in October) and 3 from the pills (3 in October)." },
  ],
};

QUALITATIVE.november = {
  kicker: "Qualitative — session sweep",
  title: "What people actually do here · 27 sessions, Nov 1–26",
  intro: "Main idea: November brings people who ask how the Bank itself works (procurement, guidelines, indicators) and people who want a file or a list, and they keep running into the same walls: the tour reappearing, sign-in errors and answers that describe instead of delivering. 27 sessions read end to end: 15 from Nov 1–15 and 12 more from Nov 16–26, picked from people outside the team with long sessions. A pattern to check, not a measurement.",
  themes: [
    {
      tag: "New use case", tone: "green",
      title: "People ask how the Bank works, not only about operations",
      body: "6 of 27 asked about the Bank's own rules: procurement, Procure+, corporate social responsibility, whether projects must include Impact Framework indicators, what to do when a Representative or operations chief changes, and example result indicators for a sector. They go straight to the Assistant.",
      soWhat: "Decide whether Bank policies and guidelines are in scope; if they are, they need their own sources and should be answered with the official document.",
      sessions: [{ id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2599058149733803098:7539597611380940646", place: "Nicaragua" }, { id: "S-02", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8767706477470883920:406618410114183783", place: "US" }, { id: "S-03", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/4381841674866844405:4246670838989697588", place: "US" }, { id: "S-18", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8686163539319335102:5085924459136697538", place: "US" }, { id: "S-21", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/171529110031407021:291727898255960439", place: "Haiti" }, { id: "S-26", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8483831089357006574:4717778470205327384", place: "Brazil" }],
    },
    {
      tag: "Friction", tone: "amber",
      title: "The tour comes back when they open the Assistant",
      body: "In 6 of 27 sessions the tour played again on opening the Assistant, after it had already run on the home page; some clicked the overlay several times before finding Next. One new person clicked through 13 steps before doing anything.",
      soWhat: "Show the tour once per person, not once per surface.",
      sessions: [{ id: "S-09", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/67609409589040511:4473051150397881639", place: "US" }, { id: "S-04", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2673966059000407161:6538456603853024203", place: "US" }, { id: "S-01", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2599058149733803098:7539597611380940646", place: "Nicaragua" }, { id: "S-05", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8650985004163167926:8780044103429452727", place: "Costa Rica" }, { id: "S-20", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/5505480281251794450:7842022096800647954", place: "Paraguay" }, { id: "S-21", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/171529110031407021:291727898255960439", place: "Haiti" }, { id: "S-22", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7139592509561356034:8823281941990722202", place: "Colombia" }],
    },
    {
      tag: "Friction", tone: "amber",
      title: "What they look for is not a filter",
      body: "BID Lab's portfolio and instrument acronyms (PBR, PBL) are not in the filters. People try the project search, find nothing and move on: one typed \"Colombia 2025\" in the project search, waited, cleared it and browsed by year instead; another filtered by instrument codes (TCP, CON, IGR, LON) one by one.",
      soWhat: "Add BID Lab as a unit and recognise instrument acronyms in search.",
      sessions: [{ id: "S-04", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2673966059000407161:6538456603853024203", place: "US" }, { id: "S-05", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8650985004163167926:8780044103429452727", place: "Costa Rica" }, { id: "S-06", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/4573612796312222950:4593530053901507562", place: "US" }, { id: "S-07", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/639356894798455068:5567558752131036051", place: "US" }, { id: "S-22", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7139592509561356034:8823281941990722202", place: "Colombia" }, { id: "S-20", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/5505480281251794450:7842022096800647954", place: "Paraguay" }],
    },
    {
      tag: "Opportunity", tone: "green",
      title: "They want the file or the list, not a description of it",
      body: "A TOR template in Word, the signed PDFs of an agreement, OVE's evaluations of a country, all technical cooperations run by one executing agency, a list of a country's knowledge products: in each case the answer described instead of listing. One person waited half an hour and asked again; another replied \"I don't understand the difficulty\". Part of this overlaps with the November access incident, when Open Search returned no results.",
      soWhat: "When the request names a file or asks for a list, answer with links or a table first, and say plainly when the list cannot be built.",
      sessions: [{ id: "S-08", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/4282654232742870628:2596028697713935858", place: "Jamaica" }, { id: "S-15", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/3912975034453554419:7349797847542864949", place: "US" }, { id: "S-14", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7700339469860114377:1495595327053697586", place: "US" }, { id: "S-16", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6095386194707974248:2451682861831445209", place: "Brazil" }, { id: "S-22", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/7139592509561356034:8823281941990722202", place: "Colombia" }],
    },
    {
      tag: "Bug", tone: "red",
      title: "Sign-in errors, a stuck Assistant and cards that will not open",
      body: "11 of 27 sessions logged token-refresh errors in their first seconds, as in September and October; one ended in a sign-in redirect loop. A plain greeting left the Assistant on \"Searching for information\" for over three minutes, likely during the November access incident. A project card closed four times before it opened, and Data on a closed project led to the 'technical difficulties' page.",
      soWhat: "Same sign-in error for a third month: pass the error text to whoever owns it, with the stuck greeting and the card that will not open.",
      sessions: [{ id: "S-09", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/67609409589040511:4473051150397881639", place: "US" }, { id: "S-03", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/4381841674866844405:4246670838989697588", place: "US" }, { id: "S-11", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/8498154331827484921:4995804829850843062", place: "Colombia" }, { id: "S-13", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/4084266282714615360:6576839236173710399", place: "Bolivia" }, { id: "S-19", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2994935208579119709:8233092839308281482", place: "Colombia" }, { id: "S-27", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/2636587517223743559:8668730582786970698", place: "Costa Rica" }, { id: "S-17", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/429515138289551212:6577715582295066911", place: "Brazil" }, { id: "S-16", url: "https://app.fullstory.com/ui/o-22MBKV-na1/session/6095386194707974248:2451682861831445209", place: "Brazil" }],
    },
  ],
  alsoNoted: [
    "One person went through every pill of one operation, then the Assistant, then the FAQs and finished on Create your lesson (S-10, US).",
    "Someone opened the Assistant and closed it at once to browse by country; the structured navigation is still the first choice for those who know their project (S-12, US).",
    "Lessons are read, not only opened: one person read two lessons of a Colombian operation, highlighted passages and clicked a card expecting it to expand (S-25, US).",
    "Someone asked in Spanish, got no useful answer and pasted the same question in English (S-21, Haiti).",
    "People copy their own question back out of the Assistant, a sign they reuse it elsewhere or plan to ask again (S-18, US; S-26, Brazil).",
  ],
  note: "Sessions are cited by number and country only. No names, emails or cities are published. Operation codes are public IDB numbers.",
};

function FunnelSection({ f }) {
  const Card = ({ block, children, accent }) => (
    <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px", ...(accent ? { borderLeft: `3px solid ${accent}` } : {}) }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>{block.title}</div>
      <div style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, marginBottom: 16 }}>{block.intro}</div>
      {children}
    </div>
  );
  return (
    <>
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔻 Conversion funnels (live via MCP)</div>

      <Card block={f.openSearch}>
        <FunnelChart steps={f.openSearch.steps} compare={f.openSearch.compare} compareLabel={f.openSearch.compareLabel} note={f.openSearch.note} derived={f.openSearch.derived} />
      </Card>

      <Card block={f.contextual}>
        <FunnelChart steps={f.contextual.steps} compare={f.contextual.compare} compareLabel={f.contextual.compareLabel} note={f.contextual.note} derived={f.contextual.derived} />
      </Card>

      <Takeaways items={f.synthesis} style={{ borderRadius: R.lg, padding: "14px 18px" }} />

      {/* Los tres bloques que siguen son analisis cross-mes, no del mes: van
          solo en la vista mas reciente. Ausentes en los meses anteriores. */}
      {f.pills && (
        <Card block={f.pills}>
          <PillBreakdown rows={f.pills.rows} note={f.pills.note} />
          <Takeaways items={f.pills.takeaways} style={{ marginTop: 14 }} />
        </Card>
      )}

      {f.pillMonthly && (
        <Card block={f.pillMonthly}>
          <PillMonthlyTable months={f.pillMonthly.months} rows={f.pillMonthly.rows} note={f.pillMonthly.note} />
          <Takeaways items={f.pillMonthly.takeaways} style={{ marginTop: 14 }} />
        </Card>
      )}

      {f.lwaShare && (
        <Card block={f.lwaShare} accent={RED}>
          <FunnelChart steps={f.lwaShare.steps} note={f.lwaShare.note} />
        </Card>
      )}

      {f.lwa && (
        <Card block={f.lwa} accent={RED}>
          <FunnelChart steps={f.lwa.steps} note={f.lwa.note} />
        </Card>
      )}
    </>
  );
}


function SessionShot({ shot }) {
  return (
    <figure style={{ margin: "0 0 18px 0", borderTop: `1px solid ${BDR}`, borderBottom: `1px solid ${BDR}`, padding: "14px 0" }}>
      <a href={shot.src} target="_blank" rel="noopener noreferrer" style={{ display: "block", maxWidth: 720, marginBottom: 8 }}>
        <img src={shot.src} alt={shot.alt}
             style={{ width: "100%", height: "auto", display: "block", border: `1px solid ${BDR}`, borderRadius: R.md, background: SURF }} />
      </a>
      <figcaption style={{ maxWidth: 720, fontSize: T.xs, color: INK2, lineHeight: 1.6, fontFamily: FONT }}>
        {shot.caption}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
          <a href={shot.url} target="_blank" rel="noopener noreferrer"
             style={{ fontSize: T.micro, color: BLUE_D, textDecoration: "underline", textUnderlineOffset: 2, border: `1px solid ${BDR}`, borderRadius: R.pill, padding: "3px 9px", whiteSpace: "nowrap" }}>
            ▸ watch {shot.session} · {shot.place}
          </a>
          <a href={shot.src} target="_blank" rel="noopener noreferrer"
             style={{ fontSize: T.micro, color: BLUE_D, textDecoration: "underline", textUnderlineOffset: 2, border: `1px solid ${BDR}`, borderRadius: R.pill, padding: "3px 9px", whiteSpace: "nowrap" }}>
            ⤢ full size
          </a>
        </div>
        <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5, marginTop: 8 }}>{shot.redaction}</div>
      </figcaption>
    </figure>
  );
}

function QualitativeSection({ q }) {
  const TONE = { green: GREEN, amber: AMBER, red: RED, blue: BLUE_D };
  return (
    <>
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔎 {q.kicker}</div>
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>{q.title}</div>
        <div style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, marginBottom: 16 }}>{q.intro}</div>

        {q.shot && <SessionShot shot={q.shot} />}

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {q.themes.map((t, i) => (
            <div key={i} style={{ borderTop: i > 0 ? `1px solid ${BDR}` : "none", paddingTop: i > 0 ? 14 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <span style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: 600, color: ON_ACCENT, background: TONE[t.tone], borderRadius: R.sm, padding: "3px 7px", whiteSpace: "nowrap" }}>{t.tag}</span>
                <span style={{ fontSize: T.md, fontWeight: 600, color: INK, lineHeight: 1.35 }}>{t.title}</span>
              </div>
              <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.6, margin: "0 0 8px 0", fontFamily: FONT }}>{t.body}</p>
              {t.quote && (
                <div style={{ fontSize: T.xs, color: INK2, fontStyle: "italic", lineHeight: 1.6, borderLeft: `2px solid ${BDR}`, paddingLeft: 10, margin: "0 0 8px 0", overflowWrap: "anywhere" }}>{t.quote}</div>
              )}
              <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "8px 11px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.6, marginBottom: 8 }}>
                <strong>So what.</strong> {t.soWhat}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {t.sessions.map((sn, j) => (
                  <a key={j} href={sn.url} target="_blank" rel="noopener noreferrer"
                     style={{ fontSize: T.micro, color: BLUE_D, textDecoration: "underline", textUnderlineOffset: 2, border: `1px solid ${BDR}`, borderRadius: R.pill, padding: "3px 9px", whiteSpace: "nowrap" }}>
                    ▸ watch {sn.id} · {sn.place}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        {q.alsoNoted && (
          <div style={{ marginTop: 16, borderTop: `1px solid ${BDR}`, paddingTop: 14 }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Also noted</div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: T.xs, color: INK2, lineHeight: 1.7, fontFamily: FONT }}>
              {q.alsoNoted.map((a, i) => <li key={i} style={{ marginBottom: 4 }}>{a}</li>)}
            </ul>
          </div>
        )}

        {q.note && <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5, marginTop: 14 }}>{q.note}</div>}
      </div>
    </>
  );
}



function CohortTable({ cols, rows, note }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: T.sm, minWidth: 300 }}>
          <thead>
            <tr style={{ color: INK3, fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              <th style={{ textAlign: "left", padding: "0 0 6px", fontWeight: 500 }}>Cohort</th>
              <th style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>Size</th>
              {cols.map((c, i) => (
                <th key={i} style={{ textAlign: "right", padding: "0 0 6px 8px", fontWeight: 500 }}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${BDR}` }}>
                <td style={{ padding: "7px 0", color: INK, fontWeight: 500 }}>{r.cohort}</td>
                <td style={{ padding: "7px 0 7px 8px", textAlign: "right", color: INK3, fontVariantNumeric: "tabular-nums" }}>{r.size}</td>
                {r.values.map((v, j) => {
                  if (v == null) return <td key={j} style={{ padding: "4px 0 4px 8px", textAlign: "right", color: BDR }}>·</td>;
                  const pct = v / r.size * 100;
                  return (
                    <td key={j} style={{ padding: "4px 0 4px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                      <div style={{ background: `color-mix(in srgb, ${BLUE} ${Math.round((0.06 + Math.min(pct / 16, 1) * 0.22) * 100)}%, ${SURF})`, borderRadius: R.sm, padding: "3px 5px", color: INK }}>
                        {v} <span style={{ color: INK2, fontWeight: 400 }}>· {pct.toFixed(1)}%</span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>{note}</div>}
    </div>
  );
}

function CohortSection({ c }) {
  return (
    <>
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔁 Retention by cohort</div>
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>{c.title}</div>
        <div style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, marginBottom: 16 }}>{c.intro}</div>
        <CohortTable cols={c.cols} rows={c.rows} note={c.note} />
        <Takeaways items={c.takeaways} style={{ marginTop: 14 }} />
      </div>
    </>
  );
}


// ── METRIC CARD (compartido) ──────────────────────────────
// Un solo lugar para las tarjetas de métrica de los 5 meses.
// Hay tres diseños reales, no cinco: "april" (valor en flex con elipsis y
// soporte de bandera), "classic" (mayo/junio/julio: badge de benchmark +
// momentum) y "august" (sin benchmark, con tooltip de definición).
// Las tres se preservan tal cual estaban; render verificado byte a byte.
function MonthMetricCard({ label, value, desc, accent, small, bench, momentum, meta, flagCode, variant = "classic", momentumLabel = "last month" }) {
  let badge = null;
  if (value && value !== "—" && bench != null) {
    const numVal = parseFloat(String(value).replace(/[^0-9.]/g, ""));
    if (!isNaN(numVal) && bench > 0) {
      const ratio = numVal / bench;
      const pctDiff = Math.round(Math.abs(ratio - 1) * 100);
      const higher = ratio >= 1;
      badge = { label: higher ? `↑ ${pctDiff}%` : `↓ ${pctDiff}%`, isGood: higher };
    }
  }
  let momentumBadge = null;
  if (value && value !== "—" && momentum != null) {
    const numVal = parseFloat(String(value).replace(/[^0-9.]/g, ""));
    if (!isNaN(numVal) && momentum > 0) {
      const ratio = numVal / momentum;
      const pctDiff = Math.round(Math.abs(ratio - 1) * 100);
      const higher = ratio >= 1;
      momentumBadge = { label: higher ? `↑${pctDiff}%` : `↓${pctDiff}%` };
    }
  }

  if (variant === "april") {
    const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
    return (
    <div style={{ background: accent ? BLUE_L : SURF, border: `1px solid ${accent ? BLUE_M : BDR}`, borderRadius: R.lg, padding: "16px 18px" }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: accent ? BLUE_D : INK3, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
        <span>{label}</span>
        {meta && META[meta] && <MetricInfo m={META[meta]} />}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, overflow: "hidden" }}>
        {flagCode && <span style={{ fontSize: T.h3, lineHeight: 1, flexShrink: 0 }}>{flag(flagCode)}</span>}
        <div style={{
          fontSize: flagCode ? 14 : small ? 16 : 28,
          fontWeight: 500,
          letterSpacing: flagCode || small ? "-0.01em" : "-0.03em",
          lineHeight: 1.2,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          color: value && value !== "—" ? (accent ? BLUE_D : INK) : BDR
        }}>{value || "—"}</div>
      </div>
      {desc && <div style={{ fontSize: T.micro, color: accent ? BLUE : INK3, lineHeight: 1.4, marginBottom: badge ? 6 : 0 }}>{desc}</div>}
      {badge && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: badge.isGood ? GREEN_L : RED_L, color: badge.isGood ? GREEN : RED }}>
            {badge.label} vs monthly avg
          </span>
          <span style={{ fontSize: T.micro, color: INK3 }}>({bench})</span>
        </div>
      )}
    </div>
    );
  }

  if (variant === "august") {
    const m = meta ? META[meta] : null;
    return (
      <div style={{ background: accent ? BLUE_L : SURF, border: `1px solid ${accent ? BLUE_M : BDR}`, borderRadius: R.lg, padding: "16px 18px", position: "relative" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: accent ? BLUE_D : INK3, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
          <span>{label}</span>
          {m && <MetricInfo m={m} />}
        </div>
        <div style={{ fontSize: small ? 16 : 28, fontWeight: 500, letterSpacing: small ? "-0.01em" : "-0.03em", lineHeight: 1.2, color: value && value !== "—" ? (accent ? BLUE_D : INK) : BDR }}>{value || "—"}</div>
        {desc && <div style={{ fontSize: T.micro, color: accent ? BLUE : INK3, lineHeight: 1.4, marginTop: 6 }}>{desc}</div>}
        {momentumBadge && (
          <div style={{ marginTop: 4 }}>
            <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: momentumBadge.label.startsWith("↑") ? GREEN_L : RED_L, color: momentumBadge.label.startsWith("↑") ? GREEN : RED }}>
              {momentumBadge.label} vs {momentumLabel} ({momentum})
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ background: accent ? BLUE_L : SURF, border: `1px solid ${accent ? BLUE_M : BDR}`, borderRadius: R.lg, padding: "16px 18px" }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: accent ? BLUE_D : INK3, marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}>
        <span>{label}</span>
        {meta && META[meta] && <MetricInfo m={META[meta]} />}
      </div>
      <div style={{ fontSize: small ? 16 : 28, fontWeight: 500, letterSpacing: small ? "-0.01em" : "-0.03em", lineHeight: 1.2, color: value && value !== "—" ? (accent ? BLUE_D : INK) : BDR }}>{value || "—"}</div>
      {desc && <div style={{ fontSize: T.micro, color: accent ? BLUE : INK3, lineHeight: 1.4, marginTop: 6, marginBottom: (badge || momentumBadge) ? 6 : 0 }}>{desc}</div>}
      {badge && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4, flexWrap: "wrap" }}>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: badge.isGood ? GREEN_L : RED_L, color: badge.isGood ? GREEN : RED }}>
            {badge.label} vs monthly avg
          </span>
          <span style={{ fontSize: T.micro, color: INK3 }}>({bench})</span>
          {momentumBadge && <span style={{ fontSize: T.micro, color: INK3 }}>· {momentumBadge.label} vs {momentumLabel} ({momentum})</span>}
        </div>
      )}
      {!badge && momentumBadge && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
          <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: momentumBadge.label.startsWith("↑") ? GREEN_L : RED_L, color: momentumBadge.label.startsWith("↑") ? GREEN : RED }}>
            {momentumBadge.label} vs {momentumLabel} ({momentum})
          </span>
        </div>
      )}
    </div>
  );
}

// ── METRIC INFO TOOLTIP ───────────────────────────────────
function MetricInfo({ m }) {
  const [open, setOpen] = useState(false);
  const dot = m.src === "mcp" || m.src === "ledger" ? GREEN : m.src === "pending" ? INK3 : AMBER;
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      <button
        type="button"
        aria-label={`How this metric is calculated: ${m.def}`}
        onClick={() => setOpen(o => !o)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        style={{ width: 16, height: 16, borderRadius: R.pill, border: `1px solid ${BDR_2}`, background: SURF, color: INK2, fontSize: T.micro, lineHeight: 1, padding: 0, cursor: "help", fontFamily: "inherit", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
      >i</button>
      {open && (
        <span role="tooltip" style={{ position: "absolute", bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)", zIndex: 50, width: 240, background: INK, color: ON_ACCENT, borderRadius: R.md, padding: "10px 12px", boxShadow: "0 4px 16px rgba(0,0,0,.22)", textTransform: "none", letterSpacing: 0, fontWeight: 400 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: R.pill, background: dot, flexShrink: 0 }} />
            <span style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2 }}>{SRC_LABEL[m.src]}</span>
          </span>
          <span style={{ display: "block", fontSize: T.xs, lineHeight: 1.5, color: ON_DARK }}>{m.def}</span>
          {m.id && (
            <span style={{ display: "block", marginTop: 7, paddingTop: 6, borderTop: "1px solid rgba(255,255,255,.15)", fontSize: T.micro, color: ON_DARK_2 }}>
              metric_id <code style={{ color: ON_DARK_2 }}>{m.id}</code>
            </span>
          )}
        </span>
      )}
    </span>
  );
}

// ── AUGUST MONTHLY VIEW ───────────────────────────────────
function AugustMonthly() {
  const MONTH = "August 2026";
  const [showAllCountries, setShowAllCountries] = useState(false);

  const MCard = (p) => <MonthMetricCard {...p} variant="august" momentumLabel="July" />;

  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
  const regional = AUGUST.countries.filter(c => c.code !== "US");
  const usData = AUGUST.countries.find(c => c.code === "US");
  const maxUsers = regional[0].users;

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
          <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>{MONTH}</div>
          <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory (live via MCP)</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"],
              ["Month", MONTH],
              ["Users reached", AUGUST.users],
              ["Sessions", AUGUST.sessions],
              ["Prompters", AUGUST.prompters],
              ["Prompts sent", AUGUST.prompts ?? "pending"],
              ["New users", AUGUST.first_time ?? "pending"],
              ["Returning users", AUGUST.returningUsers ?? "pending"],
              ["Tour completion %", AUGUST.tourCompletion != null ? AUGUST.tourCompletion + "%" : "pending"],
              ["Pill pageviews", AUGUST.pillPageviews],
              ["Highlights total", AUGUST.highlighted],
              ["Highlights Open Search", AUGUST.highlightedOpenSearch],
              ["Copies total", AUGUST.copied],
              ["Copies Open Search", AUGUST.copiedOpenSearch],
              ["Source panel clicks (OS)", AUGUST.sourceClicks],
              ["Thumbs up", AUGUST.thumbsUp],
              ["Thumbs down", AUGUST.thumbsDown],
              ["Prompt Gallery clicks", AUGUST.promptGalleryClicks],
              ["Recent Search clicks", AUGUST.recentSearchClicks],
              ["New Search clicks", AUGUST.newSearchClicks],
              ["Latency (average)", AUGUST.latency ?? "pending"],
              ["CSAT", AUGUST.csat ?? "pending"],
              ["LWA: created a lesson (people outside the team)", AUGUST.lwa.creators], ["LWA: copied one out (people)", AUGUST.lwa.copied],
              ["LWA: shared with a colleague (people)", AUGUST.lwa.shared], ["LWA: opened from the catalogue (people)", AUGUST.lwa.viewed], ["LWA: opened a shared lesson (people)", AUGUST.lwa.sharedViewed],
              ["Cumulative users (Sep 1-Aug 31)", "1,943"],
              ["Cumulative prompters (Sep 1-Aug 31)", "859"],
              ["Cumulative penetration", "26.7%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_August_2026_final.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2, display: "flex", alignItems: "center", gap: 6 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-08" />

      {/* Cumulative totals — pulled live via MCP */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to Aug 31, 2026 · live via MCP
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {[
            { label: "Users reached", value: "1,943" },
            { label: "Prompters", value: "859" },
            { label: "Sessions", value: "15,842" },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: "26.7%" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── GENERAL USABILITY ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, marginTop: 8 }}>📊 General Usability (August)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="users" label="Users reached" value={String(AUGUST.users)} desc="Unique people who used KP in August" accent momentum={JULY.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(AUGUST.prompters)} desc={`${Math.round(AUGUST.prompters/AUGUST.users*100)}% of users reached · live via MCP`} accent momentum={JULY.prompters} />
        <MCard meta="firstTime" label="New users" value={String(AUGUST.first_time)} desc={`First-time visitors · other ${AUGUST.users - AUGUST.first_time} are returning from prior months`} momentum={JULY.first_time} />
        <MCard meta="returningUsers" label="Returning users" value={String(AUGUST.returningUsers)} desc={`${Math.round(AUGUST.returningUsers/AUGUST.users*100)}% of users reached · already knew KP before August`} momentum={JULY.returningUsers} />
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(AUGUST.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(AUGUST.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{AUGUST.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${AUGUST.tourCompletion}%`} desc="Users who finished the tour · live via MCP" momentum={JULY.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={String(AUGUST.sessions)} desc="Total for the month" momentum={JULY.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-08").toFixed(1)} s`} desc="Per page view" />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-08"))} desc={`${Math.round(snapshotAt("frequent_users", "2026-08") / AUGUST.users * 100)}% of users reached · ≥4 visits in 28 days`} momentum={snapshotAt("frequent_users", "2026-07")} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-08"))} desc={`${Math.round(snapshotAt("power_users", "2026-08") / AUGUST.users * 100)}% of users reached · ≥8 visits in 28 days`} momentum={snapshotAt("power_users", "2026-07")} />
      </div>

      {/* Geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span>🌎 Geographic Reach — {AUGUST.totalCountries} countries</span><MetricInfo m={META.countries} /></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usData.pct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usData.pct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
              <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                  <span style={{ fontSize: T.micro, color: INK3, flexShrink: 0, marginLeft: 4 }}>{c.users}</span>
                </div>
                <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                  <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 4 ? BLUE_DEEP : c.users >= 2 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.pill, cursor: "pointer", background: SURF, color: BLUE_D }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          <strong>This table is a wider population than the rest of the report.</strong> The country metric counts any activity with no segment and no host filter, so unlike every other figure here it includes the build team, the test host and localhost — which is why it sums to 378 against the month's 271 users. Read the shares, not the absolute counts. <strong>Netherlands has been removed:</strong> its 32 "users" were an automated monitor hitting the non-production test host once a day, the same one found in September and verified on Oct 1 — there were no Dutch users on production in August either. New face this month: Germany 🇩🇪.
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTEXTUAL SEARCH ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔍 Contextual Search (August)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(AUGUST.pillPageviews)} desc="Total visits across all contextual search pills · from the ledger" accent momentum={JULY.pillPageviews} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-08"))} desc="People who opened at least one knowledge category · from the ledger" momentum={snapshotAt("cs_category_users", "2026-07")} />
        <MCard label="Most used pill — Lessons Learned" value="44" desc="interactions · leads again (Similar Projects 19) · live via MCP" small />
        <MCard label={<>Least used pill —<br/>Data</>} value="7" desc="interactions · live via MCP" small />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── KNOWLEDGE ASSISTANT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🤖 Knowledge Assistant — Open Search (August)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(AUGUST.prompters)} desc={`${Math.round(AUGUST.prompters/AUGUST.users*100)}% of users reached`} accent momentum={JULY.prompters} />
        <MCard meta="prompts" label="Prompts sent" value={String(AUGUST.prompts)} desc="Median: 1 per prompter · manual, admin console" accent momentum={JULY.prompts} />
        <MCard meta="latency" label="Latency" value={AUGUST.latency} desc="Average response time · from the admin console · 27s in July" small />
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(AUGUST.sourceClicks)} desc="Clicks on source panel · from the ledger" momentum={JULY.sourceClicks} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Response Feedback</div>
          <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, letterSpacing: "-0.03em", lineHeight: 1 }}>👍 {AUGUST.thumbsUp}</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, letterSpacing: "-0.03em", lineHeight: 1 }}>👎 {AUGUST.thumbsDown}</div>
          </div>
          <div style={{ fontSize: T.micro, color: INK3, marginTop: 8 }}>AI responses rated · live via MCP</div>
        </div>
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(AUGUST.promptGalleryClicks)} momentum={JULY.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(AUGUST.recentSearchClicks)} momentum={JULY.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(AUGUST.newSearchClicks)} momentum={JULY.newSearchClicks} />
      </div>

      {/* CSAT block */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "18px 20px" }}>
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6, display: "flex", alignItems: "center", gap: 5 }}><span>CSAT — Customer Satisfaction Score</span><MetricInfo m={META.csat} /></div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: INK, letterSpacing: "-0.03em", lineHeight: 1 }}>{AUGUST.csat}</div>
          <div style={{ fontSize: T.xs, color: INK3, marginTop: 4, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span>5 responses · avg 2.80 / 5 ★ · August 2026 (full month, closed 2026-09-07)</span>
            <span style={{ fontSize: T.micro, fontWeight: 600, padding: "2px 7px", borderRadius: R.pill, background: RED_L, color: RED }}>↓ 60.0pp vs July</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ padding: "8px 12px", background: GREEN_L, border: `1px solid ${GREEN_M}`, borderRadius: R.md, fontSize: T.xs, color: GREEN_INK }}>
            👍 <strong>2 positive (5★, 4★):</strong> "I quickly found what I was looking for" · "The content was clear" · "The experience was simple and smooth" · "The platform was useful for my work"
          </div>
          <div style={{ padding: "8px 12px", background: AMBER_L, border: `1px solid ${AMBER_M}`, borderRadius: R.md, fontSize: T.xs, color: AMBER_INK }}>
            😐 <strong>1 neutral (3★):</strong> "The platform could be more useful to my work" — genuine product signal on perceived usefulness.
          </div>
          <div style={{ padding: "8px 12px", background: RED_L, border: `1px solid ${RED_M_2}`, borderRadius: R.md, fontSize: T.xs, color: RED_INK_2 }}>
            👎 <strong>2 negative (1★, 1★):</strong> "The platform is empty, only showing access to a program" — reads as a technical or access-permissions fault, not a satisfaction judgement. · "plataforma confusa, abri e não aparecia nada e ao mover o mouse a página começou a recarregar... muito estranha essa UX" — describes a rendering/reload bug, also technical rather than a satisfaction judgement.
          </div>
          <div style={{ padding: "8px 12px", background: AMBER_L, border: `1px solid ${AMBER_M}`, borderRadius: R.md, fontSize: T.xs, color: AMBER_INK }}>
            ⚠ <strong>Read with caution: n=5.</strong> Full-month sample. Both negative reports describe technical/rendering issues (empty page on open, mouse-triggered reload) rather than dissatisfaction with content or usefulness — consistent with June's precedent of tracking technical complaints separately from satisfaction signal. Excluding both as technical tickets, the remaining three responses split 2 positive / 1 neutral.
          </div>
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTENT ENGAGEMENT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📄 Content Engagement (August)</div>
      <ContentEngagementCard
        rows={engagementRows("2026-08", 6)}
        note={"Downloads: 3 Word · 3 Excel."}
        split={"OS/Contextual split 80/20 — the most balanced month of the series, just ahead of July's 81/19."}
      />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── LWA (simplified) ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📝 Lessons Writing Assistant — LWA (August · people outside the build team)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="lessonsGenerated" label="Created a lesson" value={String(AUGUST.lwa.creators)} desc="Nobody outside the team wrote one · live via MCP" accent />
        <MCard meta="lwaCopy" label="Copied one out" value={String(AUGUST.lwa.copied)} desc="No lesson taken away" />
        <MCard meta="lwaShare" label="Shared with a colleague" value={String(AUGUST.lwa.shared)} desc="Nothing shared in production" />
        <MCard meta="lwaView" label="Opened from the catalogue" value={String(AUGUST.lwa.viewed)} desc="No lesson reopened" />
        <MCard meta="lwaSharedView" label="Opened a shared lesson" value={String(AUGUST.lwa.sharedViewed)} desc="Nothing read from Shared with you" />
      </div>
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}>
        ℹ <strong>Restated on Sep 30, on the same basis as September:</strong> people in production, with the build team excluded. August has no LWA use by anyone outside the team. Counting the team as well, one person created {AUGUST.lwa.withTeam.created} lessons and nothing else happened — no shares, no copies, no catalogue opens. The figure published earlier for lessons generated, 10, was wrong: it came from a clicks metric with no host filter. September is the first month with any genuine use.
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── EMBUDOS ── */}
      <FunnelSection f={FUNNELS.august} />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* Signals — executive */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: 4 }}>Signals — August, closed</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Penetration reaches 27%</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            1,943 cumulative users — +125 net-new over the month, against July's close of 1,818, and 26.7% of staff and consultants reached. Adoption keeps compounding with no active campaign behind it.
          </p>
        </div>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>August closes above July on both counts</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            271 users · 1,260 sessions, against July's 237 and 1,226 — up 14% and 3%. What read as a summer trough in July has reversed, and August is the strongest month for users since June. But the growth did not reach the far end of the funnel: copies fell to 24, the lowest of the series. More people came, and fewer took something away.
          </p>
        </div>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Reach widens, Netherlands dilutes</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            32 countries at close. Netherlands finishes #2 with 32 users and its share held at 8% — the erosion of earlier months (11% → 9% → 8%) has stopped. A count that keeps rising at a fixed share is still consistent with an automated source rather than a user base, and it stays flagged, pending confirmation. Argentina climbed to 17, level with Brazil, and Mexico to 10, level with Panama.
          </p>
        </div>
      </div>

      {/* Pending sections note */}
      <div style={{ background: SURF, border: `1px dashed ${BDR}`, borderRadius: R.lg, padding: "16px 20px", fontSize: T.xs, color: INK3, lineHeight: 1.6 }}>
        <strong style={{ color: INK2 }}>Live via MCP:</strong> users, sessions, countries, prompters, onboarding, all 5 pills, feedback, gallery/recent/new search, downloads and LWA — all pulled directly from FullStory dashboard widgets by ID. <strong style={{ color: INK2 }}>Open Search and Contextual</strong> (highlights, copies, source clicks, pill views and Global Search) come from the monthly ledger, segment Sin DEV (copy), which excludes the internal team; they were restated in October 2026 and earlier versions of this report may show different values. <strong style={{ color: INK2 }}>Loaded manually:</strong> CSAT (40%, n=5, full month, closed Sep 7) and prompts sent (634, from the admin console — no FullStory metric covers this; the closest candidate returns 108 for July against the 415 on record, so it counts one submit button and not prompts). <strong style={{ color: INK2 }}>New and returning users</strong> are now computed on the Sin DEV population — first seen inside the month, built as a segment because metrics cannot express First Seen. The figures previously carried for July were org-wide and have been restated. <strong style={{ color: INK2 }}>Latency (29s)</strong> was loaded later, on Oct 1, from the admin console — FullStory has no metric for it. It is an average, not the median this field was originally labelled. Figures cover the closed month, Aug 1–31, pulled on Sep 1.
      </div>

      <CohortSection c={COHORTS.august} />

      <QualitativeSection q={QUALITATIVE.august} />

    </div>
  );
}

// ── SEPTEMBER 2026 DATA ──────────────────────
// Final — full month, segmento Sin DEV (vía Fullstory MCP, cerrado 2026-10-05)
// Cada metrico se computo DOS veces y solo se escribio si las dos lecturas coincidieron: a las
// 00:25 UTC los datos todavia se estaban indexando (sessions 1379 -> 1388 -> 1432 en minutos) y
// varias primeras lecturas volvieron en cache. Cerrado como Final por el Routine el 5-oct-2026: recomputados users, sessions, prompters, highlights y copias, y controles de acumulados reproducidos.
const SEPTEMBER = {
  sessions: 1432,
  users: 267, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 292 sin segmento
  prompters: 124,          // live via MCP (metric 3GVbGeJsPBCb) // Sin DEV, reexpresado 4-nov-2026; antes 131 sin segmento
  prompts: 459,            // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 867
  unanswered: 53,          // consola de admin, vista recalculada 1-dic: preguntas sin respuesta (12%)
  missingSources: 27,      // consola de admin, vista recalculada 1-dic (antes 28)
  returningUsers: 157,     // users (267) menos nuevos (110)
  first_time: 110,         // ver nota: el segmento firstSeen da 107, la resta de control da 110. Se usa 110
  tourCompletion: 40,      // live via MCP (iN3brKBr4rlY) — 40.14 redondeado
  pillPageviews: L("2026-09", "cs_queries"),  // ledger cs_queries · Sin DEV (copy)
  sourceClicks: L("2026-09", "os_source_panel"),  // ledger os_source_panel (solo OS) · Sin DEV (copy)
  sourceClicksBC: 0,       // live via MCP (LD4uHOPIDS8l)
  thumbsUp: 1,             // live via MCP (AtpRWyuThJUq)
  thumbsDown: 1,           // live via MCP (x6Z3q26RMOra)
  promptGalleryClicks: 23, // live via MCP (lkwqkKIJQ25E)
  recentSearchClicks: 1,   // live via MCP (nfcBnYjQSAfT)
  newSearchClicks: 2,      // live via MCP (tU5aopeDHc1k)
  highlighted: L("2026-09", "os_highlight") + L("2026-09", "cs_highlight_detail") + L("2026-09", "cs_highlight_cards"),  // ledger os_highlight + cs_highlight_detail + cs_highlight_cards · Sin DEV (copy)
  highlightedOpenSearch: L("2026-09", "os_highlight"),  // ledger os_highlight · Sin DEV (copy)
  copied: L("2026-09", "os_copy") + L("2026-09", "cs_copy"),  // ledger os_copy + cs_copy · Sin DEV (copy)
  copiedOpenSearch: L("2026-09", "os_copy"),  // ledger os_copy · Sin DEV (copy)
  wordDownloads: 5,        // live via MCP (3EkjBy6jYByB)
  excelDownloads: 1,       // live via MCP (FIw2VjBWkJ6J)
  latency: "25s",          // consola de admin, vista recalculada 1-dic: igual (25s)
  csat: "67%",             // manual — 3 respuestas (5,3,5) · top-2 box 2/3 · avg 4.33
  totalCountries: 30,       // 31 medidos menos Países Bajos: monitor automatico, ver nota
  countries: [
    { name: "United States (HQ)",              code: "US", users: 207, pct: 52 },
    { name: "Colombia",                        code: "CO", users: 35, pct: 9 },
    { name: "Uruguay",                         code: "UY", users: 19, pct: 5 },
    { name: "Argentina",                       code: "AR", users: 16, pct: 4 },
    { name: "Brazil",                          code: "BR", users: 14, pct: 4 },
    { name: "Peru",                            code: "PE", users: 14, pct: 4 },
    { name: "Spain",                           code: "ES", users: 10, pct: 2 },
    { name: "Costa Rica",                      code: "CR", users: 9, pct: 2 },
    { name: "Mexico",                          code: "MX", users: 9, pct: 2 },
    { name: "Panama",                          code: "PA", users: 8, pct: 2 },
    { name: "Bahamas",                         code: "BS", users: 7, pct: 2 },
    { name: "Paraguay",                        code: "PY", users: 7, pct: 2 },
    { name: "Barbados",                        code: "BB", users: 6, pct: 2 },
    { name: "Cayman Islands",                  code: "KY", users: 6, pct: 2 },
    { name: "Chile",                           code: "CL", users: 5, pct: 1 },
    { name: "El Salvador",                     code: "SV", users: 5, pct: 1 },
    { name: "Dominican Republic",              code: "DO", users: 3, pct: 1 },
    { name: "Nicaragua",                       code: "NI", users: 3, pct: 1 },
    { name: "Trinidad & Tobago",               code: "TT", users: 3, pct: 1 },
    { name: "Bolivia",                         code: "BO", users: 2, pct: 0 },
    { name: "Ecuador",                         code: "EC", users: 2, pct: 0 },
    { name: "Guatemala",                       code: "GT", users: 2, pct: 0 },
    { name: "Canada",                          code: "CA", users: 1, pct: 0 },
    { name: "France",                          code: "FR", users: 1, pct: 0 },
    { name: "Guyana",                          code: "GY", users: 1, pct: 0 },
    { name: "Puerto Rico",                     code: "PR", users: 1, pct: 0 },
    { name: "Saint Martin",                    code: "MF", users: 1, pct: 0 },
    { name: "Suriname",                        code: "SR", users: 1, pct: 0 },
    { name: "Sweden",                          code: "SE", users: 1, pct: 0 },
    { name: "Venezuela",                       code: "VE", users: 1, pct: 0 },
  ],
  // PAISES: la tabla NO es la poblacion Sin DEV. El metrico 417063426 es
  // "count of unique users / any activity": sin segmento y sin filtro de host, o sea
  // org-wide y todos los hosts (produccion + np-t + localhost + equipo). Por eso suma
  // 400 contra 292 usuarios del mes. Paises Bajos (29) se saco: era un monitor
  // automatico diario sobre knowledgeplatform-np-t.iadb.org, verificado el 1-oct-2026.
  // Pendiente de octubre: reconstruir la tabla con alcance de produccion.
  // LWA: personas FUERA del equipo, en produccion. Recontado el 30-sep-2026.
  // Se cuentan personas y no clicks: a este volumen un click repetido del mismo usuario
  // inflaba la lectura. El equipo se excluye con la lista de 28 mails del segmento Sin DEV,
  // aplicada a mano -- FullStory falla con `unspecified error` si se attachea un segmento con
  // excludeUserProperties a un metrico, asi que no se puede computar directo.
  lwa: {
    creators: 3,            // crearon al menos una leccion (3 personas fuera del equipo)
    copied: 1,              // copiaron la leccion generada
    shared: 0,              // ninguno compartio con un colega
    viewed: 0,              // ninguno abrio una leccion del catalogo
    sharedViewed: 0,        // ninguno abrio una compartida
    withTeam: { creators: 6, created: 12, shared: 3, copied: 4, viewed: 5, sharedViewed: 3 },
  },
};

// ── SEPTEMBER MONTHLY VIEW ─────────────────────────────────
function SeptemberMonthly() {
  const MONTH = "September 2026";
  const [showAllCountries, setShowAllCountries] = useState(false);

  const MCard = (p) => <MonthMetricCard {...p} variant="august" momentumLabel="August" />;

  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
  const regional = SEPTEMBER.countries.filter(c => c.code !== "US");
  const usData = SEPTEMBER.countries.find(c => c.code === "US");
  const maxUsers = regional[0].users;

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header */}
      <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
          <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>{MONTH}</div>
          <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory (live via MCP)</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"],
              ["Month", MONTH],
              ["Users reached", SEPTEMBER.users],
              ["Sessions", SEPTEMBER.sessions],
              ["Prompters", SEPTEMBER.prompters],
              ["Prompts sent", SEPTEMBER.prompts ?? "pending"],
              ["New users", SEPTEMBER.first_time ?? "pending"],
              ["Returning users", SEPTEMBER.returningUsers ?? "pending"],
              ["Tour completion %", SEPTEMBER.tourCompletion != null ? SEPTEMBER.tourCompletion + "%" : "pending"],
              ["Pill pageviews", SEPTEMBER.pillPageviews],
              ["Highlights total", SEPTEMBER.highlighted],
              ["Highlights Open Search", SEPTEMBER.highlightedOpenSearch],
              ["Copies total", SEPTEMBER.copied],
              ["Copies Open Search", SEPTEMBER.copiedOpenSearch],
              ["Source panel clicks (OS)", SEPTEMBER.sourceClicks],
              ["Thumbs up", SEPTEMBER.thumbsUp],
              ["Thumbs down", SEPTEMBER.thumbsDown],
              ["Prompt Gallery clicks", SEPTEMBER.promptGalleryClicks],
              ["Recent Search clicks", SEPTEMBER.recentSearchClicks],
              ["New Search clicks", SEPTEMBER.newSearchClicks],
              ["Latency (average)", SEPTEMBER.latency ?? "pending"],
              ["CSAT", SEPTEMBER.csat ?? "pending"],
              ["LWA: created a lesson (people outside the team)", SEPTEMBER.lwa.creators], ["LWA: copied one out (people)", SEPTEMBER.lwa.copied],
              ["LWA: shared with a colleague (people)", SEPTEMBER.lwa.shared], ["LWA: opened from the catalogue (people)", SEPTEMBER.lwa.viewed], ["LWA: opened a shared lesson (people)", SEPTEMBER.lwa.sharedViewed],
              ["Cumulative users (Sep 1 2025–Sep 30 2026, September close)", "2,053"],
              ["Cumulative prompters (Sep 1 2025–Sep 30 2026, drift-corrected)", "923"],
              ["Cumulative sessions (Sep 1 2025–Sep 30 2026, September close)", "17,274"],
              ["Cumulative penetration", "28.2%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_September_2026.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2, display: "flex", alignItems: "center", gap: 6 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-09" />

      {/* Cumulative totals — pulled live via MCP */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to Sep 30, 2026 · September close (August close + September)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {[
            { label: "Users reached", value: "2,053" },
            { label: "Prompters", value: "923" },
            { label: "Sessions", value: "17,274" },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: "28.2%" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── GENERAL USABILITY ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, marginTop: 8 }}>📊 General Usability (September)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="users" label="Users reached" value={String(SEPTEMBER.users)} desc="Unique people who used KP in September" accent momentum={AUGUST.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(SEPTEMBER.prompters)} desc={`${Math.round(SEPTEMBER.prompters/SEPTEMBER.users*100)}% of users reached · live via MCP`} accent momentum={AUGUST.prompters} />
        <MCard meta="firstTime" label="New users" value={String(SEPTEMBER.first_time)} desc={`First-time visitors · other ${SEPTEMBER.users - SEPTEMBER.first_time} are returning from prior months`} momentum={AUGUST.first_time} />
        <MCard meta="returningUsers" label="Returning users" value={String(SEPTEMBER.returningUsers)} desc={`${Math.round(SEPTEMBER.returningUsers/SEPTEMBER.users*100)}% of users reached · already knew KP before September`} momentum={AUGUST.returningUsers} />
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(SEPTEMBER.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(SEPTEMBER.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{SEPTEMBER.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${SEPTEMBER.tourCompletion}%`} desc="Users who finished the tour · live via MCP" momentum={AUGUST.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={String(SEPTEMBER.sessions)} desc="Total for the month" momentum={AUGUST.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-09").toFixed(1)} s`} desc="Per page view" />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-09"))} desc={`${Math.round(snapshotAt("frequent_users", "2026-09") / SEPTEMBER.users * 100)}% of users reached · ≥4 visits in 28 days`} momentum={snapshotAt("frequent_users", "2026-08")} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-09"))} desc={`${Math.round(snapshotAt("power_users", "2026-09") / SEPTEMBER.users * 100)}% of users reached · ≥8 visits in 28 days`} momentum={snapshotAt("power_users", "2026-08")} />      </div>

      {/* Geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span>🌎 Geographic Reach — {SEPTEMBER.totalCountries} countries</span><MetricInfo m={META.countries} /></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usData.pct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usData.pct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
              <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                  <span style={{ fontSize: T.micro, color: INK3, flexShrink: 0, marginLeft: 4 }}>{c.users}</span>
                </div>
                <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                  <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 4 ? BLUE_DEEP : c.users >= 2 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.pill, cursor: "pointer", background: SURF, color: BLUE_D }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          <strong>This table is a wider population than the rest of the report.</strong> The country metric counts any activity with no segment and no host filter, so unlike every other figure here it includes the build team, the test host and localhost — which is why it sums to 400 against the month's 267 users. Read the shares, not the absolute counts. <strong>Netherlands has been removed:</strong> its 29 "users" were an automated monitor hitting the non-production test host once a day, verified on Oct 1 — there were no Dutch users on production at all. Rebuilding this table scoped to production is October work. Not in August's list: Bahamas, Canada, France, Puerto Rico, Saint Martin, Venezuela (1–7 users each).
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTEXTUAL SEARCH ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🔍 Contextual Search (September)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(SEPTEMBER.pillPageviews)} desc="Total visits across all contextual search pills · from the ledger" accent momentum={AUGUST.pillPageviews} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-09"))} desc="People who opened at least one knowledge category · from the ledger" momentum={snapshotAt("cs_category_users", "2026-08")} />
        <MCard label="Most used pill — Lessons Learned" value="23" desc="Similar Projects 19 · Data 12 · live via MCP" small />
        <MCard label={<>Least used pill —<br/>Literature</>} value="10" desc="of the four confirmed pills · live via MCP" small />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── KNOWLEDGE ASSISTANT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>🤖 Knowledge Assistant — Open Search (September)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(SEPTEMBER.prompters)} desc={`${Math.round(SEPTEMBER.prompters/SEPTEMBER.users*100)}% of users reached`} accent momentum={AUGUST.prompters} />
        <MCard meta="prompts" label="Prompts sent" value={String(SEPTEMBER.prompts)} desc={`${Math.round(SEPTEMBER.prompts/SEPTEMBER.prompters)} per prompter · from the admin console`} accent momentum={AUGUST.prompts} />
        <MCard meta="latency" label="Latency" value={SEPTEMBER.latency} desc="Average response time · from the admin console · 29s in August" small />
        <MCard meta="csat" label="CSAT" value={SEPTEMBER.csat} desc="Top-2 box, 2 of 3 responses · avg 4.33 ★ · n=3 is still too small to read as a rate" small />
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(SEPTEMBER.sourceClicks)} desc="Clicks on source panel · from the ledger" momentum={AUGUST.sourceClicks} />
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 8 }}>Response Feedback</div>
          <div style={{ display: "flex", gap: 20, alignItems: "baseline" }}>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: GREEN, letterSpacing: "-0.03em", lineHeight: 1 }}>👍 {SEPTEMBER.thumbsUp}</div>
            <div style={{ fontSize: T.kpi, fontWeight: 600, color: RED, letterSpacing: "-0.03em", lineHeight: 1 }}>👎 {SEPTEMBER.thumbsDown}</div>
          </div>
          <div style={{ fontSize: T.micro, color: INK3, marginTop: 8 }}>AI responses rated · live via MCP</div>
        </div>
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(SEPTEMBER.promptGalleryClicks)} momentum={AUGUST.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(SEPTEMBER.recentSearchClicks)} momentum={AUGUST.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(SEPTEMBER.newSearchClicks)} momentum={AUGUST.newSearchClicks} />
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── CONTENT ENGAGEMENT ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📄 Content Engagement (September)</div>
      <ContentEngagementCard
        rows={engagementRows("2026-09", 6)}
        note={"Downloads: 5 Word · 1 Excel."}
        split={"OS/Contextual split 89/11, against August's 80/20."}
      />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── LWA (simplified) ── */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8 }}>📝 Lessons Writing Assistant — LWA (September · people outside the build team)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
        <MCard meta="lessonsGenerated" label="Created a lesson" value={String(SEPTEMBER.lwa.creators)} desc="People who wrote at least one lesson · live via MCP" accent />
        <MCard meta="lwaCopy" label="Copied one out" value={String(SEPTEMBER.lwa.copied)} desc="Took the generated lesson to use elsewhere · live via MCP" />
        <MCard meta="lwaShare" label="Shared with a colleague" value={String(SEPTEMBER.lwa.shared)} desc="Nobody outside the team shared one" />
        <MCard meta="lwaView" label="Opened from the catalogue" value={String(SEPTEMBER.lwa.viewed)} desc="Nobody outside the team reopened a lesson" />
        <MCard meta="lwaSharedView" label="Opened a shared lesson" value={String(SEPTEMBER.lwa.sharedViewed)} desc="Nobody outside the team read one they received" />
      </div>
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}>
        ℹ <strong>People, not clicks, and the build team is excluded.</strong> At this volume a click count flatters the feature — one person clicking five times is one person. These are individuals in production, with the team that builds the platform removed using the same email list the Sin DEV segment uses. Counting everyone, the month looks bigger and means less: {SEPTEMBER.lwa.withTeam.creators} people created {SEPTEMBER.lwa.withTeam.created} lessons, with {SEPTEMBER.lwa.withTeam.shared} shares, {SEPTEMBER.lwa.withTeam.copied} copies and {SEPTEMBER.lwa.withTeam.viewed} catalogue opens. A further 13 lessons and 30 shares happened on localhost and staging and are excluded throughout. <strong>The shape that matters:</strong> three people wrote a lesson and one took it away — every share, every catalogue open and every shared-lesson read in September was the team testing. So the writing half of LWA has real users; the sharing half does not yet.
      </div>

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* ── EMBUDOS ── */}
      <FunnelSection f={FUNNELS.september} />

      {/* ── DIVIDER ── */}
      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {/* Signals — executive */}
      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: 4 }}>Signals — the month</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Reach flat on August, but people came back more</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            267 users and 1,432 sessions, against August's 271 and 1,260. Reach is flat — four fewer people — but sessions are up 14%, so the same audience came back more often. 110 of the 267 are new and 157 already knew KP: a 59/41 returning split.
          </p>
        </div>
<div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Extraction jumps, and all of it is Open Search</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            Open Search highlights went from 141 to 392 (+178%) and copies from 45 to 123 (+173%) on flat reach, with the internal team excluded. Contextual search moved the other way: 2 highlights and 1 copy in September against 14 and 19 in August, and the pills were opened 77 times against 119. Counting both surfaces, highlights rose 154% (155 to 394) and copies 94% (64 to 124). The one contextual entry point that grew is Global Search, through chips and the search bar: 61 events against 19. The split closed at 89/11 Open Search versus contextual, from 80/20 in August. The qualitative pass fits this: a handful of very heavy sessions where people work through their own documents.
          </p>
        </div>
<div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Penetration reaches 28%, on a stable method</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            2,053 cumulative users — August's verified close plus this month's 110 first-timers — and 17,274 sessions the same way. Prompters reaches 923, with the drift correction reading 4 for the third cut running. The subtraction control on sessions came back at 1,431 against the 1,432 written here: a one-event boundary difference, not a method problem.
          </p>
        </div>
<div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>The Netherlands anomaly was a robot, and reach is clean</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            Flagged all month, resolved on Oct 1. The 29 Dutch "users" were one automated check firing at 16:55 UTC every single day from Groningen — a fresh anonymous ID each run, one second long, landing on the non-production test host and dying on an authentication error. There were zero Dutch sessions on production. <strong>It never touched the headline numbers:</strong> the Sin DEV segment requires a visit to the production home page, which this robot never reached, so the 292 users and 1,432 sessions never included it. What it did distort is the country table, which is measured org-wide across all hosts.
          </p>
        </div>
      </div>

      <QualitativeSection q={QUALITATIVE.september} />

      {/* Pending sections note */}
      <div style={{ background: SURF, border: `1px dashed ${BDR}`, borderRadius: R.lg, padding: "16px 20px", fontSize: T.xs, color: INK3, lineHeight: 1.6 }}>
        <strong style={{ color: INK2 }}>Live via MCP:</strong> every number above except the three loaded by hand and the Open Search and Contextual figures, pulled from FullStory by metric ID for Sep 1–30 on the Sin DEV segment. Open Search and Contextual (highlights, copies, source clicks, pill views and Global Search) come from the monthly ledger, segment Sin DEV (copy). July's baseline was re-checked before writing and matched exactly.
        <br/><br/><strong style={{ color: INK2 }}>Read twice before writing.</strong> A first pass at 00:25 UTC on Oct 1 found the data still indexing — sessions moved from 1,379 to 1,432 within minutes and some reads came back cached. Nothing was written then. Every figure here was computed twice at 07:00 UTC and only kept where the two reads agreed. Closed as final on Oct 5, when users, sessions, prompters, highlights and copies were recomputed and the cumulative controls reproduced (users 1,912 − 1,802 = 110; sessions 15,988 − 14,557 = 1,431; prompters drift 4).
        <br/><br/><strong style={{ color: INK2 }}>Cumulative totals</strong> are not a single query. FullStory keeps about 12 months and silently truncates anything older, so users and sessions are built from August's verified close plus this month's new users and sessions, and prompters corrects for the drift the truncation causes. Each one is checked against a subtraction control before it is written. Method and worked examples live in the checklist.
        <br/><br/><strong style={{ color: INK2 }}>New users: 110, not 107.</strong> The firstSeen segment returns 107 because it also requires a visit to the production home page; the subtraction control against the cumulative anchor returns 110. The 110 is published so the cumulative reconciles, and the 107 is recorded in the checklist.
        <br/><br/><strong style={{ color: INK2 }}>Loaded by hand:</strong> CSAT — three responses this month, 67% top-2 box, average 4.33. Three responses is not a satisfaction rate and should not be read against August's 40% on five; it is carried for continuity. Prompts sent (867) and latency (25s) come from the admin console — the prompts column is the same one that gave the 415 and 634 already published for July and August. Latency there is an average, not the median this field was originally defined as, and it improved from 29s in August. <strong style={{ color: INK2 }}>Funnels</strong> are August's closed funnels cloned with only the date range changed, so the steps are identical; the clone reproduced August's published figures exactly before September was read. <strong style={{ color: INK2 }}>Retention cohorts</strong> for September are in the October view, which carries the September and October columns.
      </div>

    </div>
  );
}

// ── OCTOBER 2026 · MONTH TO DATE ─────────────────────────────
// Mes en curso: se actualiza cada dia (README, seccion "Octubre al dia"). `through` = ultimo dia COMPLETO incluido.
// Open Search y Contextual salen del ledger (filas 2026-10); lo demas, de FullStory via MCP con el segmento
// Sin DEV, cada metrica leida dos veces. Al cerrar octubre este bloque pasa a ser el cierre del mes.
const OCTOBER = {
  through: "2026-10-31",
  users: 209, // Sin DEV (sjHJR3590z6j), reexpresado 4-nov-2026; antes 230 sin segmento
  sessions: 1084,
  prompters: 53, // Sin DEV, reexpresado 4-nov-2026; antes 64 sin segmento
  first_time: 79,           // control: usuarios acumulados 1-sep-2025 -> 31-oct (1888) menos los del cierre de septiembre (1809, misma consulta del dia)
  tourCompletion: 38,       // 37.5 redondeado
  thumbsUp: 1,
  thumbsDown: 0,
  promptGalleryClicks: 6,
  recentSearchClicks: 0,
  newSearchClicks: 0,
  wordDownloads: 0,        // con segmento Sin DEV (copy): 0. La metrica sin segmento daba 1 (un usuario del equipo DEV).
  excelDownloads: 0,
  csat: "100%",             // manual: lista de encuestas (feedback) 2026-10-29 · 2 respuestas (5,5) · top-2 box 2/2 · avg 5.00 · n=2, no es una tasa
  csatResponses: 2,
  csatAvg: 5.0,
  prompts: 195,             // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 1771 (foto del 3-nov con 1681 sesiones; la vista nueva da 61 usuarios y 108 sesiones)
  latency: "22s",           // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 14s
  unanswered: 21,           // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 1351 (76%); ahora 11%
  missingSources: 12,       // consola de admin, vista mensual recalculada (captura del 1-dic-2026); reexpresado: antes 58
  totalCountries: 26,       // paises con actividad Sin DEV (copy) en knowledgeplatform.iadb.org, 1-31 oct. ATENCION: poblacion distinta de la tabla de septiembre (ver nota en la tarjeta)
  countries: [
    { name: "United States (HQ)", code: "US", users: 125 },
    { name: "Brazil", code: "BR", users: 11 }, { name: "Colombia", code: "CO", users: 9 },
    { name: "Panama", code: "PA", users: 8 }, { name: "Argentina", code: "AR", users: 7 }, { name: "Barbados", code: "BB", users: 7 },
    { name: "Cayman Islands", code: "KY", users: 5 },
    { name: "Jamaica", code: "JM", users: 4 }, { name: "Uruguay", code: "UY", users: 5 },
    { name: "Dominican Republic", code: "DO", users: 3 }, { name: "Mexico", code: "MX", users: 4 }, { name: "Peru", code: "PE", users: 3 },
    { name: "Belize", code: "BZ", users: 2 }, { name: "Bolivia", code: "BO", users: 2 }, { name: "Chile", code: "CL", users: 2 },
    { name: "Costa Rica", code: "CR", users: 2 }, { name: "Paraguay", code: "PY", users: 2 },
    { name: "Bahamas", code: "BS", users: 1 }, { name: "Canada", code: "CA", users: 1 }, { name: "El Salvador", code: "SV", users: 1 }, { name: "Guatemala", code: "GT", users: 1 },
    { name: "Haiti", code: "HT", users: 1 }, { name: "Korea", code: "KR", users: 1 }, { name: "Spain", code: "ES", users: 3 },
    { name: "Suriname", code: "SR", users: 1 }, { name: "Trinidad & Tobago", code: "TT", users: 1 },
  ],
  // Pills: sesiones con vista de pagina por pill, 1-31 oct (metricos PJyiZSAt3EXH, rhTcgj1srgne, w0ktk3sF3v3I, eCemfOCLh5qU; septiembre reproduce 23/19/10/12 exacto)
  pills: { lessons: 34, data: 21, similar: 13, literature: 14 },
  // LWA: personas fuera del equipo, en produccion (host knowledgeplatform.iadb.org), 1-31 oct. Misma receta de septiembre:
  // personas unicas por elemento, org-wide, y se descuentan a mano los mails del segmento Sin DEV (no se puede attachear el segmento).
  // Elementos: crear uQY9Vcp2aFmr, copiar ftgvZBjF6Olb, compartir XOTexx0kvoot, abrir del catalogo DEUvO54X9yRk, compartidas 9AKvRFRstvbl.
  // Calibrado contra septiembre: 3 / 1 / 0 / 0 / 0 fuera del equipo (6 / 4 / - / 2 / - con equipo), identico a lo publicado.
  // Octubre con equipo: crear 5, copiar 2, compartir 1, catalogo 2, compartidas 2.
  lwa: { creators: 2, copied: 1, shared: 0, viewed: 1, sharedViewed: 0 },
};

// ── OCTOBER MONTHLY VIEW (to date) ─────────────────────────
function OctoberMonthly() {
  const M = "2026-10";
  const [showAllCountries, setShowAllCountries] = useState(false);
  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
  const regional = OCTOBER.countries.filter(c => c.code !== "US");
  const usData = OCTOBER.countries.find(c => c.code === "US");
  const countryTotal = OCTOBER.countries.reduce((a, c) => a + c.users, 0);
  const usPct = Math.round(usData.users / countryTotal * 100);
  const maxUsers = regional[0].users;
  const MCard = (p) => <MonthMetricCard {...p} variant="august" momentumLabel="September" />;
  const through = new Date(`${OCTOBER.through}T00:00:00Z`).toLocaleString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const day = Number(OCTOBER.through.slice(8));
  const cumUsers = snapshotAt("unique_users", M), cumSessions = snapshotAt("sessions", M), cumPrompters = snapshotAt("prompters", M);
  const penetration = (cumUsers / BID_TOTAL * 100).toFixed(1);
  const returning = OCTOBER.users - OCTOBER.first_time;
  const pctOf = (a, b) => Math.round(a / b * 100);
  const chips = L(M, "cs_chips"), searchBar = L(M, "cs_search_bar");
  const downloads = OCTOBER.wordDownloads + OCTOBER.excelDownloads;
  const heading = (t, extra) => <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, ...extra }}>{t}</div>;
  const grid = (min) => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 10 });

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
        <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
        <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>October 2026</div>
        <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory (segment Sin DEV) and the ledger · FullStory data through {through} (full month) · closed Nov 4 with console data, retention and the full qualitative sweep</div>
        </div>
        <button
          onClick={() => {
            const rows = [
              ["Metric", "Value"], ["Month", `October 2026 (Oct 1-${day}; closed)`],
              ["Users reached", OCTOBER.users], ["Sessions", OCTOBER.sessions], ["Prompters", OCTOBER.prompters],
              ["New users", OCTOBER.first_time], ["Returning users", returning], ["Tour completion %", OCTOBER.tourCompletion + "%"],
              ["Avg. active time (s)", snapshotAt("avg_active_time_s", M)], ["Pill pageviews", L(M, "cs_queries")],
              ["Users in a category (month)", snapshotAt("cs_category_users", M)], ["Open Search highlights", L(M, "os_highlight")],
              ["Open Search copies", L(M, "os_copy")], ["Source panel clicks (OS)", L(M, "os_source_panel")],
              ["Thumbs up", OCTOBER.thumbsUp], ["Thumbs down", OCTOBER.thumbsDown], ["Prompt Gallery clicks", OCTOBER.promptGalleryClicks],
              ["Recent Search clicks", OCTOBER.recentSearchClicks], ["New Search clicks", OCTOBER.newSearchClicks],
              ["CSAT (top-2 box, n=" + OCTOBER.csatResponses + ")", OCTOBER.csat], ["Prompts sent", OCTOBER.prompts], ["Latency", OCTOBER.latency],
              ["LWA: created a lesson (people outside the team)", OCTOBER.lwa.creators], ["LWA: copied one out (people)", OCTOBER.lwa.copied],
              ["LWA: shared with a colleague (people)", OCTOBER.lwa.shared], ["LWA: opened from the catalogue (people)", OCTOBER.lwa.viewed], ["LWA: opened a shared lesson (people)", OCTOBER.lwa.sharedViewed],
              ["Cumulative users (Sep 1 2025-" + OCTOBER.through + ")", cumUsers], ["Cumulative prompters", cumPrompters], ["Cumulative sessions", cumSessions],
              ["Cumulative penetration", penetration + "%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_October_2026_to_${OCTOBER.through}.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-10" />

      {/* Cumulative totals */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to {through}, 2026 · October close (September close + October)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: cumUsers.toLocaleString("en-US") },
            { label: "Prompters", value: cumPrompters.toLocaleString("en-US") },
            { label: "Sessions", value: cumSessions.toLocaleString("en-US") },
            { label: `Penetration of ${BID_TOTAL.toLocaleString()}`, value: `${penetration}%` },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {heading("📊 General Usability (October)", { marginTop: 8 })}
      <div style={grid(160)}>
        <MCard meta="users" label="Users reached" value={String(OCTOBER.users)} desc="Unique people who used KP in October" accent momentum={SEPTEMBER.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(OCTOBER.prompters)} desc={`${pctOf(OCTOBER.prompters, OCTOBER.users)}% of users reached`} accent momentum={SEPTEMBER.prompters} />
        <MCard meta="firstTime" label="New users" value={String(OCTOBER.first_time)} desc={`First-time visitors · other ${returning} are returning from prior months`} momentum={SEPTEMBER.first_time} />
        <MCard meta="returningUsers" label="Returning users" value={String(returning)} desc={`${pctOf(returning, OCTOBER.users)}% of users reached · already knew KP before October`} momentum={SEPTEMBER.returningUsers} />
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(OCTOBER.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(OCTOBER.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{OCTOBER.users} users</span><span>{BID_TOTAL.toLocaleString()} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${OCTOBER.tourCompletion}%`} desc="Users who finished the tour" momentum={SEPTEMBER.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={String(OCTOBER.sessions)} desc="Total for the month" momentum={SEPTEMBER.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", "2026-10").toFixed(1)} s`} desc="Per page view · October" momentum={snapshotAt("avg_active_time_s", "2026-09")} />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", "2026-10"))} desc={`${pctOf(snapshotAt("frequent_users", "2026-10"), OCTOBER.users)}% of users reached · ≥4 visits in 28 days`} momentum={snapshotAt("frequent_users", "2026-09")} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", "2026-10"))} desc={`${pctOf(snapshotAt("power_users", "2026-10"), OCTOBER.users)}% of users reached · ≥8 visits in 28 days`} momentum={snapshotAt("power_users", "2026-09")} />      </div>

      {/* Geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {OCTOBER.totalCountries} countries
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usPct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usPct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
              <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                  <span style={{ fontSize: T.micro, color: INK3, flexShrink: 0, marginLeft: 4 }}>{c.users}</span>
                </div>
                <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                  <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 4 ? BLUE_DEEP : c.users >= 2 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2 }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          <strong>Not comparable with September's table.</strong> This one counts people with activity on the production site, on the Sin DEV segment, so the internal team and the test hosts are out; September's table counted any activity with no segment and no host filter (400 against 292 users). The people shown here ({countryTotal}) are fewer than the {OCTOBER.users} users of the month because FullStory could not place some of them in a country.
        </div>
      </div>

      {heading("🔍 Contextual Search (October)")}
      <div style={grid(200)}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(L(M, "cs_queries"))} desc="Total visits across all contextual search pills · from the ledger" accent momentum={SEPTEMBER.pillPageviews} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", "2026-10"))} desc="People who opened at least one knowledge category · October · from the ledger" momentum={snapshotAt("cs_category_users", "2026-09")} />
        <MCard label="Global Search events" value={String(chips + searchBar)} desc={`Chips ${chips} · search bar ${searchBar} · from the ledger`} />
        <MCard label="Most used pill — Lessons Learned" value={String(OCTOBER.pills.lessons)} desc={`Data ${OCTOBER.pills.data} · Similar Projects ${OCTOBER.pills.similar} · live via MCP`} small momentum={23} />
        <MCard label={<>Least used pill —<br/>Similar Projects</>} value={String(OCTOBER.pills.similar)} desc={`of the four confirmed pills (Literature ${OCTOBER.pills.literature}) · live via MCP`} small />
      </div>

      {heading("🤖 Knowledge Assistant — Open Search (October)")}
      <div style={grid(160)}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(OCTOBER.prompters)} desc={`${pctOf(OCTOBER.prompters, OCTOBER.users)}% of users reached`} accent />
        <MCard meta="prompts" label="Prompts sent" value={String(OCTOBER.prompts)} desc={`${Math.round(OCTOBER.prompts/OCTOBER.prompters)} per prompter · from the admin console`} accent momentum={SEPTEMBER.prompts} />
        <MCard meta="latency" label="Latency" value={OCTOBER.latency} desc="Average response time · from the admin console · 25s in September" small momentum={25} />
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(L(M, "os_source_panel"))} desc="Clicks on source panel · from the ledger" momentum={SEPTEMBER.sourceClicks} />
        <MCard label="Response feedback" value={`👍 ${OCTOBER.thumbsUp} · 👎 ${OCTOBER.thumbsDown}`} desc="AI responses rated" small />
        <MCard meta="csat" label="CSAT" value={OCTOBER.csat} desc={`Top-2 box, ${OCTOBER.csatResponses} of ${OCTOBER.csatResponses} responses · avg ${OCTOBER.csatAvg.toFixed(2)} ★ · n=${OCTOBER.csatResponses} is far too small to read as a rate`} small />
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(OCTOBER.promptGalleryClicks)} momentum={SEPTEMBER.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(OCTOBER.recentSearchClicks)} momentum={SEPTEMBER.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(OCTOBER.newSearchClicks)} momentum={SEPTEMBER.newSearchClicks} />
      </div>

      {heading("🛡️ Answer quality guardrails (October)")}
      <div style={grid(160)}>
        <MCard label="Answer rate" value={`${100 - Math.round(OCTOBER.unanswered / OCTOBER.prompts * 100)}%`} desc={`${(OCTOBER.prompts - OCTOBER.unanswered).toLocaleString("en-US")} of ${OCTOBER.prompts.toLocaleString("en-US")} questions answered · admin console · ${100 - Math.round(SEPTEMBER.unanswered / SEPTEMBER.prompts * 100)}% in September`} accent momentum={100 - Math.round(SEPTEMBER.unanswered / SEPTEMBER.prompts * 100)} />
        <MCard label="Missing sources" value={String(OCTOBER.missingSources)} desc={`Answers the console flags with a missing source · ${SEPTEMBER.missingSources} in September`} momentum={SEPTEMBER.missingSources} />
        <MCard label="Extraction" value={`${(L(M, "os_copy") / OCTOBER.prompts * 100).toFixed(1)}`} desc={`Open Search copies per 100 questions · ${(L("2026-09", "os_copy") / SEPTEMBER.prompts * 100).toFixed(1)} in September`} momentum={L("2026-09", "os_copy") / SEPTEMBER.prompts * 100} />
        <MCard meta="latency" label="Latency" value={OCTOBER.latency} desc={`Average response time · admin console · ${SEPTEMBER.latency} in September`} small momentum={parseInt(SEPTEMBER.latency, 10)} />
        <MCard meta="csat" label="CSAT" value={OCTOBER.csat} desc={`n=${OCTOBER.csatResponses} · 67% on n=3 in September · too few to read as a rate`} small />
      </div>
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}>
        ℹ <strong>Faster, and coverage held.</strong> Latency fell from 25s to 22s, nine in ten questions got an answer, as in September, and missing sources fell from 27 to 12. Figures restated on Dec 1 from the admin console's recalculated monthly view; the earlier October snapshot (1,771 questions, 76% unanswered) no longer matches it. Read the four together every month: a change that moves one and hurts another is a trade-off to decide, not a win. On green chips here, up is good for answer rate and extraction; for missing sources and latency a red chip (down) is the good direction.
      </div>

      {heading("🧪 QA & answer quality (October)")}
      <div style={grid(200)}>
        <MCard label="Project routes validated" value="709 / 709" desc="Production QA, Oct 2026: every project page loads, shows its header, detects its phase and validates lessons · 2,836 checks, 0 errors · 2 projects with lessons still in preparation" accent />
        <MCard label="Groundedness" value="4.2 / 5" desc="Answers stay faithful to the evidence retrieved · DeepEval, Nov 6 run on 30 test questions" />
        <MCard label="Answer relevance" value="4.1 / 5" desc="How directly the answer addresses the question · lowest of the four headline scores · DeepEval, Nov 6" />
      </div>
      <div style={{ background: AMBER_PALE, border: `1px solid ${BDR}`, borderLeft: `3px solid ${AMBER}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: INK2, lineHeight: 1.5 }}>
        <strong style={{ color: INK }}>Read with care.</strong> The route QA runs on production. The answer-quality scores are preliminary: a local run on a draft set of 30 prepared questions, with provisional thresholds and approval pending. They measure answer quality on known questions, not real usage,, so they are read next to the console's answer rate (89% in October), not instead of it.
      </div>

      {heading("📄 Content Engagement (October)")}
      <ContentEngagementCard
        rows={engagementRows(M, downloads)}
        note={`Downloads: ${OCTOBER.wordDownloads} Word · ${OCTOBER.excelDownloads} Excel.`}
      />

      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {heading("📝 Lessons Writing Assistant — LWA (October)")}
      <div style={grid(160)}>
        <MCard meta="lessonsGenerated" label="Created a lesson" value={String(OCTOBER.lwa.creators)} desc="People outside the team who wrote at least one lesson · live via MCP" accent momentum={3} />
        <MCard meta="lwaCopy" label="Copied one out" value={String(OCTOBER.lwa.copied)} desc="Person outside the team who took the generated lesson away · live via MCP" />
        <MCard meta="lwaShare" label="Shared with a colleague" value={String(OCTOBER.lwa.shared)} desc="Nobody outside the team shared one" />
        <MCard meta="lwaView" label="Opened from the catalogue" value={String(OCTOBER.lwa.viewed)} desc="Person outside the team who opened a lesson from the catalogue · live via MCP" />
        <MCard meta="lwaSharedView" label="Opened a shared lesson" value={String(OCTOBER.lwa.sharedViewed)} desc="Nobody outside the team read one they received" />
      </div>
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}>
        ℹ <strong>People, not clicks, and the build team is excluded.</strong> At this volume a click count flatters the feature — one person clicking five times is one person. Each step counts unique people on the production site and removes the build team's accounts by hand, because FullStory cannot attach that exclusion to a metric. The same method reproduces September's published 3, 1, 0, 0 and 0.
      </div>

      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <FunnelSection f={FUNNELS.october} />

      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: 4 }}>Signals — October</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Reach finished below September</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            {OCTOBER.users} users and {OCTOBER.sessions} sessions through Oct {day}, against September's 267 and 1,432 for the whole month. {OCTOBER.first_time} are first-timers. The month is closed below September; the retention table below shows every cohort dipping in October at once.
          </p>
        </div>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Fewer people start a search; what happens after is unchanged</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            28% of those who enter run a search, against 45% in September. Once they do, 37% highlight and 70% of those copy, about the same as September. Open Search highlights ({L(M, "os_highlight")}) and copies ({L(M, "os_copy")}) are far below September's 392 and 123, a month driven by a handful of very heavy sessions.
          </p>
        </div>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Penetration reaches {penetration}%, and 440 people have opened a category</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            {cumUsers.toLocaleString("en-US")} cumulative users — September's close of 2,053 plus {OCTOBER.first_time} first-timers — and {cumSessions.toLocaleString("en-US")} sessions the same way. Since October 2025, {snapshotAt("cs_category_users_cum", M)} people have opened at least one knowledge category, {snapshotAt("cs_category_users", M)} of them this month.
          </p>
        </div>
        <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
          <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>Contextual search is already ahead of September on openings</div>
          <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>
            {L(M, "cs_queries")} pill views against September's 77, and {OCTOBER.pills.lessons} sessions on Lessons Learned against 23. The gap is in what follows: 43 people open a pill, but only 2 copy.
          </p>
        </div>
      </div>

      <CohortSection c={COHORTS.october} />
      <QualitativeSection q={QUALITATIVE.october} />

      <div style={{ background: SURF, border: `1px dashed ${BDR}`, borderRadius: R.lg, padding: "16px 20px", fontSize: T.xs, color: INK3, lineHeight: 1.6 }}>
        <strong style={{ color: INK2 }}>October is closed.</strong> It covers Oct 1–{day}. The chips on each card compare it with September's full month: green means it went up, red means it went down. Closed on Nov 4 with the console data, the answer-quality guardrails, the retention cohorts and the full-month qualitative sweep.
        <br/><br/><strong style={{ color: INK2 }}>Where the numbers come from.</strong> Users, sessions, prompters, onboarding, feedback and search clicks are read from FullStory on the Sin DEV segment, twice each, and kept only where both reads agreed. New users are the cumulative unique users to date minus September's close, not the first-seen segment. Highlights, copies, source clicks, pill views and Global Search come from the ledger (data/kp_ledger.csv, segment Sin DEV (copy)); the cumulative totals use its snapshots. Prompts sent and latency are the admin console's October figures, loaded by hand as in earlier months.
        <br/><br/><strong style={{ color: INK2 }}>Retention and sessions.</strong> The cohort table extends August's with the September and October columns, same recipe, with a size control. The qualitative sweep adds four sessions from Oct 28–31 to the nine read earlier. Countries, funnels and pills are computed on the Sin DEV segment over Oct 1–{day}; the country table is not comparable with September's. CSAT is loaded by hand from the survey list (two responses so far this month, both 5 stars), and it is carried for continuity, not as a satisfaction rate.
      </div>

    </div>
  );
}

// Final — full month, segmento Sin DEV (vía Fullstory MCP, cerrado 2026-12-01)
const NOVEMBER = {
  through: "2026-11-30",
  users: 213,               // Sin DEV (sjHJR3590z6j), metric_definition con segmentId, 1-30 nov (cierre)
  sessions: 846,            // BhsN9vxRPN7V sin segmento (todos los entornos)
  prompters: 57,            // Sin DEV, click A3vpsKJZw0X8
  first_time: 68,           // control: usuarios Sin DEV desde 2025-12-02 hasta 30-nov (1808) menos hasta 31-oct (1740), misma consulta del dia
  tourCompletion: 39,       // 38.89 redondeado
  thumbsUp: 0,
  thumbsDown: 0,
  promptGalleryClicks: 6,
  recentSearchClicks: 0,
  newSearchClicks: 1,
  wordDownloads: 0,
  excelDownloads: 0,
  // Consola de admin y encuestas: se cargan a mano al cierre. null = todavia no hay dato.
  csat: "100%", csatResponses: 2, csatAvg: 5.0, // manual: lista de encuestas, cierre de noviembre (1-dic) · 2 respuestas (5,5) · top-2 box 2/2 · avg 5.00 · n=2, no es una tasa
  prompts: 185, latency: "18s", unanswered: 105, missingSources: 4, // consola de admin, vista mensual del 1-dic-2026 (63 usuarios, 155 sesiones, 185 preguntas). 105 sin respuesta (57%), coincide con el incidente de acceso a los entornos del Banco
  // Paises: usuarios unicos Sin DEV (copy) en knowledgeplatform.iadb.org, 1-30 nov (metrica 1292887714, consulta del 1-dic, cierre). Total 213 = usuarios del mes.
  totalCountries: 30,
  countries: [
    { name: "United States (HQ)", code: "US", users: 126 },
    { name: "Argentina", code: "AR", users: 10 },
    { name: "Brazil", code: "BR", users: 8 },
    { name: "Costa Rica", code: "CR", users: 8 },
    { name: "Colombia", code: "CO", users: 7 },
    { name: "Peru", code: "PE", users: 7 },
    { name: "El Salvador", code: "SV", users: 6 },
    { name: "Panama", code: "PA", users: 5 },
    { name: "Mexico", code: "MX", users: 5 },
    { name: "Barbados", code: "BB", users: 4 },
    { name: "Chile", code: "CL", users: 3 },
    { name: "Ecuador", code: "EC", users: 3 },
    { name: "Spain", code: "ES", users: 3 },
    { name: "Uruguay", code: "UY", users: 3 },
    { name: "Bolivia", code: "BO", users: 2 },
    { name: "Cayman Islands", code: "KY", users: 2 },
    { name: "Nicaragua", code: "NI", users: 2 },
    { name: "Australia", code: "AU", users: 1 },
    { name: "Dominican Republic", code: "DO", users: 1 },
    { name: "France", code: "FR", users: 1 },
    { name: "Guatemala", code: "GT", users: 1 },
    { name: "Guyana", code: "GY", users: 1 },
    { name: "Haiti", code: "HT", users: 1 },
    { name: "Honduras", code: "HN", users: 1 },
    { name: "Italy", code: "IT", users: 1 },
    { name: "Jamaica", code: "JM", users: 1 },
    { name: "Paraguay", code: "PY", users: 1 },
    { name: "Portugal", code: "PT", users: 1 },
    { name: "Suriname", code: "SR", users: 1 },
    { name: "Trinidad & Tobago", code: "TT", users: 1 },
  ],
  // Pills: sesiones unicas con vista de pagina por pill, Sin DEV, 1-30 nov (pageDef 68 LL, 257 Data, 70 Inst. Docs, 69 Lit, 67 SP).
  pills: { lessons: 26, data: 13, institutional: 13, literature: 11, similar: 12 },
  // LWA: personas fuera del equipo en produccion, 1-15 nov; misma receta que octubre (unicos por elemento, equipo descontado a mano).
  // Total org-wide: crear 1, copiar 1, compartir 0, catalogo 0, compartidas 0; la persona no es del equipo.
  lwa: { creators: 1, copied: 1, shared: 0, viewed: 0, sharedViewed: 0 },
};

// ── DECEMBER 2026 (month to date). Misma receta que noviembre; anclas = cierre de noviembre (2,200 usuarios, 19,204 sesiones, 967 prompters).
const DECEMBER = {
  through: "2026-12-20",
  users: 120,                // Sin DEV (sjHJR3590z6j), metric_definition con segmentId, 1-20 dic
  sessions: 475,             // BhsN9vxRPN7V sin segmento (todos los entornos)
  prompters: 32,            // Sin DEV, click A3vpsKJZw0X8
  first_time: 40,           // control: usuarios Sin DEV desde 2025-12-22 hasta 20-dic (1761) menos hasta 30-nov (1721); baja 1 vs ayer por la ventana movil de un ano, misma consulta del dia
  prompts: null, latency: null, unanswered: null, missingSources: null, // consola de admin: se cargan al cierre
  tourCompletion: 29,       // iN3brKBr4rlY (28.57), 1-20 dic
  thumbsUp: 0, thumbsDown: 0, // AtpRWyuThJUq / x6Z3q26RMOra
  promptGalleryClicks: 4, recentSearchClicks: 3, newSearchClicks: 2, // lkwqkKIJQ25E / nfcBnYjQSAfT / tU5aopeDHc1k
  wordDownloads: 0, excelDownloads: 0, // 3EkjBy6jYByB / FIw2VjBWkJ6J
  csat: null, lwa: null,    // CSAT manual y LWA con resta manual del equipo: al cierre
  totalCountries: 23,       // 1292887714, Sin DEV, 1-20 dic (suma 120)
  countries: [
    { name: "United States (HQ)", code: "US", users: 68 },
    { name: "Colombia", code: "CO", users: 8 },
    { name: "Argentina", code: "AR", users: 6 },
    { name: "Brazil", code: "BR", users: 5 },
    { name: "Chile", code: "CL", users: 5 },
    { name: "Uruguay", code: "UY", users: 5 },
    { name: "Costa Rica", code: "CR", users: 4 },
    { name: "Mexico", code: "MX", users: 4 },
    { name: "Barbados", code: "BB", users: 3 },
    { name: "Bolivia", code: "BO", users: 2 },
    { name: "Cayman Islands", code: "KY", users: 2 },
    { name: "Peru", code: "PE", users: 2 },
    { name: "Belize", code: "BZ", users: 1 },
    { name: "Ecuador", code: "EC", users: 1 },
    { name: "El Salvador", code: "SV", users: 1 },
    { name: "Germany", code: "DE", users: 1 },
    { name: "Guyana", code: "GY", users: 1 },
    { name: "Honduras", code: "HN", users: 1 },
    { name: "Italy", code: "IT", users: 1 },
    { name: "Jamaica", code: "JM", users: 1 },
    { name: "Panama", code: "PA", users: 1 },
    { name: "Paraguay", code: "PY", users: 1 },
    { name: "Spain", code: "ES", users: 1 },
  ],
  pills: { lessons: 11, data: 4, institutional: 3, literature: 3, similar: 3 }, // sesiones por pageDef, Sin DEV
};

// Easter egg: el tab aparece al desbloquearlo (5 clics en el titulo o codigo Konami; queda recordado en el navegador),
// con ?wrapped en la URL o en un build con VITE_WRAPPED=1.
// Para lanzarlo, cambiar a `true` (o borrar la condicion).
const WRAPPED_ON = import.meta.env.VITE_WRAPPED === "1" || (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("wrapped"));

// ── KP WRAPPED: filas mensuales reales (bloques de arriba). Noviembre es parcial.
const WRAPPED_MONTHS = [
  ["2026-04", APRIL], ["2026-05", MAY], ["2026-06", JUNE], ["2026-07", JULY], ["2026-08", AUGUST],
  ["2026-09", SEPTEMBER], ["2026-10", OCTOBER], ["2026-11", NOVEMBER], ["2026-12", DECEMBER],
].map(([month, b]) => ({
  month, users: b.users, sessions: b.sessions, first_time: b.first_time ?? null, prompts: b.prompts ?? null, latency: b.latency ? parseInt(b.latency, 10) : null,
  partial: month === "2026-12", through: month === "2026-12" ? Number(DECEMBER.through.slice(8)) : null,
}));

// ── DECEMBER MONTHLY VIEW (to date) ─────────────────────────
function DecemberMonthly() {
  const M = "2026-12";
  const MCard = (p) => <MonthMetricCard {...p} variant="august" />;
  const through = new Date(`${DECEMBER.through}T00:00:00Z`).toLocaleString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const day = Number(DECEMBER.through.slice(8));
  const cumUsers = snapshotAt("unique_users", M), cumSessions = snapshotAt("sessions", M), cumPrompters = snapshotAt("prompters", M);
  const penetration = (cumUsers / BID_TOTAL * 100).toFixed(1);
  const returning = DECEMBER.users - DECEMBER.first_time;
  const pctOf = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const heading = (t, extra) => <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, ...extra }}>{t}</div>;
  const grid = (min) => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 10 });
  const led = (k) => L(M, k) ?? "—";
  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report — Month to date</div>
        <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>December 2026</div>
        <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory (segment Sin DEV) and the ledger · Updated daily, last complete day: {through}</div>
      </div>

      <TopInsights month="2026-12" />

      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to {through}, 2026 · month to date (November close + December)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: cumUsers.toLocaleString("en-US") },
            { label: "Prompters", value: cumPrompters.toLocaleString("en-US") },
            { label: "Sessions", value: cumSessions.toLocaleString("en-US") },
            { label: `Penetration of ${BID_TOTAL.toLocaleString("en-US")}`, value: `${penetration}%` },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {heading("📊 General Usability (December · to date)", { marginTop: 8 })}
      <div style={grid(160)}>
        <MCard meta="users" label="Users reached" value={String(DECEMBER.users)} desc="Unique people who used KP so far in December" accent />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(DECEMBER.prompters)} desc={`${pctOf(DECEMBER.prompters, DECEMBER.users)}% of users reached`} accent />
        <MCard meta="firstTime" label="New users" value={String(DECEMBER.first_time)} desc={`First-time visitors · other ${returning} are returning from prior months`} />
        <MCard meta="returningUsers" label="Returning users" value={String(returning)} desc={`${pctOf(returning, DECEMBER.users)}% of users reached · already knew KP before December`} />
        <MCard meta="sessions" label="Sessions" value={String(DECEMBER.sessions)} desc="Total for the month so far" />
      </div>

      {heading("🔍 Contextual Search & 🤖 Open Search (December · to date)")}
      <div style={grid(160)}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(led("cs_queries"))} desc="Visits across all contextual search pills · from the ledger" />
        <MCard label="Highlights (Open Search)" value={String(led("os_highlight"))} desc="Text highlighted in answers · from the ledger" />
        <MCard label="Global Search events" value={String(L(M, "cs_chips") + L(M, "cs_search_bar"))} desc={`Chips ${led("cs_chips")} · search bar ${led("cs_search_bar")} · from the ledger`} />
        <MCard label="Highlights (Contextual)" value={String(L(M, "cs_highlight_detail") + L(M, "cs_highlight_cards"))} desc={`Project detail ${led("cs_highlight_detail")} · cards ${led("cs_highlight_cards")} · from the ledger`} />
        <MCard label="Source link clicks" value={String(led("cs_source_link"))} desc="Contextual search · from the ledger" />
        <MCard label="Copies (Contextual)" value={String(led("cs_copy"))} desc="Copy button on project detail · from the ledger" />
        <MCard meta="prompts" label="Prompts sent" value="—" desc="Admin console · loaded at the close" />
        <MCard meta="latency" label="Latency" value="—" desc="Admin console · loaded at the close" small />
      </div>

      <div style={grid(160)}>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${DECEMBER.tourCompletion}%`} desc="Users who finished the tour · Dec 1–${day}" />
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(led("os_source_panel"))} desc="Open Search · from the ledger" />
        <MCard label="Copies (Open Search)" value={String(led("os_copy"))} desc="Text copied from answers · from the ledger" />
        <MCard label="Response feedback" value={`👍 ${DECEMBER.thumbsUp} · 👎 ${DECEMBER.thumbsDown}`} desc="AI responses rated" small />
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(DECEMBER.promptGalleryClicks)} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(DECEMBER.recentSearchClicks)} />
        <MCard meta="newSearch" label="New Search clicks" value={String(DECEMBER.newSearchClicks)} />
        <MCard label="Downloads" value={String(DECEMBER.wordDownloads + DECEMBER.excelDownloads)} desc={`Word ${DECEMBER.wordDownloads} · Excel ${DECEMBER.excelDownloads}`} />
        <MCard label="Most used pill — Lessons Learned" value={String(DECEMBER.pills.lessons)} desc={`Data ${DECEMBER.pills.data} · Institutional ${DECEMBER.pills.institutional} · Literature ${DECEMBER.pills.literature} · Similar Projects ${DECEMBER.pills.similar} · sessions`} small />
      </div>

      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {DECEMBER.totalCountries} countries · Dec 1–{day}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "6px 16px" }}>
          {DECEMBER.countries.map((c, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 6, fontSize: T.micro, color: INK2, padding: "3px 0" }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{[...c.code].map(ch => String.fromCodePoint(ch.charCodeAt(0) + 127397)).join("")} {c.name}</span>
              <span style={{ color: INK3, flexShrink: 0 }}>{c.users}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
        Still empty until the close: prompts, latency, answer rate and missing sources (admin console), CSAT (survey list), LWA (team removed by hand), frequent and power users (28-day snapshot at month end), users in a category, and average active time (the current query does not reproduce November's figure, so it is not shown).
      </div>

      <div style={{ background: SURF, border: `1px dashed ${BDR}`, borderRadius: R.lg, padding: "16px 20px", fontSize: T.xs, color: INK3, lineHeight: 1.6 }}>
        <strong style={{ color: INK2 }}>Month to date, {day} {day === 1 ? "day" : "days"} in.</strong> December is partial: it covers Dec 1–{day}, complete days only. It is not compared with November's full month; at this size one person moves a card, so read it as a first signal. The cards and the cumulative totals are refreshed every day; countries, pills, funnels, LWA, CSAT and the session sweep are added as the month fills, and the console figures land at the close.
        <br/><br/><strong style={{ color: INK2 }}>Where the numbers come from.</strong> Users, prompters and pill views are read from FullStory on the Sin DEV segment; sessions count all environments, team included. New users are the cumulative unique users to date minus November's close, read the same day.
      </div>
    </div>
  );
}

// ── NOVEMBER MONTHLY VIEW (closed 2026-12-01) ─────────────────────────
function NovemberMonthly() {
  const M = "2026-11";
  const MCard = (p) => <MonthMetricCard {...p} variant="august" momentumLabel="October" />;
  const O = "2026-10", octReturning = OCTOBER.users - OCTOBER.first_time;
  const through = new Date(`${NOVEMBER.through}T00:00:00Z`).toLocaleString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const day = Number(NOVEMBER.through.slice(8));
  const cumUsers = snapshotAt("unique_users", M), cumSessions = snapshotAt("sessions", M), cumPrompters = snapshotAt("prompters", M);
  const penetration = (cumUsers / BID_TOTAL * 100).toFixed(1);
  const returning = NOVEMBER.users - NOVEMBER.first_time;
  const pctOf = (a, b) => Math.round(a / b * 100);
  const heading = (t, extra) => <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: -8, ...extra }}>{t}</div>;
  const grid = (min) => ({ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 10 });
  const [showAllCountries, setShowAllCountries] = useState(false);
  const flag = (code) => code ? [...code.toUpperCase()].map(c => String.fromCodePoint(c.charCodeAt(0) + 127397)).join("") : "🌐";
  const regional = NOVEMBER.countries.filter(c => c.code !== "US");
  const usData = NOVEMBER.countries.find(c => c.code === "US");
  const countryTotal = NOVEMBER.countries.reduce((a, c) => a + c.users, 0);
  const usPct = Math.round(usData.users / countryTotal * 100);
  const maxUsers = regional[0].users;
  const chips = L(M, "cs_chips"), searchBar = L(M, "cs_search_bar");
  const downloads = NOVEMBER.wordDownloads + NOVEMBER.excelDownloads;
  const pending = "Pending · admin console";
  const signal = (title, body) => (
    <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 18px" }}>
      <div style={{ fontSize: T.xs, fontWeight: 600, color: INK, marginBottom: 6 }}>{title}</div>
      <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>{body}</p>
    </div>
  );

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 16 }}>

      <div style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
        <div style={{ minWidth: 0, flex: "1 1 320px" }}>
        <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Monthly Report</div>
        <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>November 2026</div>
        <div style={{ fontSize: T.sm, color: INK3 }}>IDB Knowledge Platform · Source: FullStory (segment Sin DEV) and the ledger · FullStory data through {through} (full month) · closed Dec 1</div>
        </div>
        <button
          onClick={() => {
            const P = "pending (loaded at the close)";
            const rows = [
              ["Metric", "Value"], ["Month", `November 2026 (Nov 1-${day}; closed)`],
              ["Users reached", NOVEMBER.users], ["Sessions", NOVEMBER.sessions], ["Prompters", NOVEMBER.prompters],
              ["New users", NOVEMBER.first_time], ["Returning users", returning], ["Tour completion %", NOVEMBER.tourCompletion + "%"],
              ["Avg. active time (s)", snapshotAt("avg_active_time_s", M)], ["Frequent users (28 days)", snapshotAt("frequent_users", M)], ["Power users (28 days)", snapshotAt("power_users", M)],
              ["Pill pageviews", L(M, "cs_queries")], ["Users in a category (month)", snapshotAt("cs_category_users", M)],
              ["Global Search events", chips + searchBar], ["Open Search highlights", L(M, "os_highlight")],
              ["Open Search copies", L(M, "os_copy")], ["Source panel clicks (OS)", L(M, "os_source_panel")],
              ["Thumbs up", NOVEMBER.thumbsUp], ["Thumbs down", NOVEMBER.thumbsDown], ["Prompt Gallery clicks", NOVEMBER.promptGalleryClicks],
              ["Recent Search clicks", NOVEMBER.recentSearchClicks], ["New Search clicks", NOVEMBER.newSearchClicks],
              ["Word downloads", NOVEMBER.wordDownloads], ["Excel downloads", NOVEMBER.excelDownloads],
              ["LWA: created a lesson (people outside the team, Nov 1-15)", NOVEMBER.lwa.creators], ["LWA: copied one out (people, Nov 1-15)", NOVEMBER.lwa.copied],
              ["LWA: shared with a colleague (people, Nov 1-15)", NOVEMBER.lwa.shared], ["LWA: opened from the catalogue (people, Nov 1-15)", NOVEMBER.lwa.viewed], ["LWA: opened a shared lesson (people, Nov 1-15)", NOVEMBER.lwa.sharedViewed],
              ["Countries (Nov 1-" + day + ")", NOVEMBER.totalCountries],
              ["Prompts sent", NOVEMBER.prompts ?? P], ["Latency", NOVEMBER.latency ?? P], ["CSAT", NOVEMBER.csat ?? P],
              ["Cumulative users (Sep 1 2025-" + NOVEMBER.through + ")", cumUsers], ["Cumulative prompters", cumPrompters], ["Cumulative sessions", cumSessions],
              ["Cumulative penetration", penetration + "%"],
            ];
            const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `KP_Monthly_November_2026_to_${NOVEMBER.through}.csv`; a.click();
            URL.revokeObjectURL(url);
          }}
          style={{ fontFamily: "inherit", fontSize: T.xs, fontWeight: 500, padding: "7px 14px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2 }}
        >↓ Export CSV</button>
      </div>

      <TopInsights month="2026-11" />

      <div style={{ background: AMBER_PALE, border: `1px solid ${BDR}`, borderLeft: `3px solid ${AMBER}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.sm, color: INK, lineHeight: 1.5 }}>
        <strong>Context: access to Bank systems.</strong> In November there was an issue with access to the Bank's environments, so Open Search returned no results for part of the month. Read the questions without an answer, the share of people asking and the Assistant cases in the session sweep with that in mind: part of it is the incident, not the product.
      </div>

      <div style={{ background: NAVY, borderRadius: R.lg, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 14 }}>
          Cumulative totals — Sep 1, 2025 to {through}, 2026 · November close (October close + November)
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16 }}>
          {[
            { label: "Users reached", value: cumUsers.toLocaleString("en-US") },
            { label: "Prompters", value: cumPrompters.toLocaleString("en-US") },
            { label: "Sessions", value: cumSessions.toLocaleString("en-US") },
            { label: `Penetration of ${BID_TOTAL.toLocaleString("en-US")}`, value: `${penetration}%` },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h2, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {heading("📊 General Usability (November)", { marginTop: 8 })}
      <div style={grid(160)}>
        <MCard meta="users" label="Users reached" value={String(NOVEMBER.users)} desc="Unique people who used KP in November" accent momentum={OCTOBER.users} />
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(NOVEMBER.prompters)} desc={`${pctOf(NOVEMBER.prompters, NOVEMBER.users)}% of users reached`} accent momentum={OCTOBER.prompters} />
        <MCard meta="firstTime" label="New users" value={String(NOVEMBER.first_time)} desc={`First-time visitors · other ${returning} are returning from prior months`} momentum={OCTOBER.first_time} />
        <MCard meta="returningUsers" label="Returning users" value={String(returning)} desc={`${pctOf(returning, NOVEMBER.users)}% of users reached · already knew KP before November`} momentum={octReturning} />
        <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.lg, padding: "16px 18px" }}>
          <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, marginBottom: 8 }}>Penetration</div>
          <div style={{ fontSize: T.kpi, fontWeight: 600, color: BLUE_D, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 10 }}>{Math.round(NOVEMBER.users/BID_TOTAL*100*10)/10}%</div>
          <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden", marginBottom: 6 }}>
            <div style={{ width: `${Math.round(NOVEMBER.users/BID_TOTAL*100*10)/10}%`, height: "100%", background: BLUE_D, borderRadius: R.pill }} />
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span>{NOVEMBER.users} users</span><span>{BID_TOTAL.toLocaleString("en-US")} total</span>
          </div>
          <div style={{ fontSize: T.micro, color: BLUE, lineHeight: 1.4 }}>Share of all IDB staff & consultants · November</div>
        </div>
        <MCard meta="tourCompletion" label="% Onboarding completed" value={`${NOVEMBER.tourCompletion}%`} desc="Users who finished the tour" momentum={OCTOBER.tourCompletion} />
        <MCard meta="sessions" label="Sessions" value={String(NOVEMBER.sessions)} desc="Total for the month" momentum={OCTOBER.sessions} />
        <MCard meta="activeTime" label="Avg. active time" value={`${snapshotAt("avg_active_time_s", M).toFixed(1)} s`} desc="Per page view · November" momentum={snapshotAt("avg_active_time_s", O)} />
        <MCard meta="frequentUsers" label="Frequent users" value={String(snapshotAt("frequent_users", M))} desc={`≥4 visits in the 28 days up to Nov ${day}`} momentum={snapshotAt("frequent_users", O)} />
        <MCard meta="powerUsers" label="Power users" value={String(snapshotAt("power_users", M))} desc={`≥8 visits in the 28 days up to Nov ${day}`} momentum={snapshotAt("power_users", O)} />
      </div>

      {/* Geo */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 12 }}>
          🌎 Geographic Reach — {NOVEMBER.totalCountries} countries · Nov 1–{day}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, padding: "8px 12px", background: BLUE_L, borderRadius: R.md }}>
          <span style={{ fontSize: T.xl, flexShrink: 0 }}>🇺🇸</span>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
              <span style={{ fontSize: T.sm, fontWeight: 500, color: BLUE_D }}>United States (HQ)</span>
              <span style={{ fontSize: T.sm, color: BLUE_D, fontWeight: 500 }}>{usData.users} · {usPct}%</span>
            </div>
            <div style={{ background: BLUE_M, borderRadius: R.pill, height: 6, overflow: "hidden" }}>
              <div style={{ width: `${usPct}%`, height: "100%", background: BLUE_DEEP, borderRadius: R.pill }} />
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "6px 16px" }}>
          {(showAllCountries ? regional : regional.slice(0, 12)).map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 0" }}>
              <span style={{ fontSize: T.base, flexShrink: 0 }}>{flag(c.code)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                  <span style={{ fontSize: T.micro, color: INK2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</span>
                  <span style={{ fontSize: T.micro, color: INK3, flexShrink: 0, marginLeft: 4 }}>{c.users}</span>
                </div>
                <div style={{ background: BG, borderRadius: R.pill, height: 3, overflow: "hidden" }}>
                  <div style={{ width: `${(c.users / maxUsers) * 100}%`, height: "100%", background: c.users >= 4 ? BLUE_DEEP : c.users >= 2 ? BLUE : BLUE_SOFT, borderRadius: R.pill }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {regional.length > 12 && (
          <button onClick={() => setShowAllCountries(!showAllCountries)} style={{ fontFamily: "inherit", fontSize: T.micro, fontWeight: 500, marginTop: 8, padding: "5px 12px", border: `1px solid ${BDR}`, borderRadius: R.md, cursor: "pointer", background: SURF, color: INK2 }}>
            {showAllCountries ? "▴ Show less" : `▾ Show all ${regional.length} countries`}
          </button>
        )}
        <div style={{ marginTop: 10, fontSize: T.micro, color: INK3, fontStyle: "italic", lineHeight: 1.5 }}>
          Same recipe as October's table: people with activity on the production site, segment Sin DEV. Read for Nov 1–{day}, when the month had {NOVEMBER.users} users. The rows add up to {countryTotal}, a little more than those {NOVEMBER.users}, because a few people were seen in more than one country (travel or VPN).
        </div>
      </div>

      {heading("🔍 Contextual Search (November)")}
      <div style={grid(200)}>
        <MCard meta="pillPageviews" label="Queries (pill views)" value={String(L(M, "cs_queries"))} desc="Total visits across all contextual search pills · from the ledger" accent momentum={L(O, "cs_queries")} />
        <MCard meta="categoryUsers" label="Users in a category" value={String(snapshotAt("cs_category_users", M))} desc="People who opened at least one knowledge category · November · from the ledger" momentum={snapshotAt("cs_category_users", O)} />
        <MCard label="Global Search events" value={String(chips + searchBar)} desc={`Chips ${chips} · search bar ${searchBar} · from the ledger`} momentum={L(O, "cs_chips") + L(O, "cs_search_bar")} />
        <MCard label="Most used pill — Lessons Learned" value={String(NOVEMBER.pills.lessons)} desc={`Data ${NOVEMBER.pills.data} · Institutional Documents ${NOVEMBER.pills.institutional} · sessions · live via MCP`} small />
        <MCard label={<>Least used pill —<br/>Literature</>} value={String(NOVEMBER.pills.literature)} desc={`Similar Projects ${NOVEMBER.pills.similar} · sessions · live via MCP`} small />
      </div>

      {heading("🤖 Knowledge Assistant — Open Search (November)")}
      <div style={grid(160)}>
        <MCard meta="prompters" label="Prompters (≥1 prompt)" value={String(NOVEMBER.prompters)} desc={`${pctOf(NOVEMBER.prompters, NOVEMBER.users)}% of users reached`} accent momentum={OCTOBER.prompters} />
        <MCard meta="prompts" label="Prompts sent" value={String(NOVEMBER.prompts)} desc={`${(NOVEMBER.prompts / NOVEMBER.prompters).toFixed(1)} per prompter · admin console`} momentum={OCTOBER.prompts} />
        <MCard meta="latency" label="Latency" value={NOVEMBER.latency} desc="Average response time · admin console" small momentum={parseInt(OCTOBER.latency, 10)} />
        <MCard label="Highlights" value={String(L(M, "os_highlight"))} desc="Text highlighted in answers · from the ledger" momentum={L(O, "os_highlight")} />
        <MCard label="Copies" value={String(L(M, "os_copy"))} desc="Text copied from answers · from the ledger" momentum={L(O, "os_copy")} />
        <MCard meta="sourceClicks" label="Source panel clicks" value={String(L(M, "os_source_panel"))} desc="Clicks on source panel · from the ledger" momentum={L(O, "os_source_panel")} />
        <MCard label="Response feedback" value={`👍 ${NOVEMBER.thumbsUp} · 👎 ${NOVEMBER.thumbsDown}`} desc="AI responses rated" small />
        <MCard meta="csat" label="CSAT" value={NOVEMBER.csat} desc={`Top-2 box, ${NOVEMBER.csatResponses} of ${NOVEMBER.csatResponses} responses · avg ${NOVEMBER.csatAvg.toFixed(2)} ★ · survey list · n=${NOVEMBER.csatResponses} is far too small to read as a rate`} small />
        <MCard meta="promptGallery" label="Prompt Gallery clicks" value={String(NOVEMBER.promptGalleryClicks)} momentum={OCTOBER.promptGalleryClicks} />
        <MCard meta="recentSearch" label="Recent Search clicks" value={String(NOVEMBER.recentSearchClicks)} momentum={OCTOBER.recentSearchClicks} />
        <MCard meta="newSearch" label="New Search clicks" value={String(NOVEMBER.newSearchClicks)} momentum={OCTOBER.newSearchClicks} />
      </div>

      {heading("🛡️ Answer quality guardrails (November)")}
      <div style={grid(160)}>
        <MCard label="Answer rate" value={`${100 - Math.round(NOVEMBER.unanswered / NOVEMBER.prompts * 100)}%`} desc={`${NOVEMBER.prompts - NOVEMBER.unanswered} of ${NOVEMBER.prompts} questions answered · admin console · ${100 - Math.round(OCTOBER.unanswered / OCTOBER.prompts * 100)}% in October`} accent momentum={100 - Math.round(OCTOBER.unanswered / OCTOBER.prompts * 100)} />
        <MCard label="Missing sources" value={String(NOVEMBER.missingSources)} desc={`Answers the console flags with a missing source · ${OCTOBER.missingSources} in October`} momentum={OCTOBER.missingSources} />
        <MCard label="Extraction" value={`${(L(M, "os_copy") / NOVEMBER.prompts * 100).toFixed(1)}`} desc={`Open Search copies per 100 questions · ${(L("2026-10", "os_copy") / OCTOBER.prompts * 100).toFixed(1)} in October`} momentum={L("2026-10", "os_copy") / OCTOBER.prompts * 100} />
        <MCard meta="latency" label="Latency" value={NOVEMBER.latency} desc={`Average response time · admin console · ${OCTOBER.latency} in October`} small momentum={parseInt(OCTOBER.latency, 10)} />
        <MCard meta="csat" label="CSAT" value={NOVEMBER.csat} desc={`n=${NOVEMBER.csatResponses} · same as October (100% on n=2) · too few to read as a rate`} small />
      </div>
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}>
        ℹ <strong>Answers dropped with the access incident.</strong> Only 43% of November questions got an answer (89% in October), while latency improved to 18s and missing sources fell to 4. The drop matches the month's issue with access to the Bank's environments, when Open Search returned no results; read it as the incident, not as the product. Console figures from the recalculated monthly view of Dec 1.
      </div>

      {heading("📄 Content Engagement (November)")}
      <ContentEngagementCard
        rows={engagementRows(M, downloads)}
        note={`Downloads: ${NOVEMBER.wordDownloads} Word · ${NOVEMBER.excelDownloads} Excel. Full month.`}
      />

      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      {heading("📝 Lessons Writing Assistant — LWA (November)")}
      <div style={grid(160)}>
        <MCard meta="lessonsGenerated" label="Created a lesson" value={String(NOVEMBER.lwa.creators)} desc="People outside the team who wrote at least one lesson · live via MCP" accent />
        <MCard meta="lwaCopy" label="Copied one out" value={String(NOVEMBER.lwa.copied)} desc="People outside the team who took the generated lesson away · live via MCP" />
        <MCard meta="lwaShare" label="Shared with a colleague" value={String(NOVEMBER.lwa.shared)} desc="Nobody outside the team shared one yet" />
        <MCard meta="lwaView" label="Opened from the catalogue" value={String(NOVEMBER.lwa.viewed)} desc="Nobody outside the team opened one from the catalogue yet" />
        <MCard meta="lwaSharedView" label="Opened a shared lesson" value={String(NOVEMBER.lwa.sharedViewed)} desc="Nobody outside the team read one they received" />
      </div>
      <div style={{ background: BLUE_L, border: `1px solid ${BLUE_M}`, borderRadius: R.md, padding: "10px 14px", fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}>
        ℹ <strong>People, not clicks, and the build team is excluded.</strong> Same method as October: unique people on the production site for each step, with the build team's accounts removed by hand. So far it is one person, who created a lesson and copied it.
      </div>

      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <FunnelSection f={FUNNELS.november} />

      <div style={{ borderTop: `2px solid ${BDR}`, margin: "8px 0" }} />

      <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK2, fontWeight: 500, marginBottom: 4 }}>Signals — November (closed)</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        {signal("Reach passes October", `${NOVEMBER.users} users and ${NOVEMBER.sessions} sessions, ${NOVEMBER.first_time} of them first-timers. October closed at ${OCTOBER.users} users and ${OCTOBER.first_time} first-timers: more people came back, fewer arrived for the first time.`)}
        {signal("Searching holds; taking content away does not", `${NOVEMBER.prompters} people searched in Open Search, with ${L(M, "os_highlight")} highlights and ${L(M, "os_copy")} copies. In the pills, ${snapshotAt("cs_category_users", M)} people opened one and only ${L(M, "cs_copy")} copy was made.`)}
        {signal(`Penetration reaches ${penetration}%`, `${cumUsers.toLocaleString("en-US")} cumulative users — October's close of 2,132 plus ${NOVEMBER.first_time} first-timers. ${snapshotAt("cs_category_users_cum", M)} people have opened a knowledge category since October 2025, ${snapshotAt("cs_category_users", M)} of them this month.`)}
        {signal("New questions, same walls", "27 sessions read: people ask how the Bank works and want files or lists, and hit the same sign-in errors and repeated tour as before. See the qualitative section below.")}
      </div>

      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6 }}>Retention by cohort</div>
        <div style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5 }}>Pending. The November column of each cohort was not computed in this close; it lands in the next update. The October table, in the October view, remains the latest complete read.</div>
      </div>

      <QualitativeSection q={QUALITATIVE.november} />

      <div style={{ background: SURF, border: `1px dashed ${BDR}`, borderRadius: R.lg, padding: "16px 20px", fontSize: T.xs, color: INK3, lineHeight: 1.6 }}>
        <strong style={{ color: INK2 }}>November is closed.</strong> It covers Nov 1–30, closed on Dec 1. Countries, pills and the Open Search and pill funnels are read for the full month; the session sweep covers 27 sessions from Nov 1–26; LWA and the LWA funnel are still Nov 1–15.
        <br/><br/><strong style={{ color: INK2 }}>Where the numbers come from.</strong> Users, prompters, onboarding, feedback, search clicks, countries, pills, funnels and LWA are read from FullStory on the Sin DEV segment (LWA removes the team by hand, as in October); sessions count all environments, team included. New users are the cumulative unique users to date minus October's close, read the same day. Highlights, copies, source clicks and pill views come from the ledger (data/kp_ledger.csv, segment Sin DEV (copy)). Frequent and power users use a rolling 28-day window that ends on Nov 30, with the team accounts removed by hand.
        <br/><br/><strong style={{ color: INK2 }}>Still empty:</strong> retention cohorts. CSAT is loaded by hand from the survey list (two responses in November, both 5 stars). They are loaded at the close, not estimated.
      </div>

    </div>
  );
}

// ── PRODUCT BENCHMARK ─────────────────────────────────────
function Benchmark() {
  const reachProducts = [
    { name: "Fiduciary Interface",        users: 500, kp: false },
    { name: "Client Connectivity (IDB staff)", users: 380, kp: false },
    { name: "Knowledge Platform",         users: 371, kp: true, sub: "median Apr–Jul · 251 in July alone" },
    { name: "Convergence — My Tasks",     users: 270, kp: false },
    { name: "Impact Management",          users: 163, kp: false },
    { name: "Convergence — Control",      users: 100, kp: false },
    { name: "Aurora",                     users: 87,  kp: false },
    { name: "Digital Solution Portal",    users: 10,  kp: false, sub: "internal pilot" },
  ];
  const maxReach = 500;

  const kpSeries = [
    { month: "Apr 2026", value: 588, pct: "16.3% of 3,600" },
    { month: "May 2026", value: 363, pct: "10.1% of 3,600" },
    { month: "Jun 2026", value: 379, pct: "10.5% of 3,600" },
    { month: "Jul 2026", value: 251, pct: "7% of 3,600" },
    { month: "Median",   value: 371, pct: "10.3% of 3,600", highlight: true },
  ];

  const intensity = [
    { name: "Knowledge Platform",        val: 2.9,  sub: "717 sessions · 251 users", kp: true, color: BLUE },
    { name: "Client Connectivity (staff)", val: 5.3, sub: "~1,997 sessions · ~380 users", color: BLUE },
    { name: "Client Connectivity (external)", val: 9.6, sub: "13,418 sessions · ~1,400 users", color: PURPLE_L },
    { name: "Digital Solution Portal",   val: 12.4, sub: "124 sessions · ~10 users", color: BDR_2 },
    { name: "Impact Management",         val: 23.5, sub: "3,836 sessions · 163 users", color: GREEN },
  ];
  const maxIntensity = 23.5;

  return (
    <div style={{ maxWidth: PAGE_W, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <div>
        <div style={{ fontSize: T.xs, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>Context</div>
        <div style={{ fontSize: T.h2, fontWeight: 600, color: INK, letterSpacing: "-0.02em", marginBottom: 4 }}>IDB Product Benchmark — July 2026</div>
        <div style={{ fontSize: T.sm, color: INK3 }}>Where KP sits among other IDB digital products · Sources: FullStory (KP) + Datadog RUM (rest)</div>
      </div>

      {/* One-line read */}
      <div style={{ background: NAVY, borderRadius: R.lg, padding: "20px 24px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: ON_DARK_2, marginBottom: 10 }}>The one-line read</div>
        <div style={{ fontSize: T.lg, fontWeight: 500, color: ON_ACCENT, lineHeight: 1.5, marginBottom: 18 }}>
          KP's reach is mid-pack among IDB internal tools. Its frequency is the lowest — because it competes for a different moment: the occasional question, not the daily task.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {[
            { v: "251", l: "KP MAU · July" },
            { v: "371", l: "KP MAU · median Apr–Jul" },
            { v: "2.9", l: "Sessions per user · July" },
            { v: "36%", l: "Returned 2+ times" },
          ].map((m, i) => (
            <div key={i}>
              <div style={{ fontSize: T.h1, fontWeight: 600, color: ON_ACCENT, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{m.v}</div>
              <div style={{ fontSize: T.micro, color: ON_DARK_2, textTransform: "uppercase", letterSpacing: "0.04em" }}>{m.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 1 · REACH */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "20px 24px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>1 · Reach</div>
        <div style={{ fontSize: T.lg, fontWeight: 500, color: INK, marginBottom: 8 }}>Monthly active users across IDB digital products</div>
        <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: "0 0 14px 0", fontFamily: FONT }}>
          No internal IDB tool clears 400 monthly users on staff. Read against that ceiling, KP is not a small product — it is inside the normal band for bank-wide internal software.
        </p>

        {/* Copilot callout */}
        <div style={{ background: BLUE_L, borderRadius: R.md, padding: "10px 14px", marginBottom: 16, display: "flex", gap: 12, alignItems: "baseline" }}>
          <span style={{ fontSize: T.lg, fontWeight: 500, color: BLUE_D, flexShrink: 0 }}>~2,900</span>
          <span style={{ fontSize: T.xs, color: BLUE_D, lineHeight: 1.5 }}><strong>Microsoft Copilot</strong> — off scale, excluded from the chart below. A general-purpose assistant embedded in Office; not a comparable knowledge product, but it sets the ceiling of what "everyone uses it" looks like at the IDB.</span>
        </div>

        {/* Reach bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {reachProducts.map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 200, flexShrink: 0 }}>
                <div style={{ fontSize: T.sm, color: p.kp ? BLUE_D : INK2, fontWeight: p.kp ? 600 : 400 }}>{p.name}</div>
                {p.sub && <div style={{ fontSize: T.micro, color: INK3 }}>{p.sub}</div>}
              </div>
              <div style={{ flex: 1, background: BG, borderRadius: R.sm, height: 16, overflow: "hidden" }}>
                <div style={{ width: `${(p.users/maxReach)*100}%`, height: "100%", background: p.kp ? BLUE_DEEP : BLUE_PALE, borderRadius: R.sm }} />
              </div>
              <div style={{ width: 40, textAlign: "right", fontSize: T.sm, color: p.kp ? BLUE_D : INK2, fontWeight: p.kp ? 600 : 400 }}>{p.users}</div>
            </div>
          ))}
        </div>

        {/* KP series */}
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, margin: "20px 0 10px 0" }}>Which KP number to use — post go-live series</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
          {kpSeries.map((k, i) => (
            <div key={i} style={{ background: k.highlight ? BLUE_L : SURF, border: `1px solid ${k.highlight ? BLUE_M : BDR}`, borderRadius: R.md, padding: "10px 12px" }}>
              <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>{k.month}</div>
              <div style={{ fontSize: T.h3, fontWeight: 500, color: k.highlight ? BLUE_D : INK, letterSpacing: "-0.02em", lineHeight: 1, marginBottom: 4 }}>{k.value}</div>
              <div style={{ fontSize: T.micro, color: k.highlight ? BLUE_D : INK3 }}>{k.pct}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: T.xs, color: INK3, lineHeight: 1.5, margin: "12px 0 0 0", fontFamily: FONT }}>
          April is the launch spike; May–June are the stable plateau; July is the outlier. The median neutralises the spike without dropping July. Every reasonable window — median Apr–Jun 379, mean Apr–Jul 395, mean Apr–Jun 443 — lands between 10% and 11% penetration, which is why 371 / 10.3% is the defensible headline rather than any single month.
        </p>
      </div>

      {/* 2 · INTENSITY */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "20px 24px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>2 · Intensity</div>
        <div style={{ fontSize: T.lg, fontWeight: 500, color: INK, marginBottom: 8 }}>Sessions per user — how often people come back within the month</div>
        <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: "0 0 14px 0", fontFamily: FONT }}>
          Only five products report both sessions and users, so this comparison is narrower than the reach chart. Fiduciary Interface, Convergence, Copilot and Aurora are excluded: users available, sessions not.
        </p>

        {/* Intensity legend */}
        <div style={{ display: "flex", gap: 20, marginBottom: 10, fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em" }}>
          <span style={{ color: BLUE }}>Occasional lookup</span>
          <span style={{ color: PURPLE }}>Recurring</span>
          <span style={{ color: GREEN }}>Daily work tool</span>
        </div>

        {/* Intensity bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {intensity.map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 200, flexShrink: 0 }}>
                <div style={{ fontSize: T.sm, color: p.kp ? BLUE_D : INK2, fontWeight: p.kp ? 600 : 400 }}>{p.name}</div>
                <div style={{ fontSize: T.micro, color: INK3 }}>{p.sub}</div>
              </div>
              <div style={{ flex: 1, background: BG, borderRadius: R.sm, height: 16, overflow: "hidden" }}>
                <div style={{ width: `${(p.val/maxIntensity)*100}%`, height: "100%", background: p.color, borderRadius: R.sm }} />
              </div>
              <div style={{ width: 40, textAlign: "right", fontSize: T.sm, color: p.kp ? BLUE_D : INK2, fontWeight: p.kp ? 600 : 400 }}>{p.val}</div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: T.xs, color: INK3, lineHeight: 1.5, margin: "14px 0 0 0", fontFamily: FONT }}>
          <strong>Frequency measures product type, not product quality.</strong> Impact Management is used daily because the work happens inside it — it is mandatory and transactional. KP is an optional lookup tool, so comparing raw frequency structurally favours mandatory software. Digital Solution Portal (10 users) is shown for completeness only: one person entering twenty times moves that average on its own.
        </p>
      </div>

      {/* 3 · RETURN */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "20px 24px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 4 }}>3 · Return</div>
        <div style={{ fontSize: T.lg, fontWeight: 500, color: INK, marginBottom: 8 }}>Behind the 2.9 average there are two very different populations</div>
        <p style={{ fontSize: T.sm, color: INK2, lineHeight: 1.5, margin: "0 0 14px 0", fontFamily: FONT }}>
          The monthly average blends people who never came back with people who use KP regularly. Split apart, the number stops being a verdict and becomes a lever.
        </p>

        {/* Split bar */}
        <div style={{ display: "flex", gap: 4, marginBottom: 8, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 200px", background: BG, borderRadius: R.md, padding: "14px 16px", textAlign: "center", boxSizing: "border-box" }}>
            <span style={{ fontSize: T.md, color: INK2 }}>~160 · one single visit</span>
          </div>
          <div style={{ flex: "1 1 120px", background: BLUE_DEEP, borderRadius: R.md, padding: "14px 16px", textAlign: "center", boxSizing: "border-box" }}>
            <span style={{ fontSize: T.md, color: ON_ACCENT, fontWeight: 600 }}>91 · came back</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: T.micro, color: INK3, marginBottom: 16 }}>
          <span>64% did not return within July</span>
          <span>36% recorded 2+ sessions</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ border: `1px solid ${BDR}`, borderRadius: R.md, padding: "14px 16px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6 }}>The real asset</div>
            <p style={{ fontSize: T.xs, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>91 people already treat KP as a recurring tool. That base — not the headline average — is what the roadmap should be protecting and growing.</p>
          </div>
          <div style={{ border: `1px solid ${BDR}`, borderRadius: R.md, padding: "14px 16px" }}>
            <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 6 }}>The lever</div>
            <p style={{ fontSize: T.xs, color: INK2, lineHeight: 1.5, margin: 0, fontFamily: FONT }}>The goal is not to reach 23.5. It is the second visit: converting one-time users requires no new acquisition — they are already inside.</p>
          </div>
        </div>
      </div>

      {/* METHOD */}
      <div style={{ background: SURF, border: `1px solid ${BDR}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "20px 24px" }}>
        <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, marginBottom: 10 }}>Method & caveats</div>
        <ul style={{ margin: 0, paddingLeft: 16, fontSize: T.xs, color: INK2, lineHeight: 1.7, fontFamily: FONT }}>
          <li>KP figures from FullStory; all other products from Datadog RUM, 1–31 July 2026, bots excluded (–@device.type:Bot).</li>
          <li>Session criteria differ between FullStory and Datadog RUM — the frequency comparison is indicative, not exact.</li>
          <li>Internal vs external split by @iadb.org domain; email casing is inconsistent across IDB apps, so filters were run in both cases. Approximate in Convergence.</li>
          <li>MAU for comparables read off Datadog charts; treat as ±5%. Operations Portal and Cartera Inteligente have no July data / no instrumentation.</li>
          <li>Penetration denominator: 3,600 eligible IDB staff.</li>
        </ul>
      </div>

    </div>
  );
}

// ── APP ───────────────────────────────────────────────────
function App() {
  const [view, setView] = useState("december");
  const egg = useWrappedEgg();
  const hint = useEndOfPageHint(view, view === "wrapped" || egg.open);
  const [monthOpen, setMonthOpen] = useState(false);
  const [launchOpen, setLaunchOpen] = useState(false);

  const MONTHS = [
    { id: "december",  label: "December 2026 · to date" },
    { id: "november",  label: "November 2026" },
    { id: "october",   label: "October 2026" },
    { id: "september", label: "September 2026" },
    { id: "august",  label: "August 2026" },
    { id: "july",    label: "July 2026" },
    { id: "june",    label: "June 2026" },
    { id: "may",     label: "May 2026" },
    { id: "monthly", label: "April 2026" },
  ];
  // Lanzamiento y contexto: vistas de una sola vez (go-live y comparacion con otras plataformas), no se actualizan.
  const LAUNCH_VIEWS = [
    { id: "smoke",  label: "Smoke Test", sub: "Go-live · 0–48h" },
    { id: "week1",  label: "Week 1 Pulse", sub: "Mar 31–Apr 10" },
    { id: "week12", label: "Week 1+2", sub: "Mar 31–Apr 17" },
    { id: "benchmark", label: "Benchmark", sub: "KP vs other IDB platforms · Apr–Jul" },
  ];

  const isMonth = MONTHS.some(m => m.id === view);
  const currentMonth = MONTHS.find(m => m.id === view);
  const currentLaunch = LAUNCH_VIEWS.find(l => l.id === view);

  // expanded: undefined para botones simples; true/false para los que abren un menu (aria-expanded + aria-haspopup).
  const ddBtn = (active, onClick, children, expanded) => (
    <button type="button" onClick={onClick} aria-pressed={expanded === undefined ? active : undefined} aria-expanded={expanded} aria-haspopup={expanded === undefined ? undefined : "menu"} style={{
      fontFamily: "inherit", fontSize: T.sm, fontWeight: 500,
      padding: "8px 14px", border: `1px solid ${active ? BLUE : BDR}`,
      borderRadius: R.md, cursor: "pointer", letterSpacing: "-0.005em", fontWeight: 500,
      background: active ? BLUE : SURF, color: active ? ON_ACCENT : INK3,
      display: "flex", alignItems: "center", gap: 6,
    }}>
      {children}
    </button>
  );

  const ddMenu = (items, onPick, closeFn) => (
    <div style={{
      position: "absolute", top: "calc(100% + 4px)", right: 0, zIndex: 50,
      background: SURF, border: `1px solid ${BDR}`, borderRadius: R.md,
      boxShadow: "0 8px 24px rgba(10,35,66,0.12)", minWidth: 180, overflow: "hidden",
    }} role="menu" onKeyDown={(e) => { if (e.key === "Escape") closeFn(); }}>
      {items.map((item) => (
        <button key={item.id} type="button" role="menuitem" aria-current={view === item.id ? "page" : undefined}
          onClick={() => { onPick(item.id); closeFn(); }}
          style={{
            fontFamily: "inherit", display: "block", width: "100%", textAlign: "left",
            padding: "10px 14px", border: "none", cursor: "pointer",
            background: view === item.id ? BLUE_L : SURF,
            color: view === item.id ? BLUE_D : INK2, fontSize: T.sm, fontWeight: 500,
          }}>
          {item.label}
          {item.sub && <span style={{ display: "block", fontSize: T.micro, color: INK3, marginTop: 2 }}>{item.sub}</span>}
        </button>
      ))}
    </div>
  );

  return (
    <div style={{ fontFamily: FONT, fontVariantNumeric: "tabular-nums", background: BG, minHeight: "100vh", color: INK, fontSize: T.base }}
      onClick={() => { if (monthOpen) setMonthOpen(false); if (launchOpen) setLaunchOpen(false); }}>
      <style>{A11Y_CSS}</style>

      {/* Topbar */}
      <div style={{
        background: SURF, borderBottom: `1px solid ${BDR}`,
        padding: "12px 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between", gap: 10, flexWrap: "wrap",
        position: "sticky", top: 0, zIndex: 20,
      }}>
        <div>
          <div style={{ fontSize: T.micro, letterSpacing: "0.04em", textTransform: "uppercase", color: BLUE, fontWeight: 500, marginBottom: 2 }}>
            IDB Knowledge Platform
          </div>
          <div onClick={egg.onTitleClick} style={{ fontSize: T.base, fontWeight: 500, color: INK, userSelect: "none" }}>Post Go-live Key Metrics</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }} onClick={(e) => e.stopPropagation()}>
          {/* 1. Seguimiento mensual: el reporte que se actualiza cada dia */}
          <div style={{ position: "relative" }}>
            {ddBtn(isMonth, () => { setMonthOpen(!monthOpen); setLaunchOpen(false); }, (
              <>Monthly report: {isMonth ? currentMonth.label : MONTHS[0].label} <span aria-hidden="true" style={{ fontSize: T.micro }}>▾</span></>
            ), monthOpen)}
            {monthOpen && ddMenu(MONTHS, setView, () => setMonthOpen(false))}
          </div>
          {/* 2. Tendencias: la serie historica y acumulada */}
          {ddBtn(view === "usability", () => { setView("usability"); setMonthOpen(false); setLaunchOpen(false); }, "Usability trends")}
          {/* 3. Research cualitativo */}
          {ddBtn(view === "library", () => { setView("library"); setMonthOpen(false); setLaunchOpen(false); }, "Case library")}
          {/* 4. Lanzamiento y contexto (archivo) */}
          <div style={{ position: "relative" }}>
            {ddBtn(!!currentLaunch, () => { setLaunchOpen(!launchOpen); setMonthOpen(false); }, (
              <>{currentLaunch ? currentLaunch.label : "Launch & benchmark"} <span aria-hidden="true" style={{ fontSize: T.micro }}>▾</span></>
            ), launchOpen)}
            {launchOpen && ddMenu(LAUNCH_VIEWS, setView, () => setLaunchOpen(false))}
          </div>
          {(WRAPPED_ON || egg.unlocked) && ddBtn(view === "wrapped", () => { setView("wrapped"); setMonthOpen(false); setLaunchOpen(false); }, "🎁 KP Wrapped 2026")}
        </div>
      </div>

      {hint.show && !egg.open && <GiftHint onOpen={() => { hint.dismiss(); egg.openGift(); }} onDismiss={hint.dismiss} />}
      {egg.open && <WrappedEgg onClose={egg.close} onOpen={() => { egg.close(); setView("wrapped"); setMonthOpen(false); setLaunchOpen(false); window.scrollTo(0, 0); }} />}
      {view === "smoke" ? <SmokeTest /> : view === "week1" ? <Week1 data={WEEK1} /> : view === "week12" ? <Week1 data={WEEK12} /> : view === "may" ? <MayMonthly /> : view === "june" ? <JuneMonthly /> : view === "july" ? <JulyMonthly /> : view === "august" ? <AugustMonthly /> : view === "december" ? <DecemberMonthly /> : view === "november" ? <NovemberMonthly /> : view === "october" ? <OctoberMonthly /> : view === "september" ? <SeptemberMonthly /> : view === "benchmark" ? <Benchmark /> : view === "usability" ? <UsabilityMetrics /> : view === "library" ? <CaseLibrary /> : view === "wrapped" ? <KPWrapped months={WRAPPED_MONTHS} /> : <Monthly />}

      <div style={{ textAlign: "center", padding: 18, fontSize: T.micro, color: INK3, letterSpacing: "0.06em", borderTop: `1px solid ${BDR}` }}>
        IDB Knowledge Platform · Post Go-live Key Metrics · Go-live {GO_LIVE_DATE}
      </div>
    </div>
  );
}

export default function Gated() {
  return (
    <PasswordGate>
      <App />
    </PasswordGate>
  );
}
