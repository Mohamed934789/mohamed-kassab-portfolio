"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { profile } from "@/data/profile";

export function CopyEmail() {
  const [state, setState] = useState("");
  useEffect(() => {
    if (!state) return;
    const t = setTimeout(() => setState(""), 3500);
    return () => clearTimeout(t);
  }, [state]);
  return (
    <button className="btn btn-line" onClick={async () => {
      try { await navigator.clipboard.writeText(profile.email); setState("Copied"); }
      catch { setState("Couldn’t copy, use the link"); }
    }}>
      {state === "Copied" ? <Check size={16} /> : <Copy size={16} />}<span role="status">{state || "Copy email"}</span>
    </button>
  );
}
