"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Github, ImageIcon, Play } from "lucide-react";
import { moreProjects, projects } from "@/data/projects";
import { Demo } from "./demos";
import { openPicture } from "./lightbox";

export function Work() {
  const stack = useRef<HTMLDivElement>(null);
  // Each card settles back slightly as the next one slides over it.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce), (max-width: 1000px)").matches) return;
    const cards = [...stack.current!.querySelectorAll<HTMLElement>(".card")];
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const box = stack.current!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const h = c.offsetHeight;
        const k = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - c.getBoundingClientRect().top) / h));
        const inner = c.firstElementChild as HTMLElement;
        inner.style.transform = `scale(${1 - k * 0.07})`;
        inner.style.setProperty("--shade", String(k * 0.75));
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section className="work wrap" id="work">
      <header className="head">
        <h2 data-build="wipe">Systems that <em>think.</em></h2>
        <p data-build="fade">Four projects, each with a small working model of the idea. Click around, they respond.</p>
      </header>
      <div className="stack" ref={stack}>
        {projects.map((p) => (
          <article className="card" key={p.id} aria-labelledby={`p-${p.id}`}>
            <div className="card-in">
              <div className="card-copy">
                <div className="card-top" data-build="fade"><b>{p.id}</b><span>{p.category}</span></div>
                <h3 id={`p-${p.id}`} data-build="wipe">{p.title}</h3>
                {p.context && <p className="card-context" data-build="fade">{p.context}</p>}
                <p className="card-lead" data-build="fade">{p.summary}</p>
                <ul className="card-points" data-build="fade">{p.points.map((t) => <li key={t}>{t}</li>)}</ul>
                {p.metrics && <dl className="card-metrics" data-build="fade">{p.metrics.map((m) => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>}
                <p className="tags" data-build="fade">{p.tags.map((t) => <span key={t}>{t}</span>)}</p>
                <div className="card-links" data-build="fade">
                  {p.live && <a className="btn btn-hot" href={p.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight size={16} /></a>}
                  {p.film && <button className="btn btn-line" onClick={() => openPicture({ ...p.film! })}><Play size={15} fill="currentColor" /> Watch the film</button>}
                  <a className={`btn ${p.live ? "btn-line" : "btn-hot"}`} href={p.repository} target="_blank" rel="noreferrer"><Github size={16} /> {p.live ? "Code" : "Repository"}</a>
                  {p.shot && <button className="btn btn-line" onClick={() => openPicture({ ...p.shot! })}><ImageIcon size={16} /> Real screenshot</button>}
                </div>
              </div>
              <div className="card-demo" data-build="photo">
                <Demo id={p.demo} />
                <p className="card-note">Interactive illustration with sample data</p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="more">
        <h3 data-build="wipe">Also built</h3>
        <ul>
          {moreProjects.map((m) => (
            <li key={m.title} data-build="fade">
              <a href={m.href} target="_blank" rel="noreferrer">
                <strong>{m.title}</strong><span>{m.line}</span><em>{m.action} <ArrowUpRight size={18} /></em>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
