"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";

export type Picture = { src: string; alt: string; width: number; height: number; caption: string; link?: { href: string; label: string } };
const isFilm = (p: Picture) => p.src.endsWith(".mp4");
const EVENT = "kassab:open-picture";
export const openPicture = (p: Picture) => window.dispatchEvent(new CustomEvent(EVENT, { detail: p }));

export function Lightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pic, setPic] = useState<Picture | null>(null);
  useEffect(() => {
    const open = (e: Event) => {
      setPic((e as CustomEvent<Picture>).detail);
      dialog.current?.showModal();
      window.dispatchEvent(new Event("kassab:lock"));
    };
    window.addEventListener(EVENT, open);
    return () => window.removeEventListener(EVENT, open);
  }, []);
  return (
    <dialog ref={dialog} className="lightbox" data-lenis-prevent aria-label={pic?.caption}
      onClose={() => { setPic(null); window.dispatchEvent(new Event("kassab:unlock")); }}
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      {pic && (
        <figure>
          {isFilm(pic)
            ? <video key={pic.src} src={pic.src} poster={pic.alt} width={pic.width} height={pic.height} controls autoPlay playsInline />
            : <Image src={pic.src} alt={pic.alt} width={pic.width} height={pic.height} sizes="90vw" />}
          <figcaption>
            <span>{pic.caption}</span>
            {pic.link && <a href={pic.link.href} target="_blank" rel="noreferrer">{pic.link.label} <ArrowUpRight size={15} /></a>}
            <button onClick={() => dialog.current?.close()} autoFocus><X size={18} /> Close</button>
          </figcaption>
        </figure>
      )}
    </dialog>
  );
}
