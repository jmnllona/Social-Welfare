import { ArrowRight, CheckCircle2, HeartHandshake, Leaf, PackageCheck, ShieldCheck, Users } from "lucide-react";
import type { Screen } from "../types/etulong";
import {
  Eye, Share2, Gift, Handshake, Heart, HandHeart,
  Home, ClipboardList, Mail, MapPin, Phone, Send, Star, Target, User,
} from "lucide-react";
import { useState } from "react";
import "./etulong.css";

interface HomePageProps { onNavigate: (screen: Screen) => void; }

/* Ilagay ang mga larawan mo sa client/public/images/ */
const IMG = {
  hero: "/images/SocialWelfare.avif",
  story1: "/images/donation.jpg",
  story2: "/images/bag.webp",
  story3: "/images/tanda.jpg",
  team: "/images/akbay.jpg",
};

export function SiteHeader({ onNavigate }: HomePageProps) {
  const links = [
    ["Home", "#home"], ["How It Works", "#how-it-works"], ["Impact", "#impact"],
    ["Stories", "#stories"], ["Purpose", "#purpose"], ["Contact", "#contact"],
  ];
  return (
    <header className="et-header">
      <a className="et-brand" href="#home">
        <Logo size={52} />
        <span><strong>E-Tulong</strong><em>Together, We Care.</em></span>
      </a>
      <nav aria-label="Main navigation">
        {links.map(([label, href], i) => (
          <a key={label} href={href} className={i === 0 ? "active" : ""}>{label}</a>
        ))}
      </nav>
      <div className="et-header-actions">
        <button className="et-login" onClick={() => onNavigate("login" as Screen)}><User size={16} />Log In</button>
        <button className="et-btn et-btn-clay" onClick={() => onNavigate("register")}>Get Started <ArrowRight size={16} /></button>
      </div>
    </header>
  );
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [sent, setSent] = useState(false);

  return (
    <div className="et-page" id="home">
      {/* HERO */}
      <section className="et-hero">
        <div className="et-hero-copy">
          <p className="et-pill"><Heart size={13} fill="currentColor" />COMMUNITY-POWERED CARE</p>
          <h1>
            A little help can
            <span className="et-hero-accent">change a life.</span>
          </h1>
          <p className="et-lede">
            E-Tulong connects donors, families, and local organizers to build a more caring,
            helpful, and united community.
          </p>
          <div className="et-hero-actions">
            <button className="et-btn et-btn-dark" onClick={() => onNavigate("register")}>
              <Heart size={16} fill="currentColor" />Start helping <ArrowRight size={16} />
            </button>
            <a className="et-link" href="#how-it-works">See how it works</a>
          </div>
        </div>
        <div className="et-hero-photo">
          <img src={IMG.hero} alt="Mga boluntaryo ng E-Tulong na namimigay ng food pack sa isang pamilya" />
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="et-impact" aria-label="Our impact">
        <Stat icon={<Gift />} value="248" label="Donations received" />
        <Stat icon={<Users />} value="96" label="Families supported" />
        <Stat icon={<Home />} value="12" label="Communities reached" />
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="et-section">
        <SectionTitle>How E-Tulong Works</SectionTitle>
        <div className="et-how">
          <HowCard icon={<HandHeart />} title="Give Support" onClick={() => onNavigate("register")}>
            Donate resources, funds, or volunteer your time.
          </HowCard>
          <HowCard icon={<ClipboardList />} title="Request Assistance" onClick={() => onNavigate("register")}>
            Let us know what you need and we'll be here to help.
          </HowCard>
          <HowCard icon={<Handshake />} title="Make an Impact" onClick={() => onNavigate("register")}>
            Together, we can create a kinder and stronger community.
          </HowCard>
        </div>
      </section>

      {/* STORIES */}
      <section id="stories" className="et-section">
        <SectionTitle>Stories of Hope</SectionTitle>
        <div className="et-stories">
          <Story img={IMG.story1} alt="Boluntaryong namimigay ng food pack sa isang lola"
            title="Relief for a Brighter Tomorrow">
            Families received food packs during our community outreach program.
          </Story>
          <Story img={IMG.story2} alt="Mga batang may bagong school bag"
            title="Education for a Better Future">
            Children were given school supplies to support their studies.
          </Story>
          <Story img={IMG.story3} alt="Boluntaryong kausap ang isang matandang lalaki"
            title="Care for Our Elders">
            Our volunteers provided assistance for our senior citizens.
          </Story>
        </div>
      </section>

      {/* PURPOSE */}
      <section id="purpose" className="et-purpose">
        <div className="et-purpose-photo">
          <img src={IMG.team} alt="Mga boluntaryo ng E-Tulong na magkakaakbay" />
        </div>
        <div className="et-purpose-card">
          <div className="et-purpose-text">
            <h2>Our Purpose</h2>
            <p>
              E-Tulong is built with one goal — to bring hope, support, and kindness to every
              Filipino. We believe that together, we can uplift lives, strengthen communities,
              and create a more compassionate society.
            </p>
          </div>
          <HeartHands />
          <ul className="et-pillars">
            <Pillar icon={<Target />} title="Our Mission">To provide accessible assistance and support.</Pillar>
            <Pillar icon={<Eye />} title="Our Vision">A united and empowered Filipino community where everyone helps one another, opportunities are accessible to all, and no one is left behind.</Pillar>
            <Pillar icon={<Star />} title="Our Goal">A kinder, safer, and more resilient society.</Pillar>
          </ul>
        </div>
      </section>

      {/* CONTACT + MAP */}
      <section id="contact" className="et-contact-row">
        <div className="et-panel">
          <div className="et-panel-head">
            <span className="et-panel-icon"><Mail size={22} /></span>
            <div>
              <h3>Contact the Owner</h3>
              <p>Have questions or want to help? Reach out to us!</p>
            </div>
          </div>
          <div className="et-contact-body">
            <form
              className="et-form"
              onSubmit={(e) => { e.preventDefault(); setSent(true); }}
            >
              <div className="et-form-row">
                <input type="text" placeholder="Your Name" aria-label="Your name" required />
                <input type="email" placeholder="Your Email" aria-label="Your email" required />
              </div>
              <textarea placeholder="Your Message..." aria-label="Your message" rows={3} required />
              <button className="et-btn et-btn-clay et-btn-block" type="submit">
                <Send size={16} />{sent ? "Message sent — salamat!" : "Send Message"}
              </button>
            </form>
            <ul className="et-contact-links">
              <li><a href="mailto:hello@etulong.org"><span><Mail size={18} /></span>Email Us</a></li>
              <li><a href="tel:+639000000000"><span><Phone size={18} /></span>Call Us</a></li>
              <li><a href="https://facebook.com" target="_blank" rel="noreferrer"><span><Share2 size={18} /></span>Follow Us</a></li>
            </ul>
          </div>
        </div>

        <div className="et-panel">
          <div className="et-panel-head">
            <span className="et-panel-icon"><MapPin size={22} /></span>
            <div>
              <h3>Our Location</h3>
              <p>Find us on the map:</p>
            </div>
          </div>
          <iframe
            className="et-map"
            title="Bicol University Main Campus map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=Bicol+University+Main+Campus,+Legazpi+City,+Albay&output=embed"
          />
        </div>
      </section>

      {/* FOOTER CTA */}
      <footer className="et-footer">
        <FooterScene />
        <div className="et-footer-inner">
          <p className="et-footer-tagline">Together, let's build a kinder community.</p>
          <div className="et-footer-actions">
            <button className="et-btn et-btn-outline" onClick={() => onNavigate("register")}>
              <Heart size={16} fill="currentColor" />Get Started <ArrowRight size={16} />
            </button>
            <button className="et-btn et-btn-outline" onClick={() => onNavigate("login" as Screen)}>
              <User size={16} />Log In
            </button>
          </div>
          <div className="et-footer-bottom">
            <div className="et-brand et-brand-light">
              <Logo size={52} light />
              <span><strong>E-Tulong</strong><em>Together, We Care.</em></span>
            </div>
            <p className="et-footer-sign"><Heart size={16} fill="currentColor" /><span>— Helping Today.<br />Building a Better Tomorrow.</span></p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ---------- small pieces ---------- */

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="et-section-title"><span>{children}</span></h2>;
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="et-stat">
      <span className="et-stat-icon">{icon}</span>
      <div><strong>{value}</strong><small>{label}</small></div>
    </div>
  );
}

function HowCard({ icon, title, children, onClick }:
  { icon: React.ReactNode; title: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <article className="et-how-card">
      <span className="et-how-icon">{icon}</span>
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
      <button className="et-round-btn" onClick={onClick} aria-label={title}><ArrowRight size={16} /></button>
    </article>
  );
}

function Story({ img, alt, title, children }:
  { img: string; alt: string; title: string; children: React.ReactNode }) {
  return (
    <article className="et-story">
      <img src={img} alt={alt} loading="lazy" />
      <div className="et-story-body">
        <div>
          <h3>{title}</h3>
          <p>{children}</p>
        </div>
        <span className="et-round-btn et-round-btn-outline" aria-hidden="true"><ArrowRight size={16} /></span>
      </div>
    </article>
  );
}

function Pillar({ icon, title, children }:
  { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <li>
      <span>{icon}</span>
      <div><strong>{title}</strong><small>{children}</small></div>
    </li>
  );
}

function Logo({ size = 48, light = false }: { size?: number; light?: boolean }) {
  const green = light ? "#f4ecd2" : "#2f5a2c";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 30C20 20 14 8 24 5c4-1 7 2 8 5 1-3 4-6 8-5 10 3 4 15-8 25z" fill="#c8602a" />
      <path d="M32 24c-5 4-6 9-1 12 5-3 6-8 1-12z" fill={green} />
      <path d="M4 38c6-2 12 0 16 5l8 6c2 2 0 5-3 4l-9-3M60 38c-6-2-12 0-16 5l-8 6c-2 2 0 5 3 4l9-3"
        fill="none" stroke={green} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HeartHands() {
  return (
    <svg className="et-heart-hands" viewBox="0 0 160 130" aria-hidden="true">
      <path d="M52 20c-12 6-18 14-12 22 7-3 11-10 12-22z" fill="#4d7a37" />
      <path d="M92 8C70 24 66 36 92 58c26-22 22-34 0-50z" fill="#c8602a" transform="translate(-6 0)" />
      <path d="M92 8c16-10 34 6 22 22-4 6-10 10-16 14 8-8 12-22-6-36z" fill="#c8602a" />
      <path d="M8 74c14-6 28-2 38 10l14 16c4 5-2 12-9 9L24 98M152 74c-14-6-28-2-38 10l-14 16c-4 5 2 12 9 9l27-11"
        fill="none" stroke="#2f5a2c" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FooterScene() {
  return (
    <svg className="et-footer-scene" viewBox="0 0 1024 120" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="930" cy="40" r="34" fill="#f2b632" opacity=".9" />
      <path d="M0 70c120-40 260-20 400 0s300 30 624-10v60H0z" fill="#527a3a" opacity=".55" />
      <path d="M0 95c160-30 340-10 520 5s340 5 504-20v40H0z" fill="#264d27" />
    </svg>
  );
}