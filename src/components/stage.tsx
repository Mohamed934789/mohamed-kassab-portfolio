"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { FastForward, RotateCcw } from "lucide-react";
import { Logo } from "./logo";
import { AgentStage, type StageStats } from "@/lib/agents";

/** Intro, smooth scrolling, the agent canvas and its dock. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const stage = useRef<AgentStage | null>(null);
  const [ready, setReady] = useState(false);
  const [off, setOff] = useState(false);
  const [stats, setStats] = useState<StageStats>({ agents: 0, built: 0, total: 1, busy: true });

  useEffect(() => {
    (window as unknown as { __stage?: boolean }).__stage = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.remove("js");
      const t = setTimeout(() => { setReady(true); setOff(true); }, 0);
      return () => clearTimeout(t);
    }
    const s = new AgentStage(canvas.current!);
    stage.current = s;
    s.onStats = setStats;

    // Presenter mode sets every scroll position itself.
    const filming = new URLSearchParams(location.search).has("reel");
    const lenis = new Lenis({ anchors: true, lerp: filming ? 1 : 0.11 });
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    const lock = () => lenis.stop(), unlock = () => lenis.start();
    window.addEventListener("kassab:lock", lock);
    window.addEventListener("kassab:unlock", unlock);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !glow.current) return;
      glow.current.style.opacity = "1";
      glow.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      const hit = (e.target as Element).closest?.("a,button,input,.blueprint-frame,.orbit");
      glow.current.classList.toggle("big", !!hit);
    };
    window.addEventListener("pointermove", move, { passive: true });

    let begun = false;
    const begin = () => {
      if (begun) return;
      begun = true;
      setReady(true);
      s.start();
    };
    const t = setTimeout(begin, 1250);
    window.addEventListener("wheel", begin, { once: true, passive: true });
    window.addEventListener("keydown", begin, { once: true });
    window.addEventListener("touchstart", begin, { once: true, passive: true });
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      lenis.destroy();
      s.destroy();
      window.removeEventListener("kassab:lock", lock);
      window.removeEventListener("kassab:unlock", unlock);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("wheel", begin);
      window.removeEventListener("keydown", begin);
      window.removeEventListener("touchstart", begin);
    };
  }, []);

  return (
    <>
      <div className={`intro ${ready ? "gone" : ""}`} aria-hidden="true">
        <Logo />
      </div>
      <canvas className="agents" ref={canvas} aria-hidden="true" />
      <div className="glow" ref={glow} aria-hidden="true"><i /></div>
      {!off && (
        <aside className={`dock ${ready ? "in" : ""} ${stats.busy ? "" : "rest"}`} aria-label="Build agents">
          <span className="dock-text">{stats.agents} agents building</span>
          <span className="dock-bar" aria-hidden="true"><i style={{ transform: `scaleX(${stats.built / Math.max(1, stats.total)})` }} /></span>
          <span className="dock-text dock-count">{stats.built}/{stats.total}</span>
          <button className="dock-main" onClick={() => stage.current?.rebuild()}><RotateCcw size={13} /> <span>Rebuild view</span></button>
          {stats.busy && <button onClick={() => stage.current?.skip()} aria-label="Skip the build animation" title="Skip the build animation"><FastForward size={14} /></button>}
        </aside>
      )}
    </>
  );
}
