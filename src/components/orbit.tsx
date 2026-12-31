"use client";

import { useEffect, useRef, useState } from "react";
import { skills } from "@/data/skills";

const all = skills.flatMap((g, k) => g.items.map((item) => ({ item, k })));

/** Skills on a sphere you can spin. The grouped list beside it carries the same content. */
export function Orbit() {
  const box = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const [group, setGroup] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current!;
    const pts = all.map((_, i) => {
      const y = 1 - ((i + 0.5) / all.length) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ry = 0.4, rx = -0.25, vy = still ? 0 : 0.0035, vx = 0, held = false, lx = 0, ly = 0, raf = 0, seen = true;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(el);
    const place = () => {
      const R = Math.min(el.clientWidth * 0.4, el.clientHeight * 0.42);
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      pts.forEach(([x, y, z], i) => {
        const X = x * cy + z * sy, Z0 = z * cy - x * sy, Y = y * cx - Z0 * sx, Z = y * sx + Z0 * cx;
        const t = tags.current[i];
        if (!t) return;
        const d = (Z + 1) / 2;
        t.style.transform = `translate(-50%,-50%) translate3d(${X * R}px,${Y * R}px,0) scale(${0.62 + d * 0.62})`;
        t.style.setProperty("--d", String(0.16 + d * 0.84));
        t.style.zIndex = String(Math.round(d * 100));
      });
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!seen) return;
      if (!held) { ry += vy; rx += vx; vy += ((still ? 0 : 0.0035) - vy) * 0.03; vx += (0 - vx) * 0.05; rx += (-0.25 - rx) * 0.004; }
      place();
    };
    raf = requestAnimationFrame(frame);
    const down = (e: PointerEvent) => { held = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!held) return;
      vy = (e.clientX - lx) * 0.006; vx = -(e.clientY - ly) * 0.006;
      ry += vy; rx = Math.max(-1.2, Math.min(1.2, rx + vx)); lx = e.clientX; ly = e.clientY;
    };
    const up = () => { held = false; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
    };
  }, []);
  return (
    <div className="toolkit">
      <div className="orbit" ref={box} aria-hidden="true" data-build="photo">
        <div className="orbit-core" />
        {all.map((t, i) => (
          <span key={t.item} ref={(n) => { tags.current[i] = n; }} className={group === null ? "" : group === t.k ? "hit" : "dim"}>{t.item}</span>
        ))}
      </div>
      <div className="groups" onPointerLeave={() => setGroup(null)}>
        {skills.map((g, k) => (
          <div key={g.name} className="group" data-build="fade" onPointerEnter={() => setGroup(k)}>
            <h3>{g.name}</h3>
            <p>{g.items.map((i) => <span key={i}>{i}</span>)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
