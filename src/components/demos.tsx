"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, CircleHelp, FileText, Globe, Layers, PenLine, Radar, Search, ShieldCheck, Sigma, TriangleAlert } from "lucide-react";
import { useActive, useSteps, useTyped } from "@/lib/use-active";
import type { DemoId } from "@/data/projects";

/* ---------- 01 Munaqasa: one tender passes through four agents ---------- */
const agents = [
  { name: "Search", icon: Radar, says: "Watching official sources" },
  { name: "Analyse", icon: Layers, says: "Reading the booklet, page by page" },
  { name: "Write", icon: PenLine, says: "Drafting from confirmed facts" },
  { name: "Review", icon: ShieldCheck, says: "Checking every number and reference" },
];
const sources = [
  { n: "SCZone", x: 58, y: 36 }, { n: "World Bank", x: 26, y: 56 }, { n: "Ministry of Electricity", x: 74, y: 66 }, { n: "North Cairo Electricity", x: 34, y: 20 },
];
const conditions = [
  { id: "C1", ar: "مستخرج حديث من السجل التجاري", en: "Recent commercial register extract", page: 14, ok: true },
  { id: "C2", ar: "البطاقة الضريبية مجددة", en: "Renewed tax card", page: 14, ok: true },
  { id: "C3", ar: "خبرة في نظافة المباني العامة", en: "Track record in public buildings", page: 6, ok: true },
  { id: "C4", ar: "القوائم المالية لآخر ثلاث سنوات", en: "Three years of financial statements", page: 14, ok: false },
];
const checks = ["Every number appears in a cited document", "All mandatory conditions are covered", "Unproven items are marked, not claimed"];
function TendersDemo() {
  const [ref, active] = useActive<HTMLDivElement>();
  const [picked, setPicked] = useState<number | null>(null);
  const [auto, setAuto] = useState(0);
  const at = picked ?? auto;
  useEffect(() => {
    if (!active || picked !== null) return;
    const t = setTimeout(() => setAuto((a) => (a + 1) % agents.length), 3200);
    return () => clearTimeout(t);
  }, [active, auto, picked]);
  return (
    <div className="demo tenders" ref={ref}>
      <div className="pipe" role="group" aria-label="Munaqasa’s four agents" style={{ "--at": at } as CSSProperties}>
        {agents.map((g, i) => (
          <button key={g.name} aria-pressed={i === at} className={i < at ? "past" : ""} onClick={() => setPicked(i)}>
            <span><g.icon size={21} /></span>{g.name}
          </button>
        ))}
      </div>
      <p className="pipe-says">{agents[at].says}</p>
      <div className={`pane ${active ? "run" : ""}`} key={at}>
        {at === 0 && (
          <div className="radar-wrap">
            <div className="radar" aria-hidden="true">
              <i />{sources.map((s, i) => <span key={s.n} style={{ left: `${s.x}%`, top: `${s.y}%`, "--i": i } as CSSProperties}>{s.n}</span>)}
            </div>
            <div className="hit-card">
              <strong>90</strong>
              <p lang="ar" dir="rtl">ممارسة عامة لأعمال النظافة بميناء غرب بورسعيد</p>
              <small>Port cleaning services, West Port Said. Fits the company’s registered activity.</small>
            </div>
          </div>
        )}
        {at === 1 && (
          <ul className="conds">{conditions.map((c, i) => (
            <li key={c.id} style={{ "--i": i } as CSSProperties}>
              <b>{c.id}</b><div><span lang="ar" dir="rtl">{c.ar}</span><small>{c.en}, p. {c.page}</small></div>
              <em className={c.ok ? "ok" : "open"}>{c.ok ? <Check size={14} /> : <CircleHelp size={14} />}{c.ok ? "Met" : "Not proven"}</em>
            </li>))}</ul>
        )}
        {at === 2 && (
          <div className="offer">
            <h4>Technical offer</h4>
            <p style={{ "--i": 0 } as CSSProperties}>The company holds a commercial register valid until 31 January 2028. <span>Register</span><span>C1</span></p>
            <p style={{ "--i": 1 } as CSSProperties}>It completed an office cleaning contract worth EGP 3,200,000. <span>Contract</span><span>C3</span></p>
            <p style={{ "--i": 2 } as CSSProperties}><mark>To confirm: financial statements for the last three years.</mark> <span>C4</span></p>
          </div>
        )}
        {at === 3 && (
          <div className="review">
            <ul>{checks.map((c, i) => <li key={c} style={{ "--i": i } as CSSProperties}><Check size={18} />{c}</li>)}</ul>
            <p>Ready for a person to approve</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 02 RAG: a query lands in embedding space and pulls its neighbours ---------- */
const rag = [
  { q: "How long is the warranty?", x: 0.27, y: 0.34, a: "The warranty lasts 24 months from the delivery date.", src: ["p. 3", "p. 8"] },
  { q: "Who approves the final report?", x: 0.7, y: 0.3, a: "The project supervisor approves it before submission.", src: ["p. 12", "p. 14"] },
  { q: "What is the CEO’s phone number?", x: 0.52, y: 0.88, a: "I don’t know. The document doesn’t contain that.", src: [] },
];
function RagDemo() {
  const [ref, active] = useActive<HTMLDivElement>();
  const [pick, setPick] = useState(0);
  const step = useSteps([700, 1000, 900, 4600], active, pick);
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef({ pick, step });
  const answer = useTyped(rag[pick].a, step >= 3, 20);
  useEffect(() => { live.current = { pick, step }; }, [pick, step]);
  useEffect(() => {
    if (!active) return;
    const cv = canvas.current!, ctx = cv.getContext("2d")!;
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const hubs = [[0.27, 0.34], [0.7, 0.3], [0.78, 0.7], [0.2, 0.74]];
    const pts = Array.from({ length: 110 }, (_, i) => {
      const h = hubs[i % 4], a = rnd() * 6.283, r = Math.pow(rnd(), 0.8) * 0.17;
      return { x: h[0] + Math.cos(a) * r, y: h[1] + Math.sin(a) * r * 1.2, k: i % 4, p: rnd() * 6 };
    });
    let q = { x: 0.5, y: -0.1 }, raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio);
      if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const { pick: pk, step: st } = live.current, goal = rag[pk];
      const to = st >= 1 ? goal : { x: 0.5, y: -0.1 };
      q = { x: q.x + (to.x - q.x) * 0.09, y: q.y + (to.y - q.y) * 0.09 };
      const near = goal.src.length && st >= 2
        ? [...pts].sort((a, b) => Math.hypot(a.x - goal.x, a.y - goal.y) - Math.hypot(b.x - goal.x, b.y - goal.y)).slice(0, 4) : [];
      const X = (v: number) => v * w, Y = (v: number, p = 0) => v * h + Math.sin(now / 900 + p) * 2.5;
      if (st >= 1) {
        const r = 34 + ((now / 18) % 40);
        ctx.strokeStyle = `rgba(229,72,77,${1 - (r - 34) / 40})`;
        ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), r, 0, 7); ctx.stroke();
      }
      ctx.lineWidth = 1.5; ctx.strokeStyle = "#e5484d";
      near.forEach((n) => { ctx.beginPath(); ctx.moveTo(X(q.x), Y(q.y)); ctx.lineTo(X(n.x), Y(n.y, n.p)); ctx.stroke(); });
      pts.forEach((p) => {
        const hot = near.includes(p);
        ctx.fillStyle = hot ? "#ff7d80" : ["#5b8fd6", "#8e9bb0", "#48627f", "#6d7787"][p.k];
        const z = hot ? 9 : 5.5;
        ctx.fillRect(X(p.x) - z / 2, Y(p.y, p.p) - z / 2, z, z);
      });
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 6, 0, 7); ctx.fill();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return (
    <div className="demo rag" ref={ref}>
      <div className="rag-ask" role="group" aria-label="Ask the document">
        {rag.map((r, i) => <button key={r.q} aria-pressed={i === pick} onClick={() => setPick(i)}>{r.q}</button>)}
      </div>
      <div className="rag-space">
        <canvas ref={canvas} aria-hidden="true" />
        <span className="rag-state">{["Embedding the question", "Searching 110 chunks", rag[pick].src.length ? "4 nearest chunks" : "No chunk is close enough", rag[pick].src.length ? "4 nearest chunks" : "No chunk is close enough"][step]}</span>
      </div>
      <div className="rag-answer" aria-live="polite">
        <p>{answer || <span className="wait"><i /><i /><i /></span>}</p>
        <div className={step >= 3 && answer.length === rag[pick].a.length ? "on" : ""}>
          {rag[pick].src.length ? rag[pick].src.map((s) => <span key={s}><FileText size={12} />{s}</span>) : <span>No source, no answer</span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- 03 Signal: visible tool calls, then the answer ---------- */
const FINAL = "18% of 4,250 is 765. And yes, FastAPI can stream Server-Sent Events, which is how you’re reading this.";
function AgentDemo() {
  const [ref, active] = useActive<HTMLDivElement>();
  const [run, setRun] = useState(0);
  const step = useSteps([700, 1100, 1500, 700, 99999], active, run);
  const text = useTyped(FINAL, step >= 4, 22);
  const tool = (n: number) => (step > n ? "done" : step === n ? "busy" : "");
  return (
    <div className="demo agent" ref={ref}>
      <p className="bubble">What’s 18% of 4,250? And can FastAPI stream Server-Sent Events?</p>
      <div className={`trace ${step >= 1 ? "on" : ""}`}>
        <p className="think">Two separate questions. I can run both tools at once.</p>
        <div className="tools">
          <div className={`tool ${step >= 2 ? (step > 2 ? "done" : "busy") : ""}`}>
            <span><Sigma size={15} />multiply</span><code>4250, 0.18</code><b>{step > 2 ? "765" : ""}</b>
          </div>
          <div className={`tool ${step >= 2 ? tool(2) : ""}`}>
            <span><Search size={15} />web_search</span><code>FastAPI server-sent events</code><b>{step > 2 ? <><Globe size={13} /> found</> : ""}</b>
          </div>
        </div>
      </div>
      <p className={`final ${step >= 4 ? "on" : ""}`}>{text}{text.length < FINAL.length && <i className="caret" />}</p>
      <button className="replay" onClick={() => setRun((r) => r + 1)}>Run it again</button>
    </div>
  );
}

/* ---------- 04 Fake Job Detector: four models vote, a fifth decides ---------- */
const jobs = {
  fake: {
    tab: "Suspicious post", title: "Data entry, work from home", score: 94, models: [88, 91, 84, 96],
    body: [["Earn ", 0], ["$5,000 weekly", 1], [" with ", 0], ["no experience needed", 1], [". Apply today and ", 0], ["send your bank details", 1], [" to start.", 0]],
    flags: ["No company profile", "Very short description"],
  },
  real: {
    tab: "Genuine post", title: "Junior backend developer", score: 4, models: [7, 5, 9, 3],
    body: [["Join our payments team in Cairo. You’ll maintain Python services, write tests and review code. Two interviews, then a paid trial task.", 0]],
    flags: ["Company profile present", "Full requirements"],
  },
} as const;
const modelNames = ["Logistic Reg.", "Linear SVC", "Random Forest", "XGBoost"];
function DetectorDemo() {
  const [ref, active] = useActive<HTMLDivElement>();
  const [kind, setKind] = useState<keyof typeof jobs>("fake");
  const step = useSteps([500, 1100, 1000, 99999], active, kind);
  const job = jobs[kind];
  const bad = job.score > 50;
  const shown = step >= 3 ? job.score : 0;
  return (
    <div className={`demo detector ${bad ? "bad" : "good"} s${step}`} ref={ref}>
      <div className="post">
        <div className="tabs" role="group" aria-label="Choose a posting">
          {(Object.keys(jobs) as (keyof typeof jobs)[]).map((k) => <button key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>{jobs[k].tab}</button>)}
        </div>
        <h4>{job.title}</h4>
        <p>{job.body.map(([t, f], i) => (f ? <mark key={i}>{t}</mark> : <span key={i}>{t}</span>))}</p>
        <ul>{job.flags.map((f) => <li key={f}>{bad ? <TriangleAlert size={13} /> : <Check size={13} />}{f}</li>)}</ul>
        <span className="post-scan" aria-hidden="true" />
      </div>
      <div className="vote">
        {modelNames.map((m, i) => (
          <div key={m}><span>{m}</span><i><b style={{ transform: `scaleX(${step >= 2 ? job.models[i] / 100 : 0})`, transitionDelay: `${i * 90}ms` }} /></i></div>
        ))}
        <div className="gauge">
          <svg viewBox="0 0 200 112" aria-hidden="true">
            <path d="M16 100a84 84 0 0 1 168 0" pathLength="100" className="g-bg" />
            <path d="M16 100a84 84 0 0 1 168 0" pathLength="100" className="g-on" style={{ strokeDashoffset: 100 - shown }} />
          </svg>
          <strong>{shown}%</strong>
          <span>{step >= 3 ? (bad ? "Likely fraudulent" : "Looks legitimate") : "Meta-learner deciding"}</span>
        </div>
      </div>
    </div>
  );
}

export function Demo({ id }: { id: DemoId }) {
  if (id === "tenders") return <TendersDemo />;
  if (id === "rag") return <RagDemo />;
  if (id === "agent") return <AgentDemo />;
  return <DetectorDemo />;
}
