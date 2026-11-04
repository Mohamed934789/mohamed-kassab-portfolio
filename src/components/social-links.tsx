import { ArrowUpRight, Facebook, Github, Instagram, Linkedin, MessageCircle } from 'lucide-react';
import { socials } from '@/data/socials';

function XIcon({size = 20}: {size?: number}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 3h4.5L20 21h-4.5L4 3Zm16 0L4 21" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>;
}
const icons = {whatsapp: MessageCircle, linkedin: Linkedin, github: Github, facebook: Facebook, instagram: Instagram, twitter: XIcon};
export function SocialLinks({compact = false}: {compact?: boolean}) {
  return <div className={compact ? 'footer-socials' : 'social-grid'}>{socials.map((social, index) => {
    const Icon = icons[social.id];
    return <a key={social.id} className={compact ? 'social-icon-link' : 'social-card'} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`${social.label} — Mohamed Kassab`}>
      <Icon size={compact ? 17 : 21}/>
      {!compact && <><span className="social-card-copy"><strong>{social.label}</strong><span>{social.detail}</span></span><span className="social-card-number">0{index+1}</span><ArrowUpRight className="social-card-arrow" size={18}/></>}
    </a>;
  })}</div>;
}
