"use client";
import { useEffect, useRef, useState } from "react";

/** True while the element is on screen, so demos only run when someone can see them. */
export function useActive<T extends HTMLElement>(amount = 0.35) {
  const ref = useRef<T>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: amount });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [amount]);
  return [ref, active] as const;
}

/** Steps 0..count-1 on a timer while `running`; `key` restarts it. */
export function useSteps(durations: number[], running: boolean, key: unknown, loop = false) {
  const [state, setState] = useState({ key, step: 0 });
  const step = state.key === key ? state.step : 0;
  const signature = durations.join();
  useEffect(() => {
    if (!running) return;
    const list = signature.split(",").map(Number);
    if (step >= list.length - 1 && !loop) return;
    const t = setTimeout(() => setState({ key, step: (step + 1) % list.length }), list[step]);
    return () => clearTimeout(t);
  }, [step, running, key, signature, loop]);
  return step;
}

export function useTyped(text: string, on: boolean, speed = 18) {
  const [state, setState] = useState({ text, n: 0 });
  const n = state.text === text ? state.n : 0;
  useEffect(() => {
    if (!on || n >= text.length) return;
    const t = setTimeout(() => setState({ text, n: Math.min(text.length, n + 1) }), speed);
    return () => clearTimeout(t);
  }, [on, n, text, speed]);
  return on ? text.slice(0, n) : "";
}
