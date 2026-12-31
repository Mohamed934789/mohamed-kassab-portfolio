"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { navigation } from "@/data/navigation";
import { profile } from "@/data/profile";
import { Logo } from "./logo";

export function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id === "home" ? "" : e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    ["home", ...navigation.map((n) => n.id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new Event("kassab:lock"));
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", esc);
    return () => { window.dispatchEvent(new Event("kassab:unlock")); removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <header className={`nav ${open ? "open" : ""}`}>
      <a className="nav-logo" href="#home" aria-label={`${profile.name}, back to top`} data-build="fade"><Logo /></a>
      <nav id="menu" aria-label="Main">
        {navigation.map((n) => <a key={n.id} href={`#${n.id}`} data-build="fade" aria-current={active === n.id ? "location" : undefined} onClick={() => setOpen(false)}>{n.label}</a>)}
      </nav>
      <a className="nav-talk" href="#contact" data-build="fade">Let’s talk <ArrowUpRight size={15} /></a>
      <button className="nav-toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </header>
  );
}
