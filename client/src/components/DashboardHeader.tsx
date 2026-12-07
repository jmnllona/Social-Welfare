import { HeartHandshake, LogOut } from "lucide-react";

interface DashboardHeaderProps { name: string; role: string; onSignOut: () => void; }

export default function DashboardHeader({ name, role, onSignOut }: DashboardHeaderProps) {
  return <header className="dash-top"><span className="brand"><span className="brand-mark"><HeartHandshake size={21}/></span>E‑Tulong</span><div><span className="user-name">{name} <small>{role}</small></span><button className="icon-button" onClick={onSignOut} title="Sign out"><LogOut size={19}/></button></div></header>;
}
