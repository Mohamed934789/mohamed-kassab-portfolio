import { Facebook, Github, Instagram, Linkedin, MessageCircle } from "lucide-react";
import { socials } from "@/data/socials";

function XIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 3h4.5L20 21h-4.5L4 3Zm16 0L4 21" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>;
}
const icons = { whatsapp: MessageCircle, linkedin: Linkedin, github: Github, facebook: Facebook, instagram: Instagram, twitter: XIcon };

export function SocialLinks() {
  return (
    <ul className="socials">
      {socials.map((s) => {
        const Icon = icons[s.id];
        return <li key={s.id} data-build="fade"><a href={s.href} target="_blank" rel="noopener noreferrer"><Icon size={19} />{s.label}</a></li>;
      })}
    </ul>
  );
}
