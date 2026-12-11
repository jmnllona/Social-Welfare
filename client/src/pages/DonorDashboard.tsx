import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  Home,
  LogOut,
  Mail,
  Megaphone,
  Newspaper,
  Receipt,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import type { Donation } from "../types/etulong";
import "./DonorDashboard.css";

interface DonorDashboardProps {
  name: string;
  email?: string; // optional: ipasa galing sa user na naka-login para lumabas sa profile
  donations: Donation[];
  allDonations?: Donation[]; // optional: donations ng LAHAT ng donor (galing backend) para sa Total Donations page
  onDonate: () => void;
  onSignOut: () => void;
  onRefresh?: () => void; // optional: tatawagin para i-reload ang donations (para lumabas agad ang update ng admin)
  token?: string; // token ng naka-login, para sa /api/helped/total
}

interface Notice {
  id: string;
  kind: "received" | "rejected" | "update";
  title: string;
  text: string;
  date: string;
  target: string;
}

/* ---------- Sample content (palitan later ng data galing sa backend) ---------- */

const IMPACT = [
  { title: "Children Supported", img: "/images/akbay.jpg" },
  { title: "Senior Citizens Assisted", img: "/images/tanda.jpg" },
  { title: "Disaster Relief", img: "/images/tulong.jpg" },
  { title: "Community Development", img: "/images/SocialWelfare.avif" },
];

const PEOPLE = [
  { title: "Children in Need", img: "/images/akbay.jpg" },
  { title: "Aeta Communities", img: "/images/social.webp" },
  { title: "Senior Citizens", img: "/images/tanda.jpg" },
  { title: "Disaster Victims", img: "/images/bag.webp" },
  { title: "Low-Income Families", img: "/images/donation.jpg" },
  { title: "Persons with Disabilities", img: "/images/SocialWelfare.avif" },
];

const BUDGET = [
  { label: "Food Assistance", pct: 40, color: "#2f7d5b" },
  { label: "Medical Assistance", pct: 25, color: "#f59e3b" },
  { label: "Education", pct: 20, color: "#8fd1ae" },
  { label: "Disaster Relief", pct: 15, color: "#a78bfa" },
];

const FUND = { received: 200000, expenses: 50000 };

const UPDATES = [
  {
    title: "E-Tulong conducts relief operations in Eastern Samar",
    date: "Dec 5, 2026",
    img: "/images/bag.webp",
  },
];

/* People Helped: galing na sa backend (/api/helped/total), 0 hangga't wala pang nilalagay ang admin */
const configuredUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:4000/api").replace(/\/$/, "");
const API_URL = configuredUrl.endsWith("/api") ? configuredUrl : `${configuredUrl}/api`;

// Parehong listahan gaya ng dropdown sa admin (DashboardPages.tsx)
const HELPED_CATEGORIES = [
  "Children",
  "Senior Citizens",
  "Aeta Communities",
  "Disaster Relief",
  "Low-Income Families",
  "Persons with Disabilities",
  "Community Development",
];

interface HelpedRecord {
  id: string;
  people_count: number;
  note: string | null;
  created_at: string;
}

/* Suggested searches: target = section na ii-scroll, filter = ilalagay sa search (optional) */
const SUGGESTIONS = [
  { label: "Beneficiaries", target: "dd-people", filter: "" },
  { label: "Campaigns", target: "dd-activity", filter: "" },
  { label: "Senior Citizens", target: "dd-people", filter: "Senior" },
  { label: "Disaster Relief", target: "dd-impact", filter: "" },
  { label: "My Donations", target: "dd-activity", filter: "" },
  { label: "Receipts", target: "dd-receipts", filter: "" },
];

/* ---------- Helpers ---------- */

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

const toNumber = (value: unknown) => {
  const n = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

const isCash = (d: Donation) =>
  /cash|money|gcash|pera/i.test(String(d.type)) || /₱|php/i.test(String(d.value));

// kunin ang pangalan ng nag-donate. Ayusin ang mga field name dito kung iba sa Donation type mo
const donorOf = (d: Donation, fallback = "Anonymous"): string => {
  const x = d as unknown as Record<string, unknown>;
  const n = x.donorName ?? x.donor ?? x.name ?? x.fullName ?? x.donorEmail ?? x.email;
  return n ? String(n) : fallback;
};

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

/* ---------- Component ---------- */

export function DonorDashboard({ name, email, donations, allDonations, onDonate, onSignOut, onRefresh, token }: DonorDashboardProps) {
  const [active, setActive] = useState("home");
  const [view, setView] = useState<"dashboard" | "donations" | "fund" | "donors" | "helped">("dashboard"); // kung anong page ang nakikita
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [peopleHelped, setPeopleHelped] = useState(0); // 0 hangga't wala pang record ang admin

  // per-donor ang "nabasa na" para hindi maghalo kapag iba ang nag-login sa same browser
  const readKey = `etulong-read-notices:${name}`;
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(readKey) ?? "[]");
    } catch {
      return [];
    }
  });

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // isara ang mga dropdown kapag nag-click sa labas
  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // i-refresh ang donations kada 30 segundo para lumabas ang ginawa ng admin
  useEffect(() => {
    if (!onRefresh) return;
    const timer = setInterval(onRefresh, 30000);
    return () => clearInterval(timer);
  }, [onRefresh]);

  // kunin ang total ng People Helped galing backend (at i-refresh kada 30 segundo)
  useEffect(() => {
    const loadHelped = () => {
      // token galing sa prop; kung wala, kunin sa localStorage (parehong key na gamit ng App.tsx)
      const t = token || localStorage.getItem("etulong_token");
      fetch(`${API_URL}/helped/total`, {
        headers: t ? { Authorization: `Bearer ${t}` } : {},
      })
        .then((res) => (res.ok ? res.json() : { total: 0 }))
        .then((data) => setPeopleHelped(Number(data.total) || 0))
        .catch(() => setPeopleHelped(0));
    };
    loadHelped();
    const timer = setInterval(loadHelped, 30000);
    return () => clearInterval(timer);
  }, [token]);

  /* ---------- Navigation between views ---------- */
  const goDonations = () => {
    setView("donations");
    setActive("reports");
    setProfileOpen(false);
    setNotifOpen(false);
    setTimeout(() => scrollTo("dd-top"), 0);
  };

  const goFund = () => {
    setView("fund");
    setActive("finance");
    setProfileOpen(false);
    setNotifOpen(false);
    setTimeout(() => scrollTo("dd-top"), 0);
  };

  const goDonors = () => {
    setView("donors");
    setActive("finance");
    setProfileOpen(false);
    setNotifOpen(false);
    setTimeout(() => scrollTo("dd-top"), 0);
  };

  const goHelped = () => {
    setView("helped");
    setActive("impact");
    setProfileOpen(false);
    setNotifOpen(false);
    setTimeout(() => scrollTo("dd-top"), 0);
  };

  const goDashboard = () => {
    setView("dashboard");
    setActive("home");
  };

  // bumalik sa dashboard (kung nasa donations page) tapos mag-scroll sa section
  const jump = (id: string) => {
    setView("dashboard");
    setTimeout(() => scrollTo(id), 50);
  };

  const firstName = (name.trim().split(" ")[0] || "Donor").replace(/^./, (c) => c.toUpperCase());
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const totalGiven = useMemo(
    () => donations.filter(isCash).reduce((sum, d) => sum + toNumber(d.value), 0),
    [donations],
  );
  // lahat ng donation ng community (kung walang allDonations, sarili mo lang muna)
  const community = useMemo(
    () =>
      allDonations
        ? allDonations.map((d) => ({ d, donor: donorOf(d, "Anonymous") }))
        : donations.map((d) => ({ d, donor: name })),
    [allDonations, donations, name],
  );
  const communityTotal = useMemo(
    () =>
      community
        .filter(({ d }) => d.status === "RECEIVED" && isCash(d))
        .reduce((sum, { d }) => sum + toNumber(d.value), 0),
    [community],
  );
  // mga donor na nag-support (may na-receive nang donation), naka-group per donor
  const supporters = useMemo(() => {
    const map = new Map<string, { name: string; count: number; total: number; last: number; lastLabel: string }>();
    community
      .filter(({ d }) => d.status === "RECEIVED")
      .forEach(({ d, donor }) => {
        const key = donor.trim().toLowerCase();
        const time = new Date(String(d.date)).getTime() || 0;
        const row = map.get(key) ?? { name: donor, count: 0, total: 0, last: 0, lastLabel: "" };
        row.count += 1;
        if (isCash(d)) row.total += toNumber(d.value);
        if (time >= row.last) {
          row.last = time;
          row.lastLabel = String(d.date);
        }
        map.set(key, row);
      });
    return Array.from(map.values()).sort((a, b) => b.total - a.total || b.count - a.count);
  }, [community]);
  const pending = donations.filter((d) => d.status === "PENDING").length;
  const receivedCount = donations.filter((d) => d.status === "RECEIVED").length;
  const rejectedCount = donations.filter((d) => d.status === "REJECTED").length;
  const receipts = donations.filter((d) => d.status === "RECEIVED").slice(0, 2);

  /* ---------- Notifications ---------- */
  const notices: Notice[] = [
    ...donations
      .filter((d) => d.status === "RECEIVED")
      .map((d) => ({
        id: `received-${d.id}`,
        kind: "received" as const,
        title: "Donation accepted",
        text: `Tinanggap na ng admin ang donation mo (${d.value}). Salamat!`,
        date: String(d.date),
        target: "dd-receipts",
      })),
    ...donations
      .filter((d) => d.status === "REJECTED")
      .map((d) => ({
        id: `rejected-${d.id}`,
        kind: "rejected" as const,
        title: "Donation not accepted",
        text: `Hindi natanggap ang donation mo (${d.value}). Makipag-ugnayan sa admin para sa detalye.`,
        date: String(d.date),
        target: "dd-activity",
      })),
    ...UPDATES.map((u) => ({
      id: `update-${u.title}`,
      kind: "update" as const,
      title: "New community update",
      text: u.title,
      date: u.date,
      target: "dd-updates",
    })),
  ];
  const unread = notices.filter((n) => !readIds.includes(n.id)).length;

  const markRead = (ids: string[]) => {
    const next = Array.from(new Set([...readIds, ...ids]));
    setReadIds(next);
    try {
      localStorage.setItem(readKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const openNotice = (n: Notice) => {
    markRead([n.id]);
    setNotifOpen(false);
    jump(n.target);
  };

  const toggleNotif = () => {
    if (!notifOpen) onRefresh?.(); // kunin ang pinakabagong status pagbukas ng bell
    setProfileOpen(false);
    setNotifOpen((v) => !v);
  };

  const toggleProfile = () => {
    setNotifOpen(false);
    setProfileOpen((v) => !v);
  };

  /* ---------- Search ---------- */
  const q = query.trim().toLowerCase();
  const filteredPeople = PEOPLE.filter((p) => p.title.toLowerCase().includes(q));
  const filteredDonations = donations.filter((d) =>
    [d.type, d.value, d.date, d.status].join(" ").toLowerCase().includes(q),
  );
  const visibleSuggestions = SUGGESTIONS.filter((s) => s.label.toLowerCase().includes(q));

  const pickSuggestion = (s: (typeof SUGGESTIONS)[number]) => {
    setQuery(s.filter);
    setOpen(false);
    setHighlight(s.target);
    jump(s.target);
    setTimeout(() => setHighlight(null), 2200);
  };

  const balance = FUND.received - FUND.expenses;
  let cursor = 0;
  const donut = BUDGET.map((b) => {
    const start = cursor;
    cursor += b.pct;
    return `${b.color} ${start}% ${cursor}%`;
  }).join(", ");

  const nav: { id: string; label: string; icon: ReactNode; target?: string; action?: () => void }[] = [
    { id: "home", label: "Home", icon: <Home size={20} />, target: "dd-top" },
    { id: "impact", label: "Community Impact", icon: <HeartPulse size={20} />, target: "dd-impact" },
    { id: "finance", label: "Finance & Budget", icon: <Wallet size={20} />, action: goFund },
    { id: "people", label: "People in Need", icon: <Users size={20} />, target: "dd-people" },
    { id: "donate", label: "Make a Donation", icon: <HandHeart size={20} />, action: onDonate },
    { id: "reports", label: "Donation Reports", icon: <ClipboardList size={20} />, action: goDonations },
    { id: "updates", label: "Community Updates", icon: <Newspaper size={20} />, target: "dd-updates" },
    { id: "receipts", label: "Receipts & Details", icon: <Receipt size={20} />, target: "dd-receipts" },
  ];

  const hl = (id: string) => (highlight === id ? " dd-highlight" : "");

  return (
    <div className="dd">
      {/* Sidebar */}
      <aside className="dd-sidebar">
        <div className="dd-logo">
          <HeartHandshake size={40} />
          <strong>E-Tulong</strong>
          <small>Together We Help</small>
        </div>

        <nav className="dd-nav">
          {nav.map((item) => (
            <button
              key={item.id}
              className={active === item.id ? "active" : ""}
              onClick={() => {
                if (item.action) return item.action();
                setActive(item.id);
                if (item.target) jump(item.target);
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="dd-nav dd-nav-bottom">
          <button onClick={onSignOut}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="dd-main" id="dd-top">
        {/* Top bar */}
        <header className="dd-topbar">
          <div className="dd-search" ref={searchRef}>
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && visibleSuggestions[0]) pickSuggestion(visibleSuggestions[0]);
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Search beneficiaries, campaigns, donations..."
            />
            {query && (
              <button
                type="button"
                className="dd-search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}

            {open && (
              <div className="dd-suggest">
                <strong>Suggested searches</strong>
                <div className="dd-suggest-list">
                  {visibleSuggestions.map((s) => (
                    <button type="button" key={s.label} onClick={() => pickSuggestion(s)}>
                      {s.label}
                    </button>
                  ))}
                  {visibleSuggestions.length === 0 && (
                    <span className="dd-muted">Walang suggestion na tumugma.</span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="dd-user">
            {/* Notifications */}
            <div className="dd-notif" ref={notifRef}>
              <button type="button" className="dd-bell" aria-label="Notifications" onClick={toggleNotif}>
                <Bell size={22} />
                {unread > 0 && <span>{unread}</span>}
              </button>

              {notifOpen && (
                <div className="dd-notif-panel">
                  <div className="dd-notif-head">
                    <strong>Notifications</strong>
                    {unread > 0 && (
                      <button type="button" onClick={() => markRead(notices.map((n) => n.id))}>
                        Mark all as read
                      </button>
                    )}
                  </div>

                  {notices.length === 0 ? (
                    <p className="dd-empty">Wala pang notification.</p>
                  ) : (
                    <ul>
                      {notices.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            className={readIds.includes(n.id) ? "" : "unread"}
                            onClick={() => openNotice(n)}
                          >
                            <span className={`dd-notif-icon dd-notif-${n.kind}`}>
                              {n.kind === "received" && <CheckCircle2 size={16} />}
                              {n.kind === "rejected" && <XCircle size={16} />}
                              {n.kind === "update" && <Megaphone size={16} />}
                            </span>
                            <span className="dd-notif-body">
                              <strong>{n.title}</strong>
                              <span>{n.text}</span>
                              <small>{n.date}</small>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="dd-profile" ref={profileRef}>
              <button type="button" className="dd-profile-btn" onClick={toggleProfile} aria-label="Open profile">
                <div className="dd-avatar">{initials || "D"}</div>
                <div className="dd-user-text">
                  <strong>{name}</strong>
                  <small>Donor</small>
                </div>
              </button>

              {profileOpen && (
                <div className="dd-profile-panel">
                  <div className="dd-profile-head">
                    <div className="dd-avatar dd-avatar-lg">{initials || "D"}</div>
                    <div>
                      <strong>{name}</strong>
                      <small>Donor account</small>
                    </div>
                  </div>

                  <div className="dd-profile-section">
                    <h3>Account details</h3>
                    <dl>
                      <div>
                        <dt>Name</dt>
                        <dd>{name}</dd>
                      </div>
                      {email && (
                        <div>
                          <dt>
                            <Mail size={13} /> Email
                          </dt>
                          <dd>{email}</dd>
                        </div>
                      )}
                      <div>
                        <dt>Role</dt>
                        <dd>Donor</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="dd-profile-section">
                    <h3>Donation summary</h3>
                    <div className="dd-profile-stats">
                      <div>
                        <strong>{donations.length}</strong>
                        <small>Total</small>
                      </div>
                      <div>
                        <strong>{receivedCount}</strong>
                        <small>Accepted</small>
                      </div>
                      <div>
                        <strong>{pending}</strong>
                        <small>Pending</small>
                      </div>
                      <div>
                        <strong>{rejectedCount}</strong>
                        <small>Rejected</small>
                      </div>
                    </div>
                    <p className="dd-profile-total">
                      Total cash given: <strong>{peso.format(totalGiven)}</strong>
                    </p>
                  </div>

                  <div className="dd-profile-section">
                    <h3>My donations</h3>
                    {donations.length === 0 ? (
                      <p className="dd-empty">Wala ka pang donation.</p>
                    ) : (
                      <ul className="dd-profile-list">
                        {donations.slice(0, 5).map((d) => (
                          <li key={d.id}>
                            <span>
                              <strong>{d.type}</strong>
                              <small>
                                {d.date} • {d.value}
                              </small>
                            </span>
                            <StatusBadge status={d.status} />
                          </li>
                        ))}
                      </ul>
                    )}
                    {donations.length > 5 && (
                      <button type="button" className="dd-link" onClick={goDonations}>
                        View all <ArrowRight size={14} />
                      </button>
                    )}
                  </div>

                  <button type="button" className="dd-profile-logout" onClick={onSignOut}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {view === "donations" ? (
          <DonationsPage donations={donations} onBack={goDashboard} onDonate={onDonate} />
        ) : view === "donors" ? (
          <DonorsPage supporters={supporters} total={communityTotal} me={name} onBack={goDashboard} onDonate={onDonate} />
        ) : view === "helped" ? (
          <HelpedPage token={token} onBack={goDashboard} />
        ) : view === "fund" ? (
          <FundPage rows={community} total={communityTotal} me={name} onBack={goDashboard} onDonate={onDonate} />
        ) : (
          <>
            {/* Hero */}
            <section className="dd-hero">
              <div className="dd-hero-text">
                <span className="dd-pill">Donor Portal</span>
                <h1>Welcome back, {firstName}!</h1>
                <p>Your kindness makes a difference in Filipino communities.</p>
                <button className="dd-btn-orange" onClick={onDonate}>
                  <HeartHandshake size={18} /> Make a Donation <ArrowRight size={18} />
                </button>
              </div>
              <div className="dd-hero-img" style={{ backgroundImage: "url(/images/Hero.jpg)" }} />
            </section>

            {/* Stats */}
            <section className="dd-stats">
              <Stat
                tone="purple"
                icon={<HandHeart />}
                value={String(donations.length)}
                label="Your Donations"
                onClick={goDonations}
              />
              <Stat
                tone="orange"
                icon={<Wallet />}
                value={peso.format(communityTotal)}
                label="Total Donations"
                onClick={goFund}
              />
              <Stat
                tone="green"
                icon={<HeartHandshake />}
                value={String(supporters.length)}
                label="Donors Supporting"
                onClick={goDonors}
              />
              <Stat
                tone="teal"
                icon={<Users />}
                value={peopleHelped.toLocaleString()}
                label="People Helped (community)"
                onClick={goHelped}
              />
            </section>

            {/* Row 1: Impact / Fund / Budget */}
            <section className="dd-row dd-row-1">
              <article className={`dd-card${hl("dd-impact")}`} id="dd-impact">
                <CardTitle icon={<BarChart3 size={20} />} title="Impact of E-Tulong" link="See more" />
                <div className="dd-impact-grid">
                  {IMPACT.map((item) => (
                    <figure
                      key={item.title}
                      className="dd-impact-tile"
                      style={{ backgroundImage: `url(${item.img})` }}
                    >
                      <figcaption>{item.title}</figcaption>
                    </figure>
                  ))}
                </div>
              </article>

              <article className="dd-card dd-fund" id="dd-fund">
                <CardTitle icon={<ShieldCheck size={20} />} title="Community Donation Fund" />
                <div className="dd-fund-amount">{peso.format(balance)}</div>
                <small className="dd-muted">Illustrative sample figures only</small>
                <div className="dd-fund-split">
                  <div>
                    <Wallet size={20} className="dd-ic-green" />
                    <span>Total Received</span>
                    <strong>{peso.format(FUND.received)}</strong>
                  </div>
                  <div>
                    <Wallet size={20} className="dd-ic-orange" />
                    <span>Total Expenses</span>
                    <strong>{peso.format(FUND.expenses)}</strong>
                  </div>
                </div>
              </article>

              <article className="dd-card">
                <CardTitle title="Budget Allocation" />
                <div className="dd-budget">
                  <ul>
                    {BUDGET.map((b) => (
                      <li key={b.label}>
                        <i style={{ background: b.color }} />
                        <span>{b.label}</span>
                        <strong>{b.pct}%</strong>
                      </li>
                    ))}
                  </ul>
                  <div className="dd-donut" style={{ background: `conic-gradient(${donut})` }} />
                </div>
              </article>
            </section>

            {/* Row 2: People / Activity */}
            <section className="dd-row dd-row-2">
              <article className={`dd-card${hl("dd-people")}`} id="dd-people">
                <CardTitle icon={<Users size={20} />} title="People Who Need Help" link="See all" />
                <div className="dd-people-grid">
                  {filteredPeople.map((p) => (
                    <div key={p.title} className="dd-person">
                      <div className="dd-person-img" style={{ backgroundImage: `url(${p.img})` }} />
                      <strong>{p.title}</strong>
                      <button onClick={onDonate}>
                        Help now <ArrowRight size={14} />
                      </button>
                    </div>
                  ))}
                  {filteredPeople.length === 0 && <p className="dd-empty">Walang tumugma sa search.</p>}
                </div>
              </article>

              <article className={`dd-card${hl("dd-activity")}`} id="dd-activity">
                <CardTitle
                  icon={<HandHeart size={20} />}
                  title="Recent Donation Activity"
                  link="View all"
                  onLinkClick={goDonations}
                />
                <div className="dd-table-wrap">
                  <table className="dd-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Campaign</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDonations.slice(0, 5).map((d) => (
                        <tr key={d.id}>
                          <td>{d.date}</td>
                          <td>{d.type}</td>
                          <td>{d.value}</td>
                          <td>
                            <StatusBadge status={d.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredDonations.length === 0 && (
                    <div className="dd-empty">
                      <p>Wala ka pang donation dito.</p>
                      <button className="dd-btn-orange dd-btn-sm" onClick={onDonate}>
                        Make your first donation <ArrowRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            </section>

            {/* Row 3: Updates / Receipts / Banner */}
            <section className="dd-row dd-row-3">
              <article className={`dd-card${hl("dd-updates")}`} id="dd-updates">
                <CardTitle icon={<Megaphone size={20} />} title="Community Updates" link="See all" />
                {UPDATES.map((u) => (
                  <div key={u.title} className="dd-update">
                    <div className="dd-update-img" style={{ backgroundImage: `url(${u.img})` }} />
                    <div>
                      <strong>{u.title}</strong>
                      <small>
                        <Calendar size={14} /> {u.date}
                      </small>
                    </div>
                  </div>
                ))}
              </article>

              <article className={`dd-card${hl("dd-receipts")}`} id="dd-receipts">
                <CardTitle icon={<FileText size={20} />} title="Your Donation Receipts" link="See all" />
                {receipts.length === 0 ? (
                  <p className="dd-empty">
                    Lalabas dito ang receipt kapag na-receive na ng admin ang donation mo.
                  </p>
                ) : (
                  receipts.map((r) => (
                    <div key={r.id} className="dd-receipt">
                      <FileText size={22} />
                      <div>
                        <strong>Receipt #{String(r.id).slice(0, 10).toUpperCase()}</strong>
                        <small>
                          {r.date} • {r.value}
                        </small>
                      </div>
                      <button disabled title="Coming soon">
                        <Download size={14} /> PDF
                      </button>
                    </div>
                  ))
                )}
              </article>

              <article className="dd-banner">
                <p>
                  Together, we can build
                  <br />a more hopeful Philippines.
                </p>
                <div>
                  <HeartHandshake size={36} />
                  <strong>E-Tulong</strong>
                </div>
              </article>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

/* ---------- Donations table page ---------- */

function DonationsPage({
  donations,
  onBack,
  onDonate,
}: {
  donations: Donation[];
  onBack: () => void;
  onDonate: () => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sortDesc, setSortDesc] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  const rows = useMemo(() => {
    const s = search.trim().toLowerCase();
    return donations
      .filter((d) => status === "ALL" || d.status === status)
      .filter((d) => [d.type, d.value, d.date, d.status].join(" ").toLowerCase().includes(s))
      .sort((a, b) => {
        const diff = new Date(String(a.date)).getTime() - new Date(String(b.date)).getTime();
        return sortDesc ? -diff : diff;
      });
  }, [donations, search, status, sortDesc]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <section className="dd-card dd-donations-page">
      <div className="dd-card-title">
        <button className="dd-link" onClick={onBack}>
          <ArrowLeft size={16} /> Back to dashboard
        </button>
        <button className="dd-btn-orange dd-btn-sm" onClick={onDonate}>
          <HeartHandshake size={16} /> Make a Donation
        </button>
      </div>

      <h2 className="dd-page-title">Your Donations ({donations.length})</h2>

      <div className="dd-filters">
        <div className="dd-filter-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search campaign, amount, date..."
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All status</option>
          <option value="PENDING">Pending</option>
          <option value="RECEIVED">Received</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="dd-table-wrap">
        <table className="dd-table">
          <thead>
            <tr>
              <th>#</th>
              <th className="dd-sortable" onClick={() => setSortDesc((v) => !v)}>
                Date {sortDesc ? "↓" : "↑"}
              </th>
              <th>Campaign / Type</th>
              <th>Amount / Items</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((d, i) => (
              <tr key={d.id}>
                <td>{(current - 1) * PER_PAGE + i + 1}</td>
                <td>{d.date}</td>
                <td>{d.type}</td>
                <td>{d.value}</td>
                <td>
                  <StatusBadge status={d.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div className="dd-empty">
            <p>Walang donation na tumugma.</p>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="dd-pagination">
          <button disabled={current === 1} onClick={() => setPage(current - 1)}>
            Prev
          </button>
          <span>
            Page {current} of {pages}
          </span>
          <button disabled={current === pages} onClick={() => setPage(current + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- Total Donations / budget page ---------- */

function FundPage({
  rows,
  total,
  me,
  onBack,
  onDonate,
}: {
  rows: { d: Donation; donor: string }[];
  total: number;
  me: string;
  onBack: () => void;
  onDonate: () => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  const sorted = useMemo(
    () =>
      [...rows].sort(
        (a, b) => new Date(String(b.d.date)).getTime() - new Date(String(a.d.date)).getTime(),
      ),
    [rows],
  );
  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return sorted.filter(({ d, donor }) =>
      [donor, d.type, d.value, d.date, d.status].join(" ").toLowerCase().includes(s),
    );
  }, [sorted, search]);

  const donorCount = new Set(
    rows.filter(({ d }) => d.status === "RECEIVED").map(({ donor }) => donor.trim().toLowerCase()),
  ).size;
  const pendingTotal = rows
    .filter(({ d }) => d.status === "PENDING" && isCash(d))
    .reduce((sum, { d }) => sum + toNumber(d.value), 0);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <section className="dd-card dd-donations-page">
      <div className="dd-card-title">
        <button className="dd-link" onClick={onBack}>
          <ArrowLeft size={16} /> Back to dashboard
        </button>
        <button className="dd-btn-orange dd-btn-sm" onClick={onDonate}>
          <HeartHandshake size={16} /> Make a Donation
        </button>
      </div>

      <h2 className="dd-page-title">Total Donations</h2>

      <div className="dd-fund-summary">
        <div className="dd-fund-big">
          <small>E-Tulong budget (received cash)</small>
          <strong>{peso.format(total)}</strong>
        </div>
        <div>
          <small>Donors</small>
          <strong>{donorCount}</strong>
        </div>
        <div>
          <small>Pending (hindi pa counted)</small>
          <strong>{peso.format(pendingTotal)}</strong>
        </div>
      </div>

      <div className="dd-filters">
        <div className="dd-filter-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search donor, campaign, amount..."
          />
        </div>
      </div>

      <div className="dd-table-wrap">
        <table className="dd-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Donor</th>
              <th>Date</th>
              <th>Campaign / Type</th>
              <th>Amount / Items</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ d, donor }, i) => (
              <tr key={d.id}>
                <td>{(current - 1) * PER_PAGE + i + 1}</td>
                <td>
                  <span className="dd-donor-name">{donor.replace(/\b\w/g, (c) => c.toUpperCase())}</span>
                  {donor.trim().toLowerCase() === me.trim().toLowerCase() && <span className="dd-donor-you">You</span>}
                </td>
                <td>{d.date}</td>
                <td>{d.type}</td>
                <td>{d.value}</td>
                <td>
                  <StatusBadge status={d.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="dd-empty">
            <p>Wala pang donation na tumugma.</p>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="dd-pagination">
          <button disabled={current === 1} onClick={() => setPage(current - 1)}>
            Prev
          </button>
          <span>
            Page {current} of {pages}
          </span>
          <button disabled={current === pages} onClick={() => setPage(current + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- Donors supporting page ---------- */

const titleCase = (text: string) => text.replace(/\b\w/g, (c) => c.toUpperCase());

function DonorsPage({
  supporters,
  total,
  me,
  onBack,
  onDonate,
}: {
  supporters: { name: string; count: number; total: number; lastLabel: string }[];
  total: number;
  me: string;
  onBack: () => void;
  onDonate: () => void;
}) {
  const [search, setSearch] = useState("");
  const s = search.trim().toLowerCase();
  const rows = supporters.filter((r) => r.name.toLowerCase().includes(s));

  return (
    <section className="dd-card dd-donations-page">
      <div className="dd-card-title">
        <button className="dd-link" onClick={onBack}>
          <ArrowLeft size={16} /> Back to dashboard
        </button>
        <button className="dd-btn-orange dd-btn-sm" onClick={onDonate}>
          <HeartHandshake size={16} /> Make a Donation
        </button>
      </div>

      <h2 className="dd-page-title">Donors Supporting E-Tulong</h2>

      <div className="dd-fund-summary">
        <div className="dd-fund-big">
          <small>Total donors</small>
          <strong>{supporters.length}</strong>
        </div>
        <div>
          <small>Total received</small>
          <strong>{peso.format(total)}</strong>
        </div>
        <div>
          <small>Accepted donations</small>
          <strong>{supporters.reduce((sum, r) => sum + r.count, 0)}</strong>
        </div>
      </div>

      <div className="dd-filters">
        <div className="dd-filter-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search donor name..." />
        </div>
      </div>

      <div className="dd-table-wrap">
        <table className="dd-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Donor</th>
              <th>Donations</th>
              <th>Total given</th>
              <th>Last donation</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name}>
                <td>{i + 1}</td>
                <td>
                  <span className="dd-donor-name">{titleCase(r.name)}</span>
                  {r.name.trim().toLowerCase() === me.trim().toLowerCase() && (
                    <span className="dd-donor-you">You</span>
                  )}
                </td>
                <td>{r.count}</td>
                <td>{peso.format(r.total)}</td>
                <td>{r.lastLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
          <div className="dd-empty">
            <p>Wala pang donor na tumugma.</p>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- People Helped page ---------- */

const formatHelpedDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric" }).format(date);
};

function HelpedPage({ token, onBack }: { token?: string; onBack: () => void }) {
  const [records, setRecords] = useState<HelpedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("ALL");
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    const t = token || localStorage.getItem("etulong_token");
    fetch(`${API_URL}/helped/records`, { headers: t ? { Authorization: `Bearer ${t}` } : {} })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message ?? `Error ${res.status}`);
        return data;
      })
      .then((data) => setRecords(Array.isArray(data.records) ? data.records : []))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  // ilan ang natulungan kada category
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    records.forEach((r) => {
      const key = r.note ?? "Uncategorized";
      map.set(key, (map.get(key) ?? 0) + (Number(r.people_count) || 0));
    });
    return map;
  }, [records]);
  const grandTotal = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);

  // naka-filter sa napiling category, pinakabago sa taas
  const rows = useMemo(
    () =>
      records
        .filter((r) => category === "ALL" || r.note === category)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [records, category],
  );
  const shownTotal = rows.reduce((sum, r) => sum + (Number(r.people_count) || 0), 0);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const pick = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  return (
    <section className="dd-card dd-donations-page">
      <div className="dd-card-title">
        <button className="dd-link" onClick={onBack}>
          <ArrowLeft size={16} /> Back to dashboard
        </button>
      </div>

      <h2 className="dd-page-title">People Helped</h2>

      <div className="dd-fund-summary">
        <div className="dd-fund-big">
          <small>{category === "ALL" ? "Total people helped" : `People helped: ${category}`}</small>
          <strong>{shownTotal.toLocaleString()}</strong>
        </div>
        <div>
          <small>Records</small>
          <strong>{rows.length}</strong>
        </div>
        <div>
          <small>All categories</small>
          <strong>{grandTotal.toLocaleString()}</strong>
        </div>
      </div>

      <div className="dd-chips">
        <button type="button" className={category === "ALL" ? "active" : ""} onClick={() => pick("ALL")}>
          All <span>{grandTotal.toLocaleString()}</span>
        </button>
        {HELPED_CATEGORIES.map((c) => (
          <button type="button" key={c} className={category === c ? "active" : ""} onClick={() => pick(c)}>
            {c} <span>{(counts.get(c) ?? 0).toLocaleString()}</span>
          </button>
        ))}
      </div>

      <div className="dd-table-wrap">
        <table className="dd-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Category</th>
              <th>People helped</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <tr key={r.id}>
                <td>{(current - 1) * PER_PAGE + i + 1}</td>
                <td>{formatHelpedDate(r.created_at)}</td>
                <td>{r.note ?? "Uncategorized"}</td>
                <td>{(Number(r.people_count) || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {loading && <p className="dd-empty">Loading...</p>}
        {!loading && error && <p className="dd-empty">Hindi ma-load: {error}</p>}
        {!loading && !error && rows.length === 0 && (
          <div className="dd-empty">
            <p>{category === "ALL" ? "Wala pang naitalang natulungan." : `Wala pang natulungan sa ${category}.`}</p>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="dd-pagination">
          <button disabled={current === 1} onClick={() => setPage(current - 1)}>
            Prev
          </button>
          <span>
            Page {current} of {pages}
          </span>
          <button disabled={current === pages} onClick={() => setPage(current + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------- Small pieces ---------- */

function Stat({
  icon,
  value,
  label,
  tone,
  onClick,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  tone: string;
  onClick?: () => void;
}) {
  return (
    <article
      className={`dd-stat dd-${tone}${onClick ? " dd-stat-click" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <span className="dd-stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </article>
  );
}

function CardTitle({
  icon,
  title,
  link,
  onLinkClick,
}: {
  icon?: ReactNode;
  title: string;
  link?: string;
  onLinkClick?: () => void;
}) {
  return (
    <div className="dd-card-title">
      <h2>
        {icon}
        {title}
      </h2>
      {link && (
        <button className="dd-link" onClick={onLinkClick}>
          {link} <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
