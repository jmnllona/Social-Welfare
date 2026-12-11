import { ArrowRight, ClipboardList, HeartHandshake, PackageCheck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import DataTable from "../components/DataTable";
import DashboardHeader from "../components/DashboardHeader";
import StatusBadge from "../components/StatusBadge";
import type { AssistanceRequest, DashboardSummary, Donation, Status } from "../types/etulong";

// Ang bagong Donor dashboard ay nasa sarili nitong file: ./DonorDashboard.tsx
export { DonorDashboard } from "./DonorDashboard";

/* People Helped API: parehong base URL gaya ng nasa src/api (default http://localhost:4000/api) */
const configuredUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:4000/api").replace(/\/$/, "");
const API_URL = configuredUrl.endsWith("/api") ? configuredUrl : `${configuredUrl}/api`;
// token galing sa prop; kung wala, kunin sa localStorage (parehong key na gamit ng App.tsx)
const authHeaders = (token?: string): Record<string, string> => {
  const t = token || localStorage.getItem("etulong_token");
  return t ? { Authorization: `Bearer ${t}` } : {};
};

interface BeneficiaryDashboardProps { name: string; requests: AssistanceRequest[]; onRequest: () => void; onSignOut: () => void; }
export function BeneficiaryDashboard({ name, requests, onRequest, onSignOut }: BeneficiaryDashboardProps) { return <div className="dashboard"><DashboardHeader name={name} role="Beneficiary" onSignOut={onSignOut}/><section className="dash-welcome"><div><p className="eyebrow">Beneficiary dashboard</p><h1>We’re here to help.</h1><p>Track your applications and submit a new request when needed.</p></div><button className="button" onClick={onRequest}>Request assistance <ArrowRight size={18}/></button></section><SummaryStrip icon={<ClipboardList/>} primary={`${requests.length} request${requests.length !== 1 ? "s" : ""}`} secondary="submitted for review"/><DataTable title="Your requests" headers={["Support type", "Details", "Date", "Status"]} rows={requests.map((request) => [request.type, request.detail, request.date, <StatusBadge status={request.status}/>])}/></div>; }

interface AdminDashboardProps { name: string; donations: Donation[]; requests: AssistanceRequest[]; summary: DashboardSummary; onDonationStatus: (id: string, status: Status) => void; onRequestStatus: (id: string, status: Status) => void; onSignOut: () => void; token?: string; }
export function AdminDashboard({ name, donations, requests, summary, onDonationStatus, onRequestStatus, onSignOut, token }: AdminDashboardProps) { const [tab, setTab] = useState("overview"); return <div className="dashboard admin"><DashboardHeader name={name} role="Administrator" onSignOut={onSignOut}/><div className="admin-tabs">{["overview", "donations", "requests"].map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div><section className="dash-welcome"><div><p className="eyebrow">Admin center</p><h1>{tab === "overview" ? "Good morning, team." : tab[0].toUpperCase() + tab.slice(1)}</h1><p>Review and record activity for your local E‑Tulong community.</p></div></section>{tab === "overview" && <Overview donations={donations} requests={requests} summary={summary} token={token}/>} {tab === "donations" && <ReviewTable title="Review donations" entries={donations} kind="donation" onUpdate={onDonationStatus}/>} {tab === "requests" && <ReviewTable title="Review assistance requests" entries={requests} kind="request" onUpdate={onRequestStatus}/>}</div>; }

function Overview({ donations, requests, summary, token }: { donations: Donation[]; requests: AssistanceRequest[]; summary: DashboardSummary; token?: string }) {
  // People helped: galing sa backend, 0 hangga't wala pang record
  const [helped, setHelped] = useState(0);

  useEffect(() => {
    fetch(`${API_URL}/helped/total`, { headers: authHeaders(token) })
      .then((res) => (res.ok ? res.json() : { total: 0 }))
      .then((data) => setHelped(Number(data.total) || 0))
      .catch(() => setHelped(0));
  }, [token]);

  return <>
    <div className="stat-grid">
      <Stat label="Total donations" value={summary.donations} icon={<HeartHandshake/>}/>
      <Stat label="Cash received" value={summary.cash} icon={<PackageCheck/>}/>
      <Stat label="Pending requests" value={summary.pending} icon={<ClipboardList/>}/>
      <Stat label="People helped" value={helped.toLocaleString()} icon={<Users/>}/>
    </div>
    <RecordHelpedForm token={token} onAdded={setHelped}/>
    <div className="split">
      <DataTable title="Recent donations" headers={["Donor", "Type", "Status"]} rows={donations.map((donation) => [donation.donor, donation.type, <StatusBadge status={donation.status}/>])}/>
      <DataTable title="Assistance requests" headers={["Applicant", "Type", "Status"]} rows={requests.map((request) => [request.name, request.type, <StatusBadge status={request.status}/>])}/>
    </div>
  </>;
}

// Mga kategorya: tugma sa "Impact" at "People Who Need Help" sa donor dashboard
const HELPED_CATEGORIES = [
  "Children",
  "Senior Citizens",
  "Aeta Communities",
  "Disaster Relief",
  "Low-Income Families",
  "Persons with Disabilities",
  "Community Development",
];

function RecordHelpedForm({ token, onAdded }: { token?: string; onAdded: (total: number) => void }) {
  const [peopleCount, setPeopleCount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/helped`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(token) },
        body: JSON.stringify({ peopleCount: Number(peopleCount), note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`${res.status} ${data.message ?? ""}`.trim());
      onAdded(Number(data.total) || 0);
      setPeopleCount("");
      setNote("");
      setMessage("Na-save na!");
    } catch (error) {
      setMessage(`Hindi na-save: ${(error as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="data-card" onSubmit={submit}>
      <div className="table-title"><h2>Record people helped</h2></div>
      <div className="actions">
        <input type="number" min={1} required placeholder="Number of people" value={peopleCount} onChange={(e) => setPeopleCount(e.target.value)}/>
        <select required value={note} onChange={(e) => setNote(e.target.value)}>
          <option value="" disabled>Sino ang tinulungan?(Who was helped?)</option>
          {HELPED_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
        <button className="button" disabled={saving}>{saving ? "Saving..." : "Add"}</button>
      </div>
      {message && <p className="muted">{message}</p>}
    </form>
  );
}

function SummaryStrip({ icon, primary, secondary }: { icon: React.ReactNode; primary: string; secondary: string }) { return <div className="mini-card">{icon}<div><strong>{primary}</strong><span>{secondary}</span></div></div>; }
function Stat({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) { return <article className="stat"><span>{icon}</span><small>{label}</small><strong>{value}</strong></article>; }
function ReviewTable({ title, entries, kind, onUpdate }: { title: string; entries: (Donation | AssistanceRequest)[]; kind: "donation" | "request"; onUpdate: (id: string, status: Status) => void }) { const isDonation = kind === "donation"; return <section className="data-card review"><div className="table-title"><h2>{title}</h2><span>{entries.length} total</span></div><div className="table-wrap"><table><thead><tr><th>{isDonation ? "Donor" : "Applicant"}</th><th>Type</th><th>Submitted</th><th>Status</th><th>Action</th></tr></thead><tbody>{entries.map((entry) => <tr key={entry.id}><td>{isDonation ? (entry as Donation).donor : (entry as AssistanceRequest).name}</td><td>{entry.type}</td><td>{entry.date}</td><td><StatusBadge status={entry.status}/></td><td>{entry.status === "PENDING" ? <div className="actions"><button className="approve" onClick={() => onUpdate(entry.id, isDonation ? "RECEIVED" : "APPROVED")}>Approve</button><button className="reject" onClick={() => onUpdate(entry.id, "REJECTED")}>Reject</button></div> : <span className="muted">Reviewed</span>}</td></tr>)}</tbody></table></div></section>; }
