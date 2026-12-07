import { HeartHandshake, Menu, X } from "lucide-react";
import { useState } from "react";
import { navigation } from "../data/demoData";
import type { Screen } from "../types/etulong";

interface SiteHeaderProps { onNavigate: (screen: Screen) => void; }

export default function SiteHeader({ onNavigate }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = (screen: Screen) => { setMenuOpen(false); onNavigate(screen); };
  return <header className="site-header">
    <button className="brand brand-button" onClick={() => navigate("home")}><span className="brand-mark"><HeartHandshake size={21}/></span>E‑Tulong</button>
    <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
    <nav className={menuOpen ? "open" : ""}>{navigation.map((item) => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
      <button className="text-button" onClick={() => navigate("login")}>Log in</button><button className="button small" onClick={() => navigate("register")}>Get started</button>
    </nav>
  </header>;
}
