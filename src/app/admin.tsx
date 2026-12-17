import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { AlertCircle, ArrowRight, Banknote, BriefcaseBusiness, CalendarDays, CheckCircle2, ChevronRight, ClipboardList, Database, FileText, Flag, Inbox, ScrollText, Search, ShieldCheck, UserCog, UserRound, Users } from "lucide-react";
import { AISYAH, adminCases, adminPayments, adminReports, adminUsers, dataRequests, seedAudit, universities } from "../data/admin";
import type { AdminCase } from "../data/admin";
import { PASSWORD } from "../data/accounts";
import { gigs } from "../data/mock";
import { Button, FormField, Shell, StatusChip } from "./components";
import { posterApplicantKey } from "./screens";
import { A } from "../assetmap";
import { useDemo } from "./store";

const fm = (n: number) => `RM ${n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const when = (at: number) => new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/* ----------------------------------------------------------------- Sign in */

export function AdminSignIn() {
  const nav = useNavigate();
  const { adminFailures, adminAuthenticated, set } = useDemo();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("admin@gigconnect.example.my");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [lost, setLost] = useState(false);
  const [error, setError] = useState("");
  const paused = adminFailures >= 3;
  if (adminAuthenticated) return <Navigate to="/admin" replace />;
  const first = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid work email.");
    if (password !== PASSWORD || !/^admin@/i.test(email.trim())) return setError("Email or password is incorrect.");
    setError(""); setStep(2);
  };
  const second = (event: FormEvent) => {
    event.preventDefault();
    if (paused) return;
    if (code.trim() === (lost ? "RECOVER1" : "123456")) { set({ adminAuthenticated: true, adminFailures: 0 }); nav("/admin"); return; }
    const next = adminFailures + 1;
    set({ adminFailures: next });
    setError(next >= 3 ? "Too many wrong codes. Sign-in is paused for 15 minutes." : `That code is incorrect. ${3 - next} ${3 - next === 1 ? "try" : "tries"} left.`);
  };
  return <Shell admin><div className="admin-auth"><img src={A("/01-logo/gigconnect-wordmark-color.svg")} alt="GigConnect" />
    <div className="admin-card"><p className="eyebrow">Admin access</p>
      {step === 1 ? <form className="form-stack" onSubmit={first} noValidate><h1>Sign in</h1><p>Use your work email. Demo: admin@gigconnect.example.my, password password1234.</p>
        <FormField label="Work email" type="email" value={email} onChange={event => { setEmail(event.target.value); setError(""); }} />
        <FormField label="Password" type="password" value={password} onChange={event => { setPassword(event.target.value); setError(""); }} error={error} />
        <Button type="submit">Continue</Button></form>
        : <form className="form-stack" onSubmit={second} noValidate><h1>{lost ? "Recover access" : "Two-factor authentication"}</h1><p>{lost ? "Enter your recovery code (demo: RECOVER1)." : "Enter the 6-digit code from your authenticator app (demo: 123456)."}</p>
          {paused && <div className="alert danger" role="alert"><AlertCircle />Sign-in is paused for 15 minutes after 3 wrong codes.</div>}
          <FormField label={lost ? "Recovery code" : "Authentication code"} placeholder={lost ? "RECOVER1" : "000000"} maxLength={lost ? 8 : 6} value={code} onChange={event => { setCode(event.target.value); setError(""); }} error={paused ? undefined : error} disabled={paused} />
          <Button type="submit" disabled={paused}>Verify</Button>
          <button type="button" className="text-link centre" onClick={() => { setLost(!lost); setCode(""); setError(""); }}>{lost ? "Use authenticator" : "Lost authenticator?"}</button></form>}
    </div></div></Shell>;
}

/* ------------------------------------------------------------------ Layout */

type Preview = "Live" | "Loading" | "Error";
const NAV: [string, string, ReactNode][] = [
  ["Queue", "/admin", <Inbox key="q" />], ["Users", "/admin/users", <Users key="u" />], ["Jobs", "/admin/jobs", <BriefcaseBusiness key="j" />], ["Reports", "/admin/reports", <Flag key="r" />],
  ["Payments", "/admin/payments", <Banknote key="p" />], ["Data requests", "/admin/data-requests", <FileText key="d" />], ["Audit log", "/admin/audit", <ScrollText key="a" />],
  ["Master data", "/admin/master-data", <Database key="m" />], ["Admin accounts", "/admin/accounts", <UserCog key="ac" />], ["My account", "/admin/account", <UserRound key="my" />],
];

export function useCaseState() {
  const { cases } = useDemo();
  const state = (item: AdminCase) => {
    const decided = cases[item.id] ?? (item.seededDecision ? { ...item.seededDecision, at: 0 } : undefined);
    return { decided };
  };
  const open = adminCases.filter(item => !state(item).decided);
  return { state, open };
}

function AdminLayout({ active, title, eyebrow, actions, children }: { active: string; title: string; eyebrow: string; actions?: ReactNode; children: (preview: Preview) => ReactNode }) {
  const nav = useNavigate();
  const { set, adminName } = useDemo();
  const { open } = useCaseState();
  const [preview, setPreview] = useState<Preview>("Live");
  return <Shell admin><div className="admin-layout">
    <aside className="admin-nav"><img src={A("/01-logo/gigconnect-wordmark-reversed.svg")} alt="GigConnect" />
      <nav aria-label="Admin">{NAV.map(([label, to, icon]) => <button key={to} className={active === to ? "active" : ""} aria-current={active === to ? "page" : undefined} onClick={() => nav(to)}>{icon}{label}{label === "Queue" && open.length > 0 && <span className="nav-badge">{open.length}</span>}</button>)}</nav>
      <small className="admin-who">{adminName}</small>
      <button onClick={() => { set({ adminAuthenticated: false }); nav("/"); }}><ArrowRight />Sign out</button></aside>
    <main className="admin-main"><div className="admin-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>
      <div className="admin-actions">{actions}<div className="segments preview-toggle" role="group" aria-label="Preview state">{(["Live", "Loading", "Error"] as Preview[]).map(item => <button key={item} className={preview === item ? "active" : ""} aria-pressed={preview === item} onClick={() => setPreview(item)}>{item}</button>)}</div></div></div>
      {preview === "Loading" ? <div className="admin-skeleton" role="status" aria-label="Loading">{[0, 1, 2, 3, 4].map(i => <i key={i} />)}</div>
        : preview === "Error" ? <div className="admin-card center-card" role="alert"><AlertCircle className="state-icon danger-icon" /><h2>We could not load this page</h2><p>The connection to the admin service dropped. Nothing was changed.</p><Button onClick={() => setPreview("Live")}>Try again</Button></div>
          : children(preview)}</main></div></Shell>;
}

function Decide({ title, options, onClose, onConfirm, needReason = true }: { title: string; options?: string[]; onClose: () => void; onConfirm: (choice: string, reason: string) => void; needReason?: boolean }) {
  const [choice, setChoice] = useState(options?.[0] ?? "");
  const [reason, setReason] = useState("");
  return <div className="dialog-scrim" role="dialog" aria-label={title}><div className="dialog"><h2>{title}</h2>
    {options && <div className="chip-row">{options.map(item => <button key={item} className={`chip ${choice === item ? "active" : ""}`} onClick={() => setChoice(item)}>{item}</button>)}</div>}
    <label className="field"><span>Reason (saved to the audit log)</span><textarea value={reason} onChange={event => setReason(event.target.value)} placeholder="Add a clear reason." /></label>
    <Button disabled={needReason && reason.trim().length < 4} onClick={() => onConfirm(choice, reason.trim())}>Confirm</Button><Button variant="secondary" onClick={onClose}>Cancel</Button></div></div>;
}

/* ------------------------------------------------------------------- Queue */

export function AdminQueue() {
  const nav = useNavigate();
  const { state, open } = useCaseState();
  const [tab, setTab] = useState<"Open" | "Decided">("Open");
  const [kind, setKind] = useState("All");
  const [query, setQuery] = useState("");
  const rows = adminCases.filter(item => (tab === "Open" ? !state(item).decided : Boolean(state(item).decided)) && (kind === "All" || item.kind === kind) && `${item.id} ${item.person} ${item.title}`.toLowerCase().includes(query.toLowerCase()));
  return <AdminLayout active="/admin" title="Review queue" eyebrow="Operations">{() => <>
    <div className="admin-stats"><div><b>{open.filter(item => item.kind === "Verification").length}</b><span>Verifications open</span></div><div><b>{open.filter(item => item.kind === "Dispute").length}</b><span>Disputes open</span></div><div><b>{adminPayments.filter(item => item.seeded === "Frozen" || item.seeded === "Failed").length}</b><span>Payment issues</span></div><div><b>{dataRequests.length}</b><span>Data requests</span></div></div>
    <div className="admin-toolbar"><div className="segments">{(["Open", "Decided"] as const).map(item => <button key={item} className={tab === item ? "active" : ""} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</div>
      <div className="segments">{["All", "Verification", "Dispute"].map(item => <button key={item} className={kind === item ? "active" : ""} aria-pressed={kind === item} onClick={() => setKind(item)}>{item}</button>)}</div>
      <div className="search"><Search /><input aria-label="Search cases" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search cases" /></div></div>
    <div className="admin-table"><div className="table-head"><span>ID</span><span>Type</span><span>Subject</span><span>Status</span><span /></div>
      {rows.length ? rows.map(item => { const decided = state(item).decided; return <button key={item.id} onClick={() => nav(`/admin/cases/${item.id}`)}><b>{item.id}</b><span>{item.kind}</span><span>{item.person} · {item.title}</span><StatusChip type={decided ? "verified" : "open"}>{decided ? decided.decision : `Waiting ${item.waiting}`}</StatusChip><ChevronRight /></button>; })
        : <div className="table-empty"><CheckCircle2 /><p>{tab === "Open" ? "Queue is clear. Nothing is waiting." : "No decided cases match."}</p></div>}</div></>}</AdminLayout>;
}

export function AdminCaseDetail() {
  const nav = useNavigate();
  const { id = "" } = useParams();
  const { cases, set, log, applicantStatuses } = useDemo();
  const item = adminCases.find(entry => entry.id === id);
  const [dialog, setDialog] = useState<"verify" | "dispute" | null>(null);
  if (!item) return <Navigate to="/admin" replace />;
  const decided = cases[item.id] ?? (item.seededDecision ? { ...item.seededDecision, at: 0 } : undefined);
  const record = (decision: string, reason: string) => {
    set({ cases: { ...cases, [item.id]: { decision, reason, at: Date.now() } } });
    log(`${decision} (${item.kind.toLowerCase()})`, `${item.id} · ${item.person}`, reason);
    if (item.id === "D-0318") {
      const key = posterApplicantKey("cafe", AISYAH);
      if (decision === "Refunded to poster") set({ cases: { ...useDemo.getState().cases }, applicantStatuses: { ...applicantStatuses, [key]: "poster-cancelled" } });
    }
    setDialog(null);
  };
  const d = item.dispute;
  return <AdminLayout active="/admin" title={item.title} eyebrow={`${item.kind} · ${item.id}`} actions={<StatusChip type={decided ? "verified" : "open"}>{decided ? decided.decision : "Open"}</StatusChip>}>{() => <>
    <button className="text-link" onClick={() => nav("/admin")}>Back to queue</button>
    <div className="detail-grid"><section className="admin-card">
      {item.kind === "Verification" ? <><h2>Checks</h2><dl>{item.checks?.map(([label, result]) => <><dt>{label}</dt><dd><StatusChip type={result === "Passed" ? "verified" : result === "Failed" ? "danger" : "warning"}>{result}</StatusChip></dd></>)}<dt>Name on profile</dt><dd>{item.nameProfile}</dd><dt>Name on ID</dt><dd>{item.nameId}{item.nameId !== item.nameProfile && " — differs"}</dd><dt>Waiting</dt><dd>{item.waiting}</dd>{item.international && <><dt>University office</dt><dd>Awaiting reply from the international office</dd></>}</dl></>
        : d && <><h2>Dispute</h2><dl><dt>Job</dt><dd>{d.job}</dd><dt>Poster</dt><dd>{d.poster}</dd><dt>Worker</dt><dd>{d.worker}</dd><dt>Held</dt><dd>{fm(d.held)}</dd><dt>Poster says</dt><dd>{d.posterSays}</dd><dt>Worker says</dt><dd>{d.workerSays}</dd><dt>Evidence</dt><dd>QR check-in 7:58am · checklist photo (sample)</dd></dl></>}
      {decided && <div className="alert verified"><CheckCircle2 />{decided.decision}. Reason: {decided.reason}</div>}</section>
      <aside className="admin-card"><h2>Decision</h2>{decided ? <p>This case is closed and recorded in the audit log.</p> : <>
        {item.kind === "Verification" ? <><Button onClick={() => record("Approved", "All checks reviewed and passed.")}>Approve</Button><Button variant="danger" onClick={() => setDialog("verify")}>Reject with reason</Button></>
          : <><Button onClick={() => setDialog("dispute")}>Decide dispute</Button></>}</>}</aside></div>
    {dialog === "verify" && <Decide title="Reject this verification?" onClose={() => setDialog(null)} onConfirm={(_, reason) => record("Rejected", reason)} />}
    {dialog === "dispute" && <Decide title="Decide this dispute" options={["Released to worker", "Refunded to poster", "Split 50/50"]} onClose={() => setDialog(null)} onConfirm={(choice, reason) => record(choice, reason)} />}</>}</AdminLayout>;
}

/* ------------------------------------------------------------- Users, jobs */

export function AdminUsers() {
  const { userStatus, set, log } = useDemo();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [target, setTarget] = useState<string | null>(null);
  const rows = adminUsers.filter(user => (type === "All" || user.type === type) && `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()));
  const person = adminUsers.find(user => user.id === target);
  const suspended = (id: string) => userStatus[id] === "suspended";
  return <AdminLayout active="/admin/users" title="Users" eyebrow="People">{() => <>
    <div className="admin-toolbar"><div className="segments">{["All", "Student", "Poster"].map(item => <button key={item} className={type === item ? "active" : ""} aria-pressed={type === item} onClick={() => setType(item)}>{item}</button>)}</div><div className="search"><Search /><input aria-label="Search users" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name or email" /></div></div>
    <div className="admin-table cols-5"><div className="table-head"><span>Name</span><span>Type</span><span>Verification</span><span>Status</span><span /></div>
      {rows.map(user => <div key={user.id}><b>{user.name}</b><span>{user.type}</span><span>{user.verified}</span><StatusChip type={suspended(user.id) ? "danger" : "verified"}>{suspended(user.id) ? "Suspended" : "Active"}</StatusChip><button className="text-link" onClick={() => setTarget(user.id)}>{suspended(user.id) ? "Reinstate" : "Suspend"}</button></div>)}
      {!rows.length && <div className="table-empty"><p>No users match.</p></div>}</div>
    {person && <Decide title={`${suspended(person.id) ? "Reinstate" : "Suspend"} ${person.name}?`} onClose={() => setTarget(null)} onConfirm={(_, reason) => { const next = suspended(person.id) ? "active" : "suspended"; set({ userStatus: { ...userStatus, [person.id]: next } }); log(next === "suspended" ? "Suspended user" : "Reinstated user", person.name, reason); setTarget(null); }} />}</>}</AdminLayout>;
}

export function AdminJobs() {
  const { suspendedJobs, posterJobs, set, log } = useDemo();
  const [target, setTarget] = useState<string | null>(null);
  const rows = [...posterJobs.filter(job => job.id !== "cafe" && !gigs.some(g => g.id === job.id)).map(job => ({ id: job.id, title: job.title, poster: "Kopi Corner" })), ...gigs.map(gig => ({ id: gig.id, title: gig.title, poster: gig.company }))];
  const row = rows.find(item => item.id === target);
  const off = (id: string) => suspendedJobs.includes(id);
  return <AdminLayout active="/admin/jobs" title="Jobs" eyebrow="Listings">{() => <>
    <p>A suspended job disappears from student search straight away.</p>
    <div className="admin-table cols-5"><div className="table-head"><span>Job</span><span>Poster</span><span>Visibility</span><span>Status</span><span /></div>
      {rows.map(item => <div key={item.id}><b>{item.title}</b><span>{item.poster}</span><span>{off(item.id) ? "Hidden from students" : "Visible"}</span><StatusChip type={off(item.id) ? "danger" : "verified"}>{off(item.id) ? "Suspended" : "Live"}</StatusChip><button className="text-link" onClick={() => setTarget(item.id)}>{off(item.id) ? "Reinstate" : "Suspend"}</button></div>)}</div>
    {row && <Decide title={`${off(row.id) ? "Reinstate" : "Suspend"} “${row.title}”?`} onClose={() => setTarget(null)} onConfirm={(_, reason) => { set({ suspendedJobs: off(row.id) ? suspendedJobs.filter(job => job !== row.id) : [...suspendedJobs, row.id] }); log(off(row.id) ? "Reinstated job" : "Suspended job", row.title, reason); setTarget(null); }} />}</>}</AdminLayout>;
}

export function AdminReports() {
  const { reports, cases, set, log } = useDemo();
  const [target, setTarget] = useState<string | null>(null);
  const [kind, setKind] = useState("All");
  const filed = reports.map(item => ({ id: item.id, reporter: item.by === "poster" ? "Mazin Ahmed" : "Muhammad Hafiy", reported: item.by === "poster" ? "Worker on booking B-2203" : "Kopi Corner", kind: (item.by === "poster" ? "Bookings" : "Users") as "Users" | "Jobs" | "Bookings", reason: item.reason, details: item.details || "No details added.", when: "Just now", leads: "Filed in the app during this demo." }));
  const all = [...filed, ...adminReports].filter(item => kind === "All" || item.kind === kind);
  const row = all.find(item => item.id === target);
  return <AdminLayout active="/admin/reports" title="Reports" eyebrow="Trust and safety">{() => <>
    <div className="segments">{["All", "Users", "Jobs", "Bookings"].map(item => <button key={item} className={kind === item ? "active" : ""} aria-pressed={kind === item} onClick={() => setKind(item)}>{item}</button>)}</div>
    {filed.length > 0 && <div className="alert verified"><CheckCircle2 />{filed.length} report{filed.length > 1 ? "s" : ""} filed in the app just now appear first.</div>}
    <div className="admin-table cols-5"><div className="table-head"><span>Report</span><span>Reported</span><span>Reason</span><span>Status</span><span /></div>
      {all.map(item => { const done = cases[item.id]; return <div key={item.id}><b>{item.id}<br /><small>{item.reporter} · {item.when}</small></b><span>{item.reported}</span><span>{item.reason}<br /><small>{item.details}</small></span><StatusChip type={done ? "verified" : "open"}>{done ? done.decision : "New"}</StatusChip>{done ? <span /> : <button className="text-link" onClick={() => setTarget(item.id)}>Action</button>}</div>; })}</div>
    {row && <Decide title={`Action on ${row.id}`} options={["Dismissed", "Warned user", "Escalated"]} onClose={() => setTarget(null)} onConfirm={(choice, reason) => { set({ cases: { ...cases, [row.id]: { decision: choice, reason, at: Date.now() } } }); log(`Report: ${choice}`, `${row.id} · ${row.reported}`, reason); setTarget(null); }} />}</>}</AdminLayout>;
}

export function AdminPayments() {
  const { applicantStatuses, cases } = useDemo();
  const café = applicantStatuses[posterApplicantKey("cafe", AISYAH)];
  const dispute = cases["D-0318"]?.decision;
  const statusOf = (id: string, seeded?: string) => {
    if (id !== "P-5520") return seeded ?? "Held";
    if (dispute === "Refunded to poster") return "Refunded";
    if (dispute === "Released to worker" || café === "paid") return "Released";
    if (café === "approved") return dispute ? "Held" : "Held";
    if (café === "poster-cancelled" || café === "cancelled") return "Refunded";
    return "No booking yet";
  };
  const tone = (status: string) => status === "Released" ? "verified" : status === "Failed" || status === "Frozen" ? "danger" : status === "No booking yet" ? "open" : "warning";
  return <AdminLayout active="/admin/payments" title="Payments" eyebrow="Money">{() => <>
    <p>Simulated payments. The café booking updates live as you act in the poster and student apps.</p>
    <div className="admin-table cols-5"><div className="table-head"><span>Payment</span><span>Job</span><span>Amount</span><span>Status</span><span /></div>
      {adminPayments.map(item => { const status = statusOf(item.id, item.seeded); return <div key={item.id}><b>{item.id}<br /><small>{item.booking}</small></b><span>{item.job}<br /><small>{item.worker} · {item.poster}</small></span><span>{fm(item.amount)}<br /><small>Fee {fm(item.fee)}</small></span><StatusChip type={tone(status)}>{status}</StatusChip><span><small>{item.note}</small></span></div>; })}</div></>}</AdminLayout>;
}

export function AdminData() {
  const { dataRequests: done, set, log } = useDemo();
  const [target, setTarget] = useState<string | null>(null);
  const row = dataRequests.find(item => item.id === target);
  return <AdminLayout active="/admin/data-requests" title="Data requests" eyebrow="Privacy">{() => <>
    <div className="admin-table cols-5"><div className="table-head"><span>Request</span><span>Person</span><span>Type</span><span>Status</span><span /></div>
      {dataRequests.map(item => { const d = done[item.id]; const isDone = item.seededDone || d; return <div key={item.id}><b>{item.id}<br /><small>Received {item.received}</small></b><span>{item.person}</span><span>{item.kind}<br /><small>{item.note}</small></span><StatusChip type={isDone ? "verified" : "warning"}>{isDone ? "Completed" : "Open"}</StatusChip>{isDone ? <span /> : <button className="text-link" onClick={() => setTarget(item.id)}>Complete</button>}</div>; })}</div>
    <p className="prototype-label">Legal deadlines under PDPA 2010: [VERIFY-MY]</p>
    {row && <Decide title={`Complete ${row.id}?`} onClose={() => setTarget(null)} onConfirm={(_, reason) => { set({ dataRequests: { ...done, [row.id]: { decision: "Completed", reason, at: Date.now() } } }); log("Completed data request", `${row.id} · ${row.person}`, reason); setTarget(null); }} />}</>}</AdminLayout>;
}

export function AdminAudit() {
  const { audit } = useDemo();
  const [query, setQuery] = useState("");
  const rows = [...audit, ...seedAudit].filter(item => `${item.admin} ${item.action} ${item.target} ${item.reason}`.toLowerCase().includes(query.toLowerCase()));
  return <AdminLayout active="/admin/audit" title="Audit log" eyebrow="Accountability">{() => <>
    <div className="admin-toolbar"><p>Every decision records who, what and why.</p><div className="search"><Search /><input aria-label="Search audit log" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the log" /></div></div>
    <div className="admin-table cols-5"><div className="table-head"><span>When</span><span>Admin</span><span>Action</span><span>Target</span><span>Reason</span></div>
      {rows.map(item => <div key={item.id}><span>{when(item.at)}</span><b>{item.admin}</b><span>{item.action}</span><span>{item.target}</span><span>{item.reason}</span></div>)}
      {!rows.length && <div className="table-empty"><p>No entries match.</p></div>}</div></>}</AdminLayout>;
}

export function AdminMasterData() {
  return <AdminLayout active="/admin/master-data" title="Master data" eyebrow="Reference lists">{() => <>
    <p>Read-only in this prototype.</p>
    <div className="admin-card"><h2>Universities and international offices</h2><div className="admin-table cols-5"><div className="table-head"><span>University</span><span>Office email</span><span>Reply window</span><span /><span /></div>{universities.map(item => <div key={item.name}><b>{item.name}</b><span>{item.office}</span><span>{item.days} days</span><span /><span /></div>)}</div></div>
    <div className="admin-card"><h2>Platform rules</h2><dl><dt>Platform fee</dt><dd>10% added to the poster’s payment</dd><dt>Auto-release</dt><dd>48 hours after the worker submits</dd><dt>Verification tries</dt><dd>3 per account</dd><dt>Login lock</dt><dd>15 minutes after 3 failed attempts</dd></dl></div></>}</AdminLayout>;
}

export function AdminAccounts() {
  const { accounts, set, log } = useDemo();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const valid = name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const row = accounts.find(item => item.id === removing);
  return <AdminLayout active="/admin/accounts" title="Admin accounts" eyebrow="Access" actions={<Button onClick={() => setOpen(true)}>Add admin</Button>}>{() => <>
    <div className="admin-table cols-5"><div className="table-head"><span>Name</span><span>Email</span><span>Role</span><span>Status</span><span /></div>
      {accounts.map(item => <div key={item.id}><b>{item.name}</b><span>{item.email}</span><span>{item.role}</span><StatusChip type={item.status === "Active" ? "verified" : "danger"}>{item.status}</StatusChip>{item.role !== "Super admin" && item.status === "Active" ? <button className="text-link" onClick={() => setRemoving(item.id)}>Remove</button> : <span />}</div>)}</div>
    {open && <div className="dialog-scrim" role="dialog" aria-label="Add admin"><div className="dialog"><h2>Add an admin</h2><FormField label="Full name" value={name} onChange={event => setName(event.target.value)} /><FormField label="Work email" type="email" value={email} onChange={event => setEmail(event.target.value)} />
      <Button disabled={!valid} onClick={() => { set({ accounts: [...accounts, { id: `a${accounts.length + 1}`, name: name.trim(), email: email.trim(), role: "Admin", status: "Active" }] }); log("Added admin", name.trim(), "New team member"); setName(""); setEmail(""); setOpen(false); }}>Send invite</Button><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button></div></div>}
    {row && <Decide title={`Remove ${row.name}?`} onClose={() => setRemoving(null)} onConfirm={(_, reason) => { set({ accounts: accounts.map(item => item.id === row.id ? { ...item, status: "Removed" } : item) }); log("Removed admin", row.name, reason); setRemoving(null); }} />}</>}</AdminLayout>;
}

export function AdminMyAccount() {
  const { adminName, set, log } = useDemo();
  const [name, setName] = useState(adminName);
  const [saved, setSaved] = useState(false);
  return <AdminLayout active="/admin/account" title="My account" eyebrow="You">{() => <div className="admin-card narrow"><FormField label="Display name" value={name} onChange={event => { setName(event.target.value); setSaved(false); }} /><FormField label="Work email" value="admin@gigconnect.example.my" readOnly /><p><ShieldCheck size={16} /> Two-factor authentication is on.</p>
    {saved && <div className="alert verified" role="status"><CheckCircle2 />Saved and recorded in the audit log.</div>}
    <Button disabled={name.trim().length < 2 || name.trim() === adminName} onClick={() => { log("Updated own account", adminName, `Display name changed to ${name.trim()}`); set({ adminName: name.trim() }); setSaved(true); }}>Save changes</Button></div>}</AdminLayout>;
}
void CalendarDays; void ClipboardList;
