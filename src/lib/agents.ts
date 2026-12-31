/**
 * The agent stage: a swarm of cursors that draws each [data-build] element as
 * a selection box, then hands it over to CSS by adding the `built` class.
 * Everything is painted on one fixed canvas; elements are measured live so the
 * boxes stay glued to the page while it scrolls.
 */
type Phase = "queued" | "flying" | "drawing" | "holding" | "fading";
type Job = { el: HTMLElement; phase: Phase; t: number; delay: number; agent: Agent | null; age: number };
type Agent = {
  x: number; y: number; vx: number; vy: number;
  tx: number; ty: number; wait: number; job: Job | null;
  name: string | null; seed: number; alpha: number;
};
export type StageStats = { agents: number; built: number; total: number; busy: boolean };

const NAMES = ["planner", "retriever", "coder", "critic", "designer"];
const BLUE = "#6f9bee";
const CYAN = "#8fb8f5";
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export class AgentStage {
  private ctx: CanvasRenderingContext2D;
  private agents: Agent[] = [];
  private jobs: Job[] = [];
  private known = new Set<HTMLElement>();
  private guides: { v: boolean; at: number; t: number }[] = [];
  private raf = 0;
  private last = 0;
  private w = 0;
  private h = 0;
  private io: IntersectionObserver;
  private mode: "gather" | "work" = "gather";
  private compact: boolean;
  private watchdog: ReturnType<typeof setInterval>;
  onStats: (s: StageStats) => void = () => {};

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
    this.compact = this.w < 760;
    const count = this.compact ? 8 : 20;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = Math.max(this.w, this.h) * 0.6;
      this.agents.push({
        x: this.w / 2 + Math.cos(a) * r, y: this.h / 2 + Math.sin(a) * r,
        vx: 0, vy: 0, tx: 0, ty: 0, wait: 0, job: null,
        name: i < (this.compact ? 2 : NAMES.length) ? NAMES[i] : null, seed: Math.random() * 100, alpha: 1,
      });
    }
    this.io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          .forEach((e, i) => this.enqueue(e.target as HTMLElement, i * 0.055));
      },
      { threshold: 0.05 },
    );
    window.addEventListener("resize", this.resize);
    // A throttled tab pauses requestAnimationFrame; content must never wait on it.
    this.watchdog = setInterval(() => {
      const now = performance.now();
      this.jobs.filter((j) => now - j.age > 3800).forEach((j) => this.release(j, true));
    }, 1200);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  /** End the intro and start building whatever is on screen. */
  start() {
    this.mode = "work";
    document.querySelectorAll<HTMLElement>("[data-build]").forEach((el) => {
      this.known.add(el);
      if (!el.classList.contains("built")) this.io.observe(el);
    });
    this.report();
  }

  skip() {
    this.mode = "work";
    this.jobs.forEach((j) => { if (j.agent) j.agent.job = null; });
    this.jobs = [];
    document.querySelectorAll<HTMLElement>("[data-build]").forEach((el) => {
      this.known.add(el);
      el.classList.add("built");
      this.io.unobserve(el);
    });
    this.report();
  }

  /** Tear down what is on screen and let the agents draw it again. */
  rebuild() {
    let i = 0;
    this.known.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > this.h || !r.width) return;
      el.classList.remove("built");
      this.enqueue(el, 0.25 + i++ * 0.05);
    });
    this.report();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    clearInterval(this.watchdog);
    this.io.disconnect();
    window.removeEventListener("resize", this.resize);
  }

  private resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = this.w * dpr;
    this.canvas.height = this.h * dpr;
  };
  private enqueue(el: HTMLElement, delay: number) {
    this.io.unobserve(el);
    if (el.classList.contains("built") || this.jobs.some((j) => j.el === el)) return;
    this.jobs.push({ el, phase: "queued", t: 0, delay, agent: null, age: performance.now() });
  }

  private release(job: Job, drop = false) {
    job.el.classList.add("built");
    if (job.agent) { job.agent.job = null; job.agent.wait = 0.12; job.agent = null; }
    if (drop) this.jobs = this.jobs.filter((j) => j !== job);
    this.report();
  }

  private report() {
    let built = 0;
    this.known.forEach((el) => { if (el.classList.contains("built")) built++; });
    this.onStats({ agents: this.agents.length, built, total: this.known.size, busy: this.jobs.length > 0 });
  }

  private frame = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const { ctx, w, h } = this;
    // Set every frame: a GPU reset silently restores the context without its scale.
    const dpr = this.canvas.width / w;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    this.updateJobs(dt);
    this.drawGuides(dt);
    this.updateAgents(dt, now / 1000);
    this.raf = requestAnimationFrame(this.frame);
  };

  private updateJobs(dt: number) {
    const { h } = this;
    const finished: Job[] = [];
    for (const job of this.jobs) {
      if (job.phase === "queued") {
        job.delay -= dt;
        if (job.el.classList.contains("built")) { finished.push(job); continue; }
        if (job.delay > 0) continue;
      }
      const r = job.el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > h * 1.4 || r.width < 2) {
        if (job.phase !== "fading") this.release(job);
        finished.push(job);
        continue;
      }
      const pad = 5;
      const x = r.left - pad, y = r.top - pad, bw = r.width + pad * 2, bh = r.height + pad * 2;
      job.t += dt;
      if (job.phase === "queued") {
        const free = this.nearest(x, y);
        if (!free) continue;
        free.job = job; job.agent = free; job.phase = "flying"; job.t = 0;
      } else if (job.phase === "flying") {
        const a = job.agent!;
        a.tx = x; a.ty = y;
        if (Math.hypot(a.x - x, a.y - y) < 26 || job.t > 0.55) { job.phase = "drawing"; job.t = 0; }
      } else if (job.phase === "drawing") {
        const k = ease(job.t / 0.34);
        const a = job.agent!;
        a.x = x + bw * k; a.y = y + bh * k; a.vx = a.vy = 0;
        this.box(x, y, bw * k, bh * k, 1, bw, bh);
        if (job.t > 0.34) {
          job.phase = "holding"; job.t = 0;
          if (Math.random() < 0.3) this.guides.push(Math.random() < 0.6 ? { v: false, at: y, t: 0 } : { v: true, at: x, t: 0 });
        }
      } else if (job.phase === "holding") {
        this.box(x, y, bw, bh, 1, bw, bh);
        if (job.t > 0.16) { job.phase = "fading"; job.t = 0; this.release(job); }
      } else {
        const k = 1 - job.t / 0.5;
        if (k <= 0) finished.push(job); else this.box(x, y, bw, bh, k, bw, bh, true);
      }
    }
    if (finished.length) {
      this.jobs = this.jobs.filter((j) => !finished.includes(j));
      this.report();
    }
  }

  private nearest(x: number, y: number) {
    let best: Agent | null = null, d = Infinity;
    for (const a of this.agents) {
      if (a.job) continue;
      const n = Math.hypot(a.x - x, a.y - y);
      if (n < d) { d = n; best = a; }
    }
    return best;
  }

  private box(x: number, y: number, w: number, h: number, alpha: number, fw: number, fh: number, hollow = false) {
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = hollow ? `rgba(120,165,220,${0.2 * alpha})` : "rgba(120,165,220,.2)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, w, h);
    ctx.fillStyle = "#fff";
    for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
      ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
      ctx.strokeRect(px - 2.5, py - 2.5, 5, 5);
    }
    if (w > 34) {
      const label = `${Math.round(fw - 10)} × ${Math.round(fh - 10)}`;
      ctx.font = "600 10px system-ui, sans-serif";
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = CYAN;
      ctx.fillRect(x + w / 2 - tw / 2, y + h + 5, tw, 15);
      ctx.fillStyle = "#04161a";
      ctx.textAlign = "center";
      ctx.fillText(label, x + w / 2, y + h + 16);
      ctx.textAlign = "left";
    }
    ctx.globalAlpha = 1;
  }

  private drawGuides(dt: number) {
    const { ctx, w, h } = this;
    this.guides = this.guides.filter((g) => (g.t += dt) < 0.55);
    for (const g of this.guides) {
      ctx.globalAlpha = Math.sin((g.t / 0.55) * Math.PI) * 0.6;
      ctx.fillStyle = "#8fb8f5";
      const at = Math.round(g.at);
      if (g.v) ctx.fillRect(at, 0, 1, h); else ctx.fillRect(0, at, w, 1);
    }
    ctx.globalAlpha = 1;
  }

  private updateAgents(dt: number, time: number) {
    const { w, h } = this;
    this.agents.forEach((a, i) => {
      if (this.mode === "gather") {
        const ang = time * 1.6 + (i / this.agents.length) * Math.PI * 2;
        const rad = 78 + Math.sin(time * 3 + a.seed) * 16;
        a.tx = w / 2 + Math.cos(ang) * rad;
        a.ty = h / 2 + Math.sin(ang) * rad;
      } else if (!a.job) {
        // Off duty: slip out through the nearest side, so nothing is left hovering over the page.
        a.wait -= dt;
        if (a.wait <= 0) {
          a.tx = a.x < w / 2 ? -60 : w + 60;
          a.ty = Math.min(h - 40, Math.max(40, a.y));
          a.wait = 9;
        }
      }
      if (a.job?.phase !== "drawing" && a.job?.phase !== "holding") {
        const quick = a.job || this.mode === "gather";
        const stiff = quick ? 150 : 5;
        const damp = quick ? 20 : 3.6;
        let fx = (a.tx - a.x) * stiff, fy = (a.ty - a.y) * stiff;
        if (!quick) {
          const cap = 1500, m = Math.hypot(fx, fy);
          if (m > cap) { fx = (fx / m) * cap; fy = (fy / m) * cap; }
        }
        a.vx += (fx - a.vx * damp) * dt;
        a.vy += (fy - a.vy * damp) * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;
      }
      const busy = !!a.job || this.mode === "gather";
      a.alpha += ((busy ? 1 : 0) - a.alpha) * Math.min(1, dt * (busy ? 14 : 4.5));
      if (a.alpha > 0.02) this.cursor(a);
    });
  }

  private cursor(a: Agent) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.globalAlpha = a.alpha;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 13.5); ctx.lineTo(3.6, 10.4); ctx.lineTo(9.6, 10); ctx.closePath();
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "rgba(10,10,14,.85)";
    ctx.lineWidth = 1.2;
    ctx.fill();
    ctx.stroke();
    if (a.name && a.job) {
      ctx.font = "600 10px system-ui, sans-serif";
      const tw = ctx.measureText(a.name).width + 10;
      ctx.fillStyle = CYAN;
      ctx.beginPath();
      ctx.roundRect(9, 13, tw, 15, 3);
      ctx.fill();
      ctx.fillStyle = "#04121a";
      ctx.fillText(a.name, 14, 24);
    }
    ctx.restore();
  }
}
