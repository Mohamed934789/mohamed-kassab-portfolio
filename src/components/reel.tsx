"use client";

import { useEffect, useRef } from "react";

/**
 * Presenter mode, opened with /?reel (or /?reel=fast for the short cut). The page scrolls and clicks through itself
 * at a steady pace so it can be filmed; everything it does is a normal visit.
 */
type Shot = { at: number; go?: string; offset?: number; hero?: number; over?: number; point?: string; dx?: number; click?: boolean; drag?: [number, number] };

export const REEL_SECONDS = 53;
/** Times are in seconds. `hero` is a position inside the eye sequence, `go` a selector to scroll to. */
const desktop: Shot[] = [
  { at: 4.2, hero: 0.24, over: 3.4 },
  { at: 7.6, hero: 0.47, over: 2.6 },
  { at: 10.4, hero: 0.66, over: 2.3 },
  { at: 12.9, hero: 0.85, over: 2.3 },
  { at: 15.4, go: "#work", over: 1.7 },
  { at: 18.4, go: "card:0", over: 0.9 },
  { at: 19.0, point: ".pipe button:nth-child(1)" },
  { at: 19.8, point: ".pipe button:nth-child(2)", click: true },
  { at: 22.0, point: ".pipe button:nth-child(3)", click: true },
  { at: 24.0, point: ".pipe button:nth-child(4)", click: true },
  { at: 26.2, go: "card:1", over: 1.2 },
  { at: 31.0, go: "card:2", over: 1.2 },
  { at: 35.0, go: "card:3", over: 1.2 },
  { at: 39.0, go: ".blueprint", offset: 40, over: 1.4 },
  { at: 42.4, go: "#about", offset: 40, over: 1.3 },
  { at: 44.8, go: "#journey", offset: 70, over: 1.2 },
  { at: 48.4, go: "#contact", offset: 90, over: 1.3 },
];
/** /?reel=fast: the same tour in about 40 seconds, for a short vertical reel. */
const fast: Shot[] = [
  { at: 3.2, hero: 0.27, over: 2.0 },
  { at: 5.0, hero: 0.45, over: 2.3 },
  { at: 7.4, hero: 0.66, over: 1.6 },
  { at: 10.3, hero: 0.85, over: 1.4 },
  { at: 12.2, go: "#work", over: 1.2 },
  { at: 13.8, go: "card:0", over: 0.7 },
  { at: 14.5, point: ".pipe button:nth-child(2)", click: true },
  { at: 16.3, point: ".pipe button:nth-child(3)", click: true },
  { at: 17.9, point: ".pipe button:nth-child(4)", click: true },
  { at: 20.0, go: "card:1", over: 0.9 },
  { at: 23.6, go: "card:2", over: 0.9 },
  { at: 29.2, go: "card:3", over: 0.9 },
  { at: 33.4, go: ".blueprint", offset: 40, over: 1.0 },
  { at: 35.5, go: "#about", offset: 40, over: 0.9 },
  { at: 37.3, go: "#contact", offset: 90, over: 1.2 },
];
const phone: Shot[] = desktop.map((s) => {
  if (s.go?.startsWith("card:")) return { ...s, go: `demo:${s.go.slice(5)}`, offset: -92 };
  if (s.go === ".blueprint") return { ...s, offset: 10 };
  if (s.go === "#about") return { ...s, go: ".orbit", offset: -120 };
  if (s.go === "#journey" || s.go === "#contact") return { ...s, offset: 40 };
  return s;
});

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function targetY(s: Shot): number {
  const hero = document.getElementById("home")!;
  if (s.hero !== undefined) return (hero.offsetHeight - innerHeight) * s.hero;
  const [kind, index] = s.go!.split(":");
  if (kind === "card") {
    const cards = [...document.querySelectorAll<HTMLElement>(".card")];
    const top = document.querySelector(".stack")!.getBoundingClientRect().top + scrollY;
    return top - 84 + cards.slice(0, +index).reduce((n, c) => n + c.offsetHeight, 0);
  }
  const el = kind === "demo" ? document.querySelectorAll(".card-demo")[+index] : document.querySelector(s.go!)!;
  return el.getBoundingClientRect().top + scrollY + (s.offset ?? 0);
}

export function Reel() {
  const arrow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mode = new URLSearchParams(location.search).get("reel");
    if (mode === null) return;
    const root = document.documentElement;
    root.classList.add("reel");
    const shots = innerWidth < 760 ? phone : mode === "fast" ? fast : desktop;
    const done = new Set<Shot>();
    let raf = 0, start = 0, move: { from: number; to: number; t0: number; d: number } | null = null;
    let px = innerWidth * 0.62, py = innerHeight * 0.7, tx = px, ty = py, aim: Element | null = null;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      start ||= now;
      const t = (now - start) / 1000;
      for (const s of shots) {
        if (t < s.at || done.has(s)) continue;
        done.add(s);
        if (s.over) {
          move = { from: scrollY, to: targetY(s), t0: t, d: s.over };
          aim = null;
          // Whatever this jump passes over is finished already, so the agents save themselves for what stays in frame.
          const line = move.to - scrollY + 40;
          document.querySelectorAll<HTMLElement>("[data-build]:not(.built)").forEach((el) => { if (el.getBoundingClientRect().bottom < line) el.classList.add("built"); });
        }
        if (s.point) {
          aim = document.querySelector(s.point);
          if (s.click) setTimeout(() => { arrow.current?.classList.add("tap"); (document.querySelector(s.point!) as HTMLElement | null)?.click(); setTimeout(() => arrow.current?.classList.remove("tap"), 180); }, 420);
        }
      }
      if (move) {
        const k = Math.min(1, (t - move.t0) / move.d);
        scrollTo(0, move.from + (move.to - move.from) * ease(k));
        if (k >= 1) move = null;
      }
      if (aim) { const r = aim.getBoundingClientRect(); tx = r.left + r.width / 2 + 6; ty = r.top + r.height * 0.42; }
      else { tx = innerWidth * (0.66 + Math.sin(t * 0.7) * 0.05); ty = innerHeight * (0.72 + Math.cos(t * 0.9) * 0.05); }
      px += (tx - px) * 0.12; py += (ty - py) * 0.12;
      if (arrow.current) {
        arrow.current.style.transform = `translate3d(${px}px,${py}px,0)`;
        arrow.current.style.opacity = aim ? "1" : "0";
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); root.classList.remove("reel"); };
  }, []);
  return (
    <div className="reel-arrow" ref={arrow} aria-hidden="true">
      <svg width="30" height="38" viewBox="0 0 15 19"><path d="M1 1v14.5l3.9-3.6 2.4 5.6 2.5-1.1-2.4-5.4H13Z" fill="#fff" stroke="#111" strokeWidth="1.1" strokeLinejoin="round" /></svg>
    </div>
  );
}
