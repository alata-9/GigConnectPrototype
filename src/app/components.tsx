import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router";
import { ArrowLeft, BriefcaseBusiness, CircleUserRound, Compass, Home, MessageCircle, RotateCcw, WalletCards } from "lucide-react";
import { A } from "../assetmap";
import { useDemo } from "./store";

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "tertiary" | "danger" | "accent" }) {
  return <button className={`button button-${variant} ${className}`} {...props} />;
}

export function Chip({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return <button className={`chip ${active ? "active" : ""}`} onClick={onClick}>{children}</button>;
}

export function StatusChip({ type = "verified", children }: { type?: "verified" | "warning" | "danger" | "open"; children: ReactNode }) {
  return <span className={`status status-${type}`}><span className="status-dot" />{children}</span>;
}

export function FormField({ label, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return <label className="field"><span>{label}</span><input className={error ? "invalid" : ""} {...props} />{error && <small>{error}</small>}</label>;
}

export function TopBar({ title, action }: { title?: string; action?: ReactNode }) {
  const nav = useNavigate();
  return <header className="topbar"><button className="icon-button" onClick={() => nav(-1)} aria-label="Go back"><ArrowLeft /></button><strong>{title}</strong><div className="top-action">{action}</div></header>;
}

export function BottomNav({ poster = false }: { poster?: boolean }) {
  const items = poster
    ? [["/poster/home", Home, "Home"], ["/poster/applicants", CircleUserRound, "Applicants"], ["/chats", MessageCircle, "Messages"], ["/poster/profile", CircleUserRound, "Profile"]]
    : [["/student/home", Home, "Home"], ["/student/my-gigs", BriefcaseBusiness, "My gigs"], ["/student/wallet", WalletCards, "Wallet"], ["/student/profile", CircleUserRound, "Profile"]];
  return <nav className="bottom-nav">{items.map(([to, Icon, label]) => <NavLink key={String(to)} to={String(to)}><Icon /><span>{String(label)}</span></NavLink>)}</nav>;
}

export function MoneyLabel() {
  return <p className="prototype-label">Prototype: simulated payment</p>;
}

export function Shell({ children, admin = false, nav }: { children: ReactNode; admin?: boolean; nav?: "student" | "poster" }) {
  const { role, setRole, reset, offline, toggleOffline } = useDemo();
  const navigate = useNavigate();
  const [toolsOpen, setToolsOpen] = useState(false);
  useEffect(() => {
    const fit = () => document.documentElement.style.setProperty("--fit", String(Math.max(0.5, Math.min(1, (window.innerHeight - 24) / 868))));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const switchRole = (next: "student" | "poster" | "admin") => {
    setRole(next);
    navigate(next === "admin" ? "/admin" : next === "poster" ? "/poster/home" : "/student/home");
  };
  return <div className={`prototype-stage ${admin ? "admin-mode" : ""}`}>
    <button className="tools-toggle" type="button" aria-label="Demo tools" aria-expanded={toolsOpen} onClick={() => setToolsOpen(open => !open)}>{toolsOpen ? "×" : "⋯"}</button>
    <aside className={`prototype-tools ${toolsOpen ? "open" : ""}`}>
      <img src={A("/01-logo/gigconnect-wordmark-color.svg")} alt="GigConnect" />
      <p>Interactive prototype</p>
      <div className="role-switcher">
        {(["student", "poster", "admin"] as const).map((item) => <button className={role === item ? "active" : ""} onClick={() => switchRole(item)} key={item}>{item}</button>)}
      </div>
      <button className="tool-link" onClick={toggleOffline}><Compass size={17} /> {offline ? "Go online" : "Simulate offline"}</button>
      <button className="tool-link" onClick={() => { reset(); navigate("/"); }}><RotateCcw size={17} /> Reset demo</button>
    </aside>
    <div className={admin ? "admin-frame" : "phone-bezel"}>
      <div className={admin ? "admin-screen" : "phone-screen"}>
        {offline && !admin ? <Offline /> : children}
        {nav && <BottomNav poster={nav === "poster"} />}
      </div>
    </div>
  </div>;
}

function Offline() {
  const { toggleOffline } = useDemo();
  return <main className="empty-state">
    <img src={A("/02-mascot/cil-sleep.svg")} alt="Cil resting" />
    <h1>You’re offline</h1>
    <p>Check your connection, then try again. Your saved details are safe.</p>
    <Button onClick={toggleOffline}>Try again</Button>
  </main>;
}

export function Page({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`page ${className}`}>{children}</main>;
}
