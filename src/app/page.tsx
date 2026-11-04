import Image from "next/image";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Github,
  Linkedin,
  MessageCircle,
  Code2,
  Braces,
  BrainCircuit,
  Database,
  Wrench,
} from "lucide-react";
import { profile, copy } from "@/data/profile";
import { experience } from "@/data/experience";
import { skills } from "@/data/skills";
import { SocialLinks } from '@/components/social-links';
import {
  Navigation,
  Orb,
  Reveal,
  ProjectShowcase,
  CopyEmail,
} from "@/components/interactions";
const icons = [Code2, BrainCircuit, Braces, Database, Wrench];
function Label({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <span>{children}</span>
    </div>
  );
}
export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main">
        <section className="hero shell" id="home">
          <span className="hero-watermark" aria-hidden="true">{profile.initials}</span>
          <div className="hero-topline">
            <span className="availability">
              <span className="tiny-dot" />
              {profile.status}
            </span>
            <span className="mono hero-edition">
              PORTFOLIO / {new Date().getFullYear()}
            </span>
          </div>
          <div className="hero-body">
            <div className="hero-copy">
              <p className="eyebrow">{profile.name}</p>
              <h1>
                <span className="hero-headline-primary">{profile.headline[0]}</span>
                <br />
                <span className="hero-headline-accent">{profile.headline[1]}</span>
              </h1>
              <p className="hero-description">{profile.intro}</p>
              <div className="hero-actions">
                <a className="button primary" href="#projects">
                  {copy.explore}
                  <ArrowUpRight size={18} />
                </a>
                <a className="text-link" href="#contact">
                  {copy.connect}
                  <ArrowUpRight size={17} />
                </a>
              </div>
              <div className="hero-socials">
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <Github size={16} />
                  GitHub
                  <ArrowUpRight size={12} />
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">
                  <Linkedin size={16} />
                  LinkedIn
                  <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
            <Orb />
          </div>
          <div className="hero-bottom">
            <div>
              {profile.disciplines.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <a href="#about">
              {copy.scroll}
              <ArrowDown size={16} />
            </a>
          </div>
        </section>
        <section className="section shell about" id="about">
          <Label number="01">{copy.about}</Label>
          <Reveal className="about-grid">
            <div className="portrait-wrap">
              <Image
                src={profile.portrait}
                alt={profile.portraitAlt}
                width={440}
                height={520}
                sizes="(max-width: 700px) 80vw, 32vw"
                className="portrait"
              />
              <div className="portrait-caption">
                <span>{profile.name}</span>
                <span>{profile.portraitCaption}</span>
              </div>
            </div>
            <div className="about-copy">
              <h2>{profile.aboutTitle}</h2>
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="about-note">
                <span className="tiny-dot" />
                {profile.status}
              </div>
            </div>
          </Reveal>
        </section>
        <section className="section shell" id="projects">
          <Label number="02">{copy.projects}</Label>
          <Reveal className="section-heading">
            <h2>{copy.projectsTitle}</h2>
            <p>{copy.projectsIntro}</p>
          </Reveal>
          <ProjectShowcase />
        </section>
        <section className="section shell" id="skills">
          <Label number="03">{copy.skills}</Label>
          <Reveal className="section-heading">
            <h2>{copy.skillsTitle}</h2>
            <p>{copy.skillsIntro}</p>
          </Reveal>
          <div className="skill-list">
            {skills.map((s, i) => {
              const Icon = icons[i % icons.length];
              return (
                <Reveal key={s.name} className="skill-row">
                  <div className="skill-title">
                    <Icon size={21} />
                    <h3>{s.name}</h3>
                  </div>
                  <div className="skill-items">
                    {s.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                  <span className="skill-number mono">{s.symbol}</span>
                </Reveal>
              );
            })}
          </div>
        </section>
        <section className="section shell journey" id="experience">
          <div>
            <Label number="04">{copy.journey}</Label>
            <Reveal>
              <h2>{copy.journeyTitle}</h2>
              <div className="journey-symbol" aria-hidden="true">
                <span />
                <span />
                <span />
                <ArrowUpRight size={70} />
              </div>
            </Reveal>
          </div>
          <div className="timeline">
            {experience.map((e) => (
              <Reveal key={e.organization} className="timeline-item">
                <div className={`timeline-dot ${e.current ? "current" : ""}`} />
                <p className="mono timeline-date">{e.date}</p>
                <h3>{e.organization}</h3>
                <p className="timeline-role">{e.role}</p>
                <p className="muted">{e.note}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <section className="focus-section">
          <div className="shell focus-grid">
            <div>
              <Label number="05">{copy.focus}</Label>
              <Reveal>
                <h2>{copy.focusTitle}</h2>
                <p>{profile.focusIntro}</p>
              </Reveal>
            </div>
            <div className="focus-list">
              {profile.focus.map((f, i) => (
                <div key={f}>
                  <span className="mono">0{i + 1}</span>
                  <span>{f}</span>
                  <ArrowUpRight size={18} />
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="contact shell" id="contact">
          <Label number="06">{copy.contact}</Label>
          <Reveal>
            <p className="contact-intro">{profile.contactEyebrow}</p>
            <h2>
              {profile.contactTitle}
              <span className="contact-arrow" aria-hidden="true">
                ↗
              </span>
            </h2>
            <div className="contact-bottom">
              <div>
                <div className="email-row">
                  <a href={`mailto:${profile.email}`}>
                    {profile.email}
                    <ArrowUpRight size={23} />
                  </a>
                  <CopyEmail />
                </div>
                <a className="phone" href={`tel:${profile.phoneHref}`}>
                  {profile.phone}
                </a>
              </div>
              <a className="button whatsapp-cta" href={profile.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/>{copy.whatsappCta}<ArrowUpRight size={17}/></a>
            </div>
            <div className="social-heading"><span className="eyebrow">{copy.socialTitle}</span><span className="social-rule"/></div>
            <SocialLinks/>
          </Reveal>
        </section>
      </main>
      <footer className="shell footer">
        <div>
          <span className="monogram">
            {profile.initials}<span>.</span>
          </span>
          <div>
            {profile.name}
            <span>{profile.role}</span>
          </div>
        </div>
        <p>
          © {new Date().getFullYear()} · {copy.footer}
        </p>
        <SocialLinks compact/>
        <a href="#home">
          {copy.backTop}
          <ArrowUp size={16} />
        </a>
      </footer>
      <div className="signature shell" aria-hidden="true"><span>{profile.name}</span><span>{copy.signature}</span></div>
    </>
  );
}
