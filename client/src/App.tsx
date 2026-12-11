import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { api, login, register } from "./api/client";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import { AdminDashboard, BeneficiaryDashboard, DonorDashboard } from "./pages/DashboardPages";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import { AssistanceRequestForm, DonationForm, SubmissionPage } from "./pages/SubmissionPages";
import type { AssistanceRequest, DashboardSummary, Donation, Role, Screen, Status, User } from "./types/etulong";

const formatDate = (value: string) => new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
const asDonation = (record: Record<string, unknown>): Donation => ({ id: String(record.id), donor: String(record.donor_name ?? "You"), type: String(record.type), value: record.type === "CASH" ? `₱${record.amount}` : `${record.quantity} ${record.item_name}`, status: record.status as Status, date: formatDate(String(record.created_at)) });
const asRequest = (record: Record<string, unknown>): AssistanceRequest => ({ id: String(record.id), name: String(record.beneficiary_name ?? "You"), type: String(record.type), detail: String(record.reason), status: record.status as Status, date: formatDate(String(record.created_at)) });

export default function App() {
  const [screen, setScreen] = useState<Screen>("home"); const [user, setUser] = useState<User | null>(null); const [token, setToken] = useState<string | null>(localStorage.getItem("etulong_token"));
  const [donations, setDonations] = useState<Donation[]>([]); const [requests, setRequests] = useState<AssistanceRequest[]>([]); const [summary, setSummary] = useState<DashboardSummary>({ donations: 0, pending: 0, helped: 0, cash: "₱0" }); const [message, setMessage] = useState("");
  const [allDonations, setAllDonations] = useState<Donation[] | undefined>(undefined); // BAGO: donations ng lahat ng donor
  const role: Role = user?.role ?? "guest";
  const navigate = (nextScreen: Screen) => { setScreen(nextScreen); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const loadData = useCallback(async (activeUser: User, activeToken: string) => {
    if (activeUser.role === "DONOR") {
      // BAGO: kunin ang sariling donations AT ang donations ng lahat
      const [mine, everyone] = await Promise.all([
        api<{ donations: Record<string, unknown>[] }>("/donations/mine", {}, activeToken),
        api<{ donations: Record<string, unknown>[] }>("/donations/community", {}, activeToken).catch((error) => { console.error("COMMUNITY FAILED:", error); return null; }),
      ]);
      setDonations(mine.donations.map(asDonation));
      setAllDonations(everyone ? everyone.donations.map(asDonation) : undefined);
    }
    if (activeUser.role === "BENEFICIARY") { const data = await api<{ requests: Record<string, unknown>[] }>("/requests/mine", {}, activeToken); setRequests(data.requests.map(asRequest)); }
    if (activeUser.role === "ADMIN") { const [donationData, requestData, summaryData] = await Promise.all([api<{ donations: Record<string, unknown>[] }>("/admin/donations", {}, activeToken), api<{ requests: Record<string, unknown>[] }>("/admin/requests", {}, activeToken), api<{ summary: { total_donations: number; cash_received: string | number; pending_requests: number; families_helped: number } }>("/admin/summary", {}, activeToken)]); setDonations(donationData.donations.map(asDonation)); setRequests(requestData.requests.map(asRequest)); setSummary({ donations: summaryData.summary.total_donations, pending: summaryData.summary.pending_requests, helped: summaryData.summary.families_helped, cash: `₱${Number(summaryData.summary.cash_received).toLocaleString("en-PH")}` }); }
  }, []);

  useEffect(() => { if (!token) return; api<{ user: User }>("/auth/me", {}, token).then(({ user: savedUser }) => { setUser(savedUser); return loadData(savedUser, token); }).catch(() => { localStorage.removeItem("etulong_token"); setToken(null); }); }, [token, loadData]);
  const authenticate = async (input: Record<string, string | boolean>) => { const result = screen === "register" ? await register({ name: String(input.name), email: String(input.email), password: String(input.password), contactNumber: String(input.contactNumber), address: String(input.address) || undefined, role: input.role as "DONOR" | "BENEFICIARY", consent: true }) : await login(String(input.email), String(input.password)); localStorage.setItem("etulong_token", result.token); setUser(result.user); setToken(result.token); navigate("home"); };
  const signOut = () => { localStorage.removeItem("etulong_token"); setToken(null); setUser(null); setDonations([]); setAllDonations(undefined); setRequests([]); navigate("home"); };
  const submitDonation = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!token || !user) return; const form = new FormData(event.currentTarget); const result = await api<{ donation: Record<string, unknown> }>("/donations", { method: "POST", body: form }, token); setDonations((current) => [asDonation(result.donation), ...current]); setMessage("Your donation was submitted. An admin will review it shortly."); event.currentTarget.reset(); };
  const submitRequest = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!token || !user) return; const form = new FormData(event.currentTarget); const result = await api<{ request: Record<string, unknown> }>("/requests", { method: "POST", body: form }, token); setRequests((current) => [asRequest(result.request), ...current]); setMessage("Your assistance request was submitted for review."); event.currentTarget.reset(); };
  const updateDonationStatus = async (id: string, status: Status) => { if (!token) return; const result = await api<{ donation: Record<string, unknown> }>(`/admin/donations/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }, token); setDonations((current) => current.map((item) => item.id === id ? asDonation(result.donation) : item)); };
  const updateRequestStatus = async (id: string, status: Status) => { if (!token) return; const remarks = status === "REJECTED" ? window.prompt("Reason for rejection (required):") : undefined; if (status === "REJECTED" && !remarks) return; const result = await api<{ request: Record<string, unknown> }>(`/admin/requests/${id}`, { method: "PATCH", body: JSON.stringify({ status, remarks }) }, token); setRequests((current) => current.map((item) => item.id === id ? asRequest(result.request) : item)); };
  const dashboardName = useMemo(() => user?.name ?? "", [user]);
  /* Ang "Get started" sa header ay sa login lang pupunta (hindi sa register). */
  const navigateFromHeader = (nextScreen: Screen) => navigate(nextScreen === "register" ? "login" : nextScreen);
  if (role === "ADMIN") return <AdminDashboard name={dashboardName} donations={donations} requests={requests} summary={summary} onDonationStatus={updateDonationStatus} onRequestStatus={updateRequestStatus} onSignOut={signOut} token={token ?? undefined}/>;
  // BAGO: dagdag na email, allDonations at onRefresh
  if (role === "DONOR" && screen !== "donate") return <DonorDashboard name={dashboardName} email={user?.email} donations={donations} allDonations={allDonations} onDonate={() => navigate("donate")} onSignOut={signOut} onRefresh={() => { if (user && token) loadData(user, token).catch(() => undefined); }} token={token ?? undefined}/>;
  if (role === "BENEFICIARY" && screen !== "request") return <BeneficiaryDashboard name={dashboardName} requests={requests} onRequest={() => navigate("request")} onSignOut={signOut}/>;
  return <div className="app-shell"><SiteHeader onNavigate={navigateFromHeader}/><main>{screen === "home" && <HomePage onNavigate={navigate}/>}{screen === "login" && <AuthPage mode="login" onSubmitAuth={authenticate} onNavigate={navigate}/>} {screen === "register" && <AuthPage mode="register" onSubmitAuth={authenticate} onNavigate={navigate}/>} {screen === "donate" && <SubmissionPage title="Make a donation" intro="Your generosity can become practical help for a family in need." message={message} onBack={() => navigate("home")}><DonationForm onSubmit={submitDonation}/></SubmissionPage>} {screen === "request" && <SubmissionPage title="Request assistance" intro="Tell us what you need. Your application stays private and is reviewed by our team." message={message} onBack={() => navigate("home")}><AssistanceRequestForm onSubmit={submitRequest}/></SubmissionPage>}</main>{screen === "home" && <SiteFooter/>}</div>;
}
