// Top 3 insights per month: signal → so what → recommended action.
// The goal is to move from reporting numbers to informing a decision.
// Figures come from the month objects in App.jsx (segment Sin DEV) and the admin console.
import { SURF, BDR, INK, INK2, INK3, BLUE_D, BLUE_L, PURPLE, T, R, SHADOW } from "./theme.js";

export const INSIGHTS = {
  "2026-04": {
    takeaway: "Launch brought volume; the next step is turning visits into a first question.",
    items: [
      { title: "A strong launch, mostly first visits", signal: "584 users, 411 of them new (70%).", soWhat: "Awareness worked. Whether people stay is still unproven.", action: "Track May returning users as the main health metric, not total reach." },
      { title: "Most visitors don't ask anything", signal: "37% of users sent a prompt; 2.5 prompts per prompter.", soWhat: "Visitors explore but do not commit to the Assistant.", action: "Put example questions on the home page, tied to real operations." },
      { title: "Similar projects is the entry point", signal: "Top pill: Similar projects (78 views).", soWhat: "Users come to find precedent before anything else.", action: "Make similar projects the first result after searching an operation." },
    ],
  },
  "2026-05": {
    takeaway: "Fewer users, deeper use: the core audience is forming.",
    items: [
      { title: "Reach fell, depth rose", signal: "344 users (−41%); prompts per prompter up from 2.5 to 3.7.", soWhat: "Launch curiosity faded; the remaining users are getting real value.", action: "Shift the goal from reach to activating new teams through divisional champions." },
      { title: "Half the audience is returning", signal: "169 returning users, 49% of the month.", soWhat: "There is a stable base to learn from.", action: "Interview 5 returning users to document the jobs the KP does for them." },
      { title: "Satisfaction is solid", signal: "CSAT 82.4%.", soWhat: "Quality is not the barrier to adoption.", action: "Invest in discoverability before adding new features." },
    ],
  },
  "2026-06": {
    takeaway: "Usage is concentrating in fewer, heavier users.",
    items: [
      { title: "Steady depth per person", signal: "542 prompts; 3.6 per prompter, as in May (3.7).", soWhat: "Those who adopt the Assistant keep a steady habit.", action: "Capture the questions heavy users ask and turn them into templates." },
      { title: "Onboarding is losing people", signal: "Tour completion fell to 44% (52% in May).", soWhat: "New users leave before reaching value.", action: "Shorten the tour to one step that leads straight to a first question." },
      { title: "Lessons Writing Assistant has no traction", signal: "14 people opened it, none created a lesson.", soWhat: "Inside the KP, the assistant is not part of anyone's workflow.", action: "Place it where lessons are actually written: the reporting cycle." },
    ],
  },
  "2026-07": {
    takeaway: "Summer drop in reach, but retention holds.",
    items: [
      { title: "Two of three users are returning", signal: "237 users; 151 returning (64%).", soWhat: "The core base is loyal; new-user inflow is the bottleneck.", action: "Plan an acquisition push for September, after the summer break." },
      { title: "Lessons Learned leads the pills", signal: "Top pill: Lessons Learned (46).", soWhat: "Interest in institutional learning is real.", action: "Connect lessons to the operation users are searching for." },
      { title: "Few take content out", signal: "9 downloads (6 Word, 3 Excel).", soWhat: "Output is read in the KP but rarely reused elsewhere.", action: "Test one-click export of answers into the documents teams already produce." },
    ],
  },
  "2026-08": {
    takeaway: "Stable month: a good baseline before the September cycle.",
    items: [
      { title: "Steady base", signal: "271 users; 54% returning.", soWhat: "Usage holds without promotion.", action: "Use August as the baseline to measure any campaign against." },
      { title: "Onboarding recovered", signal: "Tour completion 51% (44% in July).", soWhat: "Recent onboarding changes are working.", action: "Keep the current tour; focus effort on the step after it." },
      { title: "Lighter conversations", signal: "256 prompts; 2.3 per prompter (4.3 in July).", soWhat: "People came back to browse more than to ask.", action: "Make the first question easier; the rest follows." },
    ],
  },
  "2026-09": {
    takeaway: "The best activation month so far, while onboarding weakens.",
    items: [
      { title: "Highest share of users asking", signal: "46% of users sent a prompt; 3.7 prompts per prompter.", soWhat: "When users reach the Assistant, it delivers.", action: "Remove friction between landing and the first question." },
      { title: "Tour completion dropped", signal: "40% (51% in August).", soWhat: "Fewer new users finish onboarding.", action: "Replace the tour with a contextual first prompt suggestion." },
      { title: "Few new users", signal: "110 new users; 59% returning.", soWhat: "Growth depends on discovery, not on the product.", action: "Reach new users where they already work: divisional channels and reporting tools." },
    ],
  },
  "2026-10": {
    takeaway: "The platform retains its users; the challenge is reaching more of them.",
    items: [
      { title: "High retention, low acquisition", signal: "79 new users; 62% of the month were returning.", soWhat: "Visibility is the gap, not the product.", action: "Identify the moments in the workflow where the KP adds the most value and show up there." },
      { title: "Low conversion to a first question", signal: "25% of users sent a prompt (46% in September). Many start by pasting an operation code.", soWhat: "Users arrive with an operation, not a question.", action: "Suggest frequent questions when an operation code is entered." },
      { title: "Faster, and coverage held", signal: "Latency 22s (25s). 89% of questions answered (88% in September); missing sources fell to 12 (27).", soWhat: "Speed improved without losing coverage.", action: "Keep reading the four console guardrails together every month." },
    ],
  },
  "2026-12": {
    partial: true,
    takeaway: "Mid-December: a seasonal dip in reach, while people who come back use the content more.",
    items: [
      { title: "Use is down about a third", signal: "Dec 1-14 vs Nov 1-14: 91 users vs 138 (−34%), 339 sessions vs 495, 21 prompters vs 35.", soWhat: "The drop is even across every metric, which points to the end-of-year slowdown rather than a product issue.", action: "Do not react to the dip; judge December at the close and compare January with a normal month." },
      { title: "New people arrive but don't ask", signal: "27 of 91 users are new (30%); only 5 new prompters this month.", soWhat: "The first question is still the bottleneck for newcomers.", action: "Test suggested questions on operations for first-time users in January." },
      { title: "Highlights hold while search halves", signal: "23 Open Search highlights in 14 days (43 in all of November); chips 30 vs 59 and pill views 40 vs 72 in the same days.", soWhat: "Those who come back are working with the content more than searching.", action: "Prioritize source and copy features in answers over new search entry points." },
    ],
  },
  "2026-11": {
    takeaway: "Reach passes October, carried by returning users; new users still trail.",
    items: [
      { title: "Returning users dominate", signal: "213 users in November, above October's 209; 145 returning (68%). 68 new, against 79 in all of October.", soWhat: "The base is loyal; acquisition still lags.", action: "The trend held at the close: prioritize an acquisition experiment for Q1." },
      { title: "Asking stays low", signal: "27% of users sent a prompt (57 of 213; 25% in October).", soWhat: "Not a one-off, but November had an access incident during which Open Search returned no results; part of the drop is that, not the product.", action: "Prototype suggested questions on operation search and test it with 5 users." },
      { title: "Lessons Learned is the top pill", signal: "26 sessions opened Lessons Learned, double Data and Institutional Docs (13 each).", soWhat: "Demand for institutional learning keeps showing.", action: "Explore surfacing Client Portal lessons when users search an operation." },
    ],
  },
};

export default function TopInsights({ month }) {
  const d = INSIGHTS[month];
  if (!d) return null;
  return (
    <section aria-label="Top 3 insights" style={{ background: SURF, border: `1px solid ${BDR}`, borderTop: `4px solid ${PURPLE}`, borderRadius: R.lg, boxShadow: SHADOW, padding: "16px 20px" }}>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: PURPLE, fontWeight: 600 }}>
        Top 3 insights · from measuring to recommending{d.partial ? " · partial month" : ""}
      </div>
      <div style={{ fontSize: T.md, fontWeight: 600, color: INK, margin: "4px 0 14px", lineHeight: 1.35 }}>{d.takeaway}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
        {d.items.map((it, i) => (
          <div key={i} style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 8, border: `1px solid ${BDR}`, borderRadius: R.md, padding: "12px 14px" }}>
            <div style={{ fontSize: T.sm, fontWeight: 600, color: INK }}>{i + 1}. {it.title}</div>
            <Row label="Signal" text={it.signal} />
            <Row label="So what" text={it.soWhat} />
            <div style={{ marginTop: "auto", background: BLUE_L, borderRadius: R.sm, padding: "8px 10px" }}>
              <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: BLUE_D, fontWeight: 600 }}>Recommended action</div>
              <div style={{ fontSize: T.sm, color: INK, lineHeight: 1.45, marginTop: 2 }}>{it.action}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Row({ label, text }) {
  return (
    <div>
      <div style={{ fontSize: T.micro, textTransform: "uppercase", letterSpacing: "0.04em", color: INK3, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: T.sm, color: INK2, lineHeight: 1.45 }}>{text}</div>
    </div>
  );
}
