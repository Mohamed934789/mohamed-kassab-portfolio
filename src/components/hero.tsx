"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Download, Play } from "lucide-react";
import { phases, profile } from "@/data/profile";
import { projects, moreProjects } from "@/data/projects";
import type { NeuralScene } from "@/lib/neural-scene";

/** Iris centre and radius inside the 814 × 1056 portrait. */
const EYE = { x: 413 / 814, y: 260 / 1056, r: 9.2 / 814 };
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const person = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<(HTMLDivElement | null)[]>([]);
  const meter = useRef<HTMLDivElement>(null);
  const red = useRef<HTMLImageElement>(null);
  const blue = useRef<HTMLImageElement>(null);
  const eye = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = section.current!, body = person.current!, cv = canvas.current!;
    let neural: NeuralScene | null = null;
    let loading = false, gone = false, diving = false, raf = 0, shown = 0, px = 0, py = 0, sx = 0;
    let base = { x: 0, y: 0, w: 0 }, vw = 0, vh = 0;

    const load = () => {
      if (loading) return;
      loading = true;
      import("@/lib/neural-scene").then((m) => {
        if (gone) return;
        try {
          neural = m.createNeuralScene(cv, innerWidth < 760);
          neural.resize(vw, vh);
        } catch {
          cv.dataset.fallback = "true"; // No WebGL: the CSS gradient takes over.
        }
      });
    };
    const measure = () => {
      vw = innerWidth; vh = document.documentElement.clientHeight;
      base = { x: body.offsetLeft + body.offsetWidth * EYE.x, y: body.offsetTop + body.offsetHeight * EYE.y, w: body.offsetWidth };
      neural?.resize(vw, vh);
    };
    const move = (e: PointerEvent) => { px = (e.clientX / vw) * 2 - 1; py = (e.clientY / vh) * 2 - 1; };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const box = el.getBoundingClientRect();
      const inside = box.bottom > vh * 0.6 && shown > 0.05;
      if (inside !== diving) { diving = inside; document.documentElement.toggleAttribute("data-diving", inside); }
      if (box.bottom < -50) return;
      const target = clamp(-box.top / (box.height - vh));
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0004) shown = target;
      const p = shown;
      if (p > 0.005) load();
      sx += (px - sx) * 0.06;

      const out = span(0.015, 0.13, p);
      const drift = 1 - span(0, 0.1, p);
      left.current!.style.transform = `translate3d(${-out * vw * 0.5}px,0,0)`;
      right.current!.style.transform = `translate3d(${out * vw * 0.4}px,0,0)`;
      foot.current!.style.transform = `translate3d(0,${out * 160}px,0)`;
      [left, right, foot].forEach((r) => { r.current!.style.opacity = String(1 - out); r.current!.style.visibility = out >= 1 ? "hidden" : ""; });
      word.current!.style.transform = `translate3d(${-sx * 14 * drift}px,0,0) scale(${1 + span(0.02, 0.26, p) * 1.1})`;
      word.current!.style.opacity = String(1 - span(0.1, 0.22, p));

      // The push-in never slows down on the way through: it ends with the pupil wider than the screen.
      const reach = Math.hypot(vw, vh) / 2 + 30;
      const full = (reach / (base.w * EYE.r * 0.5)) * 1.2;
      const zoom = Math.pow(full, Math.pow(clamp((p - 0.02) / 0.33), 1.55));
      const go = span(0.02, 0.24, p);
      const tx = (vw / 2 - base.x) * go + sx * 9 * drift;
      const ty = (vh / 2 - base.y) * go;
      body.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${zoom})`;
      if (p < 0.12) {
        red.current!.style.setProperty("--l", String(0.72 + sx * 0.28));
        blue.current!.style.setProperty("--l", String(0.72 - sx * 0.28));
      }

      eye.current!.style.opacity = String(clamp((zoom - 2.2) / 3));
      const radius = base.w * EYE.r * zoom;
      const pupil = 0.36 + 0.14 * span(0.16, 0.3, p);
      // 0 while the pupil is a detail, 1 once we are out the other side.
      const hole = (radius * pupil) / reach;
      const pass = clamp(span(0.14, 1.05, hole) * 0.6 + span(0.33, 0.39, p) * 0.4);
      const covered = radius * 0.7 > reach;
      body.style.visibility = covered ? "hidden" : "";
      cv.style.opacity = neural ? "1" : String(span(0.2, 0.3, p));
      cv.style.visibility = p > 0.1 ? "visible" : "hidden";

      const q = clamp((p - 0.2) / 0.8);
      if (neural && p > 0.1) neural.render(q, px, py, { x: base.x + tx, y: base.y + ty, radius, pupil, show: span(3, 11, zoom), near: span(9, 48, zoom), pass });

      const marks = [[0.36, 0.41, 0.5, 0.54], [0.57, 0.62, 0.7, 0.74], [0.78, 0.82, 0.89, 0.93]];
      words.current.forEach((node, i) => {
        if (!node) return;
        const [a, b, c, d] = marks[i];
        const inn = span(a, b, p), gone2 = span(c, d, p);
        node.style.opacity = String(inn * (1 - gone2));
        node.style.visibility = inn > 0 && gone2 < 1 ? "visible" : "hidden";
        node.style.setProperty("--in", String(1 - inn));
        node.style.setProperty("--out", String(gone2));
      });
      meter.current!.style.opacity = String(span(0.32, 0.38, p) * (1 - span(0.9, 0.95, p)));
      meter.current!.style.setProperty("--p", String(clamp((p - 0.34) / 0.57)));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(body);
    addEventListener("resize", measure);
    addEventListener("pointermove", move, { passive: true });
    // Warm the 3D bundle up once the intro is out of the way.
    const warm = setTimeout(load, 4500);
    raf = requestAnimationFrame(frame);
    return () => {
      gone = true;
      document.documentElement.removeAttribute("data-diving");
      cancelAnimationFrame(raf);
      clearTimeout(warm);
      ro.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("pointermove", move);
      neural?.dispose();
    };
  }, []);

  return (
    <section className="hero" id="home" ref={section}>
      <div className="hero-stage">
        <div className="hero-word" ref={word} aria-hidden="true">
          <span data-build="fade">{profile.lastName}</span>
        </div>

        <div className="hero-shade" aria-hidden="true" />

        <div className="hero-person" ref={person}>
          <div className="hero-person-in" data-build="photo">
            <Image src="/media/portrait.webp" alt={profile.portraitAlt} width={814} height={1056} priority unoptimized className="photo-base" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/portrait-red.webp" alt="" ref={red} className="photo-light" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/portrait-blue.webp" alt="" ref={blue} className="photo-light" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/portrait-eye.webp" alt="" ref={eye} className="photo-eye" />
          </div>
        </div>

        <div className="hero-left" ref={left}>
          <h1>
            <span className="hero-hi" data-build="wipe">Hi, I’m</span>
            <span className="hero-name" data-build="wipe">{profile.firstName}<i>.</i><span className="sr-only"> {profile.lastName}</span></span>
          </h1>
          <p className="hero-role" data-build="wipe">{profile.role}<br />{profile.focusLine}</p>
          <p className="hero-intro" data-build="fade">{profile.intro}</p>
          <div className="hero-cta">
            <a className="btn btn-hot" href="#work" data-build="pop">See my work <ArrowDown size={17} /></a>
            <a className="btn btn-line" href={profile.resume} download={profile.resumeFile} data-build="pop">CV <Download size={15} /></a>
          </div>
        </div>

        <div className="hero-right" ref={right}>
          <p className="hero-status" data-build="wipe"><i className="dot" />{profile.availability}</p>
          <dl className="hero-stats">
            <div data-build="fade"><dt>systems in this portfolio</dt><dd>{projects.length + moreProjects.length}</dd></div>
            <div data-build="fade"><dt>job postings analysed for fraud</dt><dd>17.8K</dd></div>
            <div data-build="fade"><dt>GPA out of 4.00, BSc in AI</dt><dd>3.55</dd></div>
          </dl>
        </div>

        <div className="hero-foot" ref={foot}>
          <span data-build="wipe"><i className="ring"><Play size={11} fill="currentColor" /></i>Scroll to see how I think</span>
          <a href={profile.github} target="_blank" rel="noreferrer" data-build="wipe">GitHub <ArrowUpRight size={14} /></a>
        </div>

        <canvas className="dive" ref={canvas} aria-hidden="true" />

        <div className="phases">
          {phases.map((ph, i) => (
            <div className="phase" key={ph.word} ref={(n) => { words.current[i] = n; }}>
              <h2>{ph.word}</h2>
              <p>{ph.line}</p>
            </div>
          ))}
        </div>
        <div className="phase-meter" ref={meter} aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
