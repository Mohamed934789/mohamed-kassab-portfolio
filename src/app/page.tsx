import Image from "next/image";
import { ArrowUp, GraduationCap, MessageCircle } from "lucide-react";
import { Blueprint } from "@/components/blueprint";
import { CopyEmail } from "@/components/copy-email";
import { Hero } from "@/components/hero";
import { Lightbox } from "@/components/lightbox";
import { Nav } from "@/components/nav";
import { Orbit } from "@/components/orbit";
import { Reel } from "@/components/reel";
import { SocialLinks } from "@/components/social-links";
import { Stage } from "@/components/stage";
import { Work } from "@/components/work";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";

export default function Home() {
  const { education } = profile;
  return (
    <>
      <a className="skip-link" href="#work">Skip to projects</a>
      <Stage />
      <Reel />
      <Nav />
      <main>
        <Hero />
        <Work />
        <Blueprint />

        <section className="about wrap" id="about">
          <div className="about-top">
            <h2 data-build="wipe">More than models.<br /><em>Working software.</em></h2>
            <div>
              <p data-build="fade">{profile.aboutLead}</p>
              <p data-build="fade">{profile.aboutBody}</p>
            </div>
          </div>
          <Orbit />
          <div className="about-cards">
            <div className="edu" data-build="fade">
              <GraduationCap size={30} />
              <h3>{education.school}</h3>
              <p>{education.degree}</p>
              <dl><div><dt>GPA</dt><dd>{education.gpa}</dd></div><div><dt>Years</dt><dd>{education.dates}</dd></div></dl>
            </div>
            <figure className="quote" data-build="photo">
              <blockquote>{profile.quote}</blockquote>
              <figcaption>{profile.name}</figcaption>
            </figure>
          </div>
        </section>

        <section className="journey wrap" id="journey">
          <header className="head">
            <h2 data-build="wipe">Always <em>building.</em></h2>
          </header>
          <ol>
            {experience.map((e) => (
              <li key={e.organization} data-build="fade" className={e.current ? "now" : ""}>
                <time>{e.date}</time>
                <div><h3>{e.organization}</h3><p className="role">{e.role}</p></div>
                <p>{e.note}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="contact" id="contact">
          <div className="wrap">
            <div className="contact-main">
            <div className="contact-photo" data-build="photo"><Image src="/media/portrait.webp" alt="" width={814} height={1056} unoptimized /><Image src="/media/portrait-red.webp" alt="" width={814} height={1056} unoptimized /></div>
            <h2><span data-build="wipe">Let’s build<br />something</span> <em data-build="wipe">that thinks.</em></h2>
            <div className="contact-row">
              <a className="contact-mail" href={`mailto:${profile.email}`} data-build="wipe">{profile.email}</a>
              <div className="contact-actions" data-build="fade">
                <CopyEmail />
                <a className="btn btn-dark" href={profile.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> WhatsApp</a>
              </div>
            </div>
            <SocialLinks />
            </div>
            <footer>
              <p>© {new Date().getFullYear()} {profile.name}. {profile.status}.</p>
              <a href={`tel:${profile.phoneHref}`}>{profile.phone}</a>
              <a href="#home">Back to top <ArrowUp size={15} /></a>
            </footer>
          </div>
        </section>
      </main>
      <Lightbox />
    </>
  );
}
