"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import plans from "@/data/blueprints.json";

type Box = [number, number, number, number];
/** Each view is a real 1440 × 960 screen; blueprints.json holds the boxes measured from its DOM. */
const views = [
  { id: "analysis", label: "Analysis", alt: "Munaqasa AI booklet analysis: each condition with its page, status, evidence and next action" },
  { id: "opportunities", label: "Opportunities", alt: "Munaqasa AI opportunities: open tenders ranked by fit with the company’s activity" },
  { id: "agents", label: "Agents", alt: "Munaqasa AI agents page: search, analysis, writing and review agents with their tasks" },
] as const;

export function Blueprint() {
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<(typeof views)[number]["id"]>("analysis");
  const [at, setAt] = useState(50);
  const touched = useRef(false);
  const now = useRef(6);
  // Sweeps open on its own as the section scrolls by, until someone takes the handle.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (touched.current) return;
      const r = frame.current!.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const k = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (innerHeight * 0.75)));
      const goal = 6 + k * 78;
      if (Math.abs(goal - now.current) > 0.1) { now.current += (goal - now.current) * 0.07; setAt(now.current); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const drag = (x: number) => {
    const r = frame.current!.getBoundingClientRect();
    touched.current = true;
    setAt(Math.min(98, Math.max(2, ((x - r.left) / r.width) * 100)));
  };
  const plan = plans[view] as unknown as { boxes: Box[]; bars: Box[] };
  return (
    <section className="blueprint wrap" aria-labelledby="blueprint-title">
      <div className="blueprint-copy">
        <h2 id="blueprint-title" data-build="wipe">From blueprint.<br /><em>To product.</em></h2>
        <p data-build="fade">These are real Munaqasa AI screens. Drag the handle to peel each one back to the structure underneath.</p>
        <div className="blueprint-tabs" role="group" aria-label="Choose a screen" data-build="fade">
          {views.map((v) => (
            <button key={v.id} aria-pressed={v.id === view} onClick={() => { setView(v.id); touched.current = false; now.current = 4; }}>{v.label}</button>
          ))}
        </div>
      </div>
      <div className="blueprint-frame" ref={frame} data-build="photo"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons) drag(e.clientX); }}>
        {views.map((v) => (
          <Image key={v.id} src={`/projects/munaqasa-${v.id}.webp`} width={1440} height={960} sizes="(max-width: 1000px) 94vw, 62vw" alt={v.id === view ? v.alt : ""} hidden={v.id !== view} loading="eager" draggable={false} />
        ))}
        <svg viewBox="0 0 1440 960" aria-hidden="true" style={{ clipPath: `inset(0 0 0 ${at}%)` }}>
          <rect width="1440" height="960" fill="#0a1020" />
          <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0v40" fill="none" stroke="#6f9bee" strokeOpacity=".09" /></pattern></defs>
          <rect width="1440" height="960" fill="url(#grid)" />
          {plan.boxes.map((b) => <rect key={b.join()} x={b[0]} y={b[1]} width={b[2]} height={b[3]} rx="6" fill="#6f9bee" fillOpacity=".035" stroke="#6f9bee" strokeOpacity=".8" strokeWidth="1.4" />)}
          {plan.bars.map((b) => <rect key={b.join()} x={b[0]} y={b[1] + b[3] * 0.24} width={b[2]} height={b[3] * 0.52} rx="2" fill="#b7cdf6" fillOpacity=".42" />)}
        </svg>
        <div className="blueprint-handle" style={{ left: `${at}%` }}>
          <input type="range" min={2} max={98} value={Math.round(at)} aria-label="Reveal the finished interface"
            onChange={(e) => { touched.current = true; setAt(Number(e.target.value)); }} />
          <span><MoveHorizontal size={20} /></span>
        </div>
      </div>
    </section>
  );
}
