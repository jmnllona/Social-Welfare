import { HeartHandshake, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navigation } from "../data/demoData";
import type { Screen } from "../types/etulong";

interface SiteHeaderProps { onNavigate: (screen: Screen) => void; }

export default function SiteHeader({ onNavigate }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = (screen: Screen) => { setMenuOpen(false); onNavigate(screen); };

  /* Kapag nag-scroll, lalabas ang background ng header nang may animation */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
    <button className="brand brand-button" onClick={() => navigate("home")}><span className="brand-mark"><HeartHandshake size={21}/></span>E‑Tulong</button>
    <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
    <nav className={menuOpen ? "open" : ""}>{navigation.map((item) => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
      <button className="button small" onClick={() => navigate("login")}>Get started</button>
    </nav>
  </header>;
}
