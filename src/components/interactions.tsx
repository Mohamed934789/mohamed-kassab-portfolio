"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Menu,
  X,
  FileText,
  ShieldCheck,
  Workflow,
  ScanLine,
} from "lucide-react";
import { navigation } from "@/data/navigation";
import { copy, profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";

export function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-15% 0px -60% 0px" },
    );
    navigation.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <header className="header">
        <a className="brand" href="#home" aria-label={`${profile.name} — Home`}>
          <span className="monogram">
            {profile.initials}<span>.</span>
          </span>
          <span className="brand-name">
            {profile.name.split(" ")[0].toUpperCase()}
            <br />
            {profile.name.split(" ").slice(1).join(" ").toUpperCase()}
          </span>
        </a>
        <nav
          className={open ? "nav is-open" : "nav"}
          aria-label="Main navigation"
          id="main-nav"
        >
          {navigation.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <a
          className="cv-link"
          href={profile.resumeEnabled ? profile.resume : undefined}
          aria-disabled={!profile.resumeEnabled}
          download
        >
          {profile.resumeEnabled ? copy.download : copy.resumeMissing}
          <Download size={14} />
        </a>
        <button
          id="menu-toggle"
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? copy.closeMenu : copy.menu}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
    </>
  );
}

export function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduced ? {} : { opacity: [0.6, 1], y: [18, 0] }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Orb() {
  return (
    <div className="orb-scene" aria-hidden="true">
      <div className="orb-coordinate top">LATENT SPACE / 001</div>
      <div className="orb-halo" />
      <div className="orb">
        <div className="orb-core" />
        {Array.from({ length: 15 }, (_, i) => (
          <i
            key={i}
            className="orb-latitude"
            style={{
              top: `${5 + i * 6.4}%`,
              width: `${Math.sqrt(1 - Math.pow((i - 7) / 8, 2)) * 100}%`,
            }}
          />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <i
            key={i}
            className="orb-longitude"
            style={{ transform: `rotateY(${i * 20}deg) rotateZ(-24deg)` }}
          />
        ))}
      </div>
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <span className="orb-spark spark-one" />
      <span className="orb-spark spark-two" />
      <div className="orb-caption">
        <span className="tiny-dot" />
        IDEAS → INTELLIGENCE → IMPACT
      </div>
      <div className="orb-coordinate bottom">
        CONTINUOUSLY EXPLORING <ArrowDown size={12} />
      </div>
    </div>
  );
}

function ProjectVisual({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  if (project.preview && !failed)
    return (
      <div className="project-image">
        <Image
          src={project.preview}
          alt={project.title}
          fill
          sizes="(max-width: 700px) 100vw, 50vw"
          onError={() => setFailed(true)}
        />
      </div>
    );
  return (
    <div className={`project-art art-${project.visual}`} aria-hidden="true">
      <div className="art-grid" />
      {project.visual === "tender" ? (
        <div className="document-stack">
          <div className="paper paper-back" />
          <div className="paper">
            <FileText size={24} />
            <span />
            <span />
            <span />
            <div className="document-seal">
              <ShieldCheck size={31} />
            </div>
          </div>
          <div className="evidence-line" />
        </div>
      ) : project.visual === "rag" ? (
        <div className="rag-network">
          <div className="rag-doc doc-a">
            <FileText />
          </div>
          <div className="rag-doc doc-b">
            <FileText />
          </div>
          <div className="rag-doc doc-c">
            <FileText />
          </div>
          <div className="rag-line" />
          <div className="rag-core">
            <span />
            <span />
            <span />
          </div>
          <div className="answer-signal">
            <i />
            <i />
            <i />
          </div>
        </div>
      ) : project.visual === "agent" ? (
        <div className="agent-network">
          <span className="agent-node node-one" />
          <span className="agent-node node-two" />
          <span className="agent-node node-three" />
          <span className="agent-node node-four" />
          <div className="agent-ring" />
          <div className="agent-center">
            <Workflow size={36} />
          </div>
        </div>
      ) : (
        <div className="detector-visual">
          <div className="scan-lines">
            {Array.from({ length: 13 }, (_, i) => (
              <i key={i} style={{ height: `${20 + ((i * 37) % 80)}%` }} />
            ))}
          </div>
          <div className="scan-frame">
            <ScanLine size={48} />
          </div>
        </div>
      )}
      <span className="art-caption">
        {copy.illustration} / {project.id}
      </span>
    </div>
  );
}

export function ProjectShowcase() {
  const [filter, setFilter] = useState(copy.all);
  const [selected, setSelected] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const categories = [copy.all, ...new Set(projects.map((p) => p.category))];
  useEffect(() => {
    if (selected) {
      dialog.current?.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [selected]);
  const close = () => {
    dialog.current?.close();
    setSelected(null);
    trigger.current?.focus();
  };
  return (
    <>
      <div className="project-filters" aria-label="Filter projects">
        {categories.map((c) => (
          <button
            key={c}
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c}
            {c === copy.all && (
              <span>{projects.length.toString().padStart(2, "0")}</span>
            )}
          </button>
        ))}
      </div>
      <div className="project-grid">
        {projects
          .filter((p) => filter === copy.all || p.category === filter)
          .map((p) => (
            <Reveal key={p.id} className="project-card">
              <button
                className="project-visual-button"
                onClick={(e) => {
                  trigger.current = e.currentTarget;
                  setSelected(p);
                }}
                aria-label={`${copy.details}: ${p.title}`}
              >
                <ProjectVisual project={p} />
                <span className="project-open">
                  <ArrowUpRight size={22} />
                </span>
              </button>
              <div className="project-heading">
                <span className="mono muted">
                  {p.id} / {p.category}
                </span>
                {p.status && (
                  <span className="status-small">
                    <span className="tiny-dot" />
                    {p.status}
                  </span>
                )}
              </div>
              <h3>
                <button
                  onClick={(e) => {
                    trigger.current = e.currentTarget;
                    setSelected(p);
                  }}
                >
                  {p.title}
                  <ArrowUpRight size={23} />
                </button>
              </h3>
              <p>{p.summary}</p>
              <div className="project-bottom">
                <div className="tags">
                  {p.tags.slice(0, 3).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <a
                  href={p.repository}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${p.title} — ${copy.repo}`}
                >
                  <Github size={18} />
                </a>
              </div>
            </Reveal>
          ))}
      </div>
      <dialog
        ref={dialog}
        className="project-dialog"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        aria-labelledby="dialog-title"
      >
        {selected && (
          <div className="dialog-inner">
            <button
              className="dialog-close"
              onClick={close}
              aria-label={copy.close}
              autoFocus
            >
              <X />
            </button>
            <ProjectVisual project={selected} />
            <div className="dialog-content">
              <span className="eyebrow">
                {selected.category}
                {selected.status && ` / ${selected.status}`}
              </span>
              <h2 id="dialog-title">{selected.title}</h2>
              <p>{selected.description}</p>
              <div className="tags">
                {selected.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              {selected.metrics && (
                <>
                  <h3>{copy.reported}</h3>
                  <div className="metrics">
                    {selected.metrics.map((m) => (
                      <div key={m.label}>
                        <strong>{m.value}</strong>
                        <span>{m.label}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div className="dialog-links">
                <a
                  className="button primary"
                  href={selected.repository}
                  target="_blank"
                  rel="noreferrer"
                >
                  {copy.repo}
                  <ArrowUpRight size={16} />
                </a>
                {selected.demo && (
                  <a
                    className="button secondary"
                    href={selected.demo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {copy.demo}
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

export function CopyEmail() {
  const [state, setState] = useState("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(""), 4000);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <div className="copy-wrap">
      <button
        className="copy-email"
        aria-label={copy.copyEmail}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setState(copy.copied);
          } catch {
            setState(copy.copyFailed);
          }
        }}
      >
        {state === copy.copied ? <Check size={18} /> : <Copy size={18} />}
      </button>
      <span className="copy-status" role="status">
        {state}
      </span>
    </div>
  );
}
