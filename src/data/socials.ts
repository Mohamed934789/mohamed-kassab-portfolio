import { profile } from './profile';

export const socials = [
  { id: 'whatsapp', label: 'WhatsApp', detail: profile.phone, href: profile.whatsapp },
  { id: 'linkedin', label: 'LinkedIn', detail: 'Professional connections', href: profile.linkedin },
  { id: 'github', label: 'GitHub', detail: 'Code & experiments', href: profile.github },
  { id: 'facebook', label: 'Facebook', detail: 'Mohamed Kassab', href: profile.facebook },
  { id: 'instagram', label: 'Instagram', detail: '@mohamedkassabb', href: profile.instagram },
  { id: 'twitter', label: 'X / Twitter', detail: '@Mohamed1Kassab', href: profile.twitter },
] as const;
