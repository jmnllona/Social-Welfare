import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  ClipboardList,
  Download,
  FileText,
  HandHeart,
  HeartHandshake,
  HeartPulse,
  Home,
  LogOut,
  Megaphone,
  Newspaper,
  Receipt,
  Search,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import type { Donation } from "../types/etulong";
import "./DonorDashboard.css";

interface DonorDashboardProps {
  name: string;
  donations: Donation[];
  onDonate: () => void;
  onSignOut: () => void;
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

const COMMUNITY_HELPED = 1250;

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

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

/* ---------- Component ---------- */

export function DonorDashboard({ name, donations, onDonate, onSignOut }: DonorDashboardProps) {
  const [active, setActive] = useState("home");
  const [query, setQuery] = useState("");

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
  const campaigns = useMemo(() => new Set(donations.map((d) => d.type)).size, [donations]);
  const pending = donations.filter((d) => d.status === "PENDING").length;
  const receipts = donations.filter((d) => d.status === "RECEIVED").slice(0, 2);

  const q = query.trim().toLowerCase();
  const filteredPeople = PEOPLE.filter((p) => p.title.toLowerCase().includes(q));
  const filteredDonations = donations.filter((d) =>
    [d.type, d.value, d.date, d.status].join(" ").toLowerCase().includes(q),
  );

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
    { id: "finance", label: "Finance & Budget", icon: <Wallet size={20} />, target: "dd-fund" },
    { id: "people", label: "People in Need", icon: <Users size={20} />, target: "dd-people" },
    { id: "donate", label: "Make a Donation", icon: <HandHeart size={20} />, action: onDonate },
    { id: "reports", label: "Donation Reports", icon: <ClipboardList size={20} />, target: "dd-activity" },
    { id: "updates", label: "Community Updates", icon: <Newspaper size={20} />, target: "dd-updates" },
    { id: "receipts", label: "Receipts & Details", icon: <Receipt size={20} />, target: "dd-receipts" },
  ];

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
                if (item.target) scrollTo(item.target);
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
          <label className="dd-search">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search beneficiaries, campaigns..."
            />
          </label>
          <div className="dd-user">
            <button className="dd-bell" aria-label="Notifications">
              <Bell size={22} />
              {pending > 0 && <span>{pending}</span>}
            </button>
            <div className="dd-avatar">{initials || "D"}</div>
            <div className="dd-user-text">
              <strong>{name}</strong>
              <small>Donor</small>
            </div>
          </div>
        </header>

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
          <Stat tone="purple" icon={<HandHeart />} value={String(donations.length)} label="Your Donations" />
          <Stat tone="orange" icon={<Wallet />} value={peso.format(totalGiven)} label="Total Cash Given" />
          <Stat tone="green" icon={<HeartHandshake />} value={String(campaigns)} label="Campaigns Supported" />
          <Stat tone="teal" icon={<Users />} value={COMMUNITY_HELPED.toLocaleString()} label="People Helped (community)" />
        </section>

        {/* Row 1: Impact / Fund / Budget */}
        <section className="dd-row dd-row-1">
          <article className="dd-card" id="dd-impact">
            <CardTitle icon={<BarChart3 size={20} />} title="Impact of E-Tulong" link="See more" />
            <div className="dd-impact-grid">
              {IMPACT.map((item) => (
                <figure key={item.title} className="dd-impact-tile" style={{ backgroundImage: `url(${item.img})` }}>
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
          <article className="dd-card" id="dd-people">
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

          <article className="dd-card" id="dd-activity">
            <CardTitle icon={<HandHeart size={20} />} title="Recent Donation Activity" link="View all" />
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
          <article className="dd-card" id="dd-updates">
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

          <article className="dd-card" id="dd-receipts">
            <CardTitle icon={<FileText size={20} />} title="Your Donation Receipts" link="See all" />
            {receipts.length === 0 ? (
              <p className="dd-empty">Lalabas dito ang receipt kapag na-receive na ng admin ang donation mo.</p>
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
      </main>
    </div>
  );
}

/* ---------- Small pieces ---------- */

function Stat({ icon, value, label, tone }: { icon: ReactNode; value: string; label: string; tone: string }) {
  return (
    <article className={`dd-stat dd-${tone}`}>
      <span className="dd-stat-icon">{icon}</span>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </article>
  );
}

function CardTitle({ icon, title, link }: { icon?: ReactNode; title: string; link?: string }) {
  return (
    <div className="dd-card-title">
      <h2>
        {icon}
        {title}
      </h2>
      {link && (
        <button className="dd-link">
          {link} <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
