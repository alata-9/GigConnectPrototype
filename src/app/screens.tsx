import { ACCOUNTS, PASSWORD, personalise } from "../data/accounts";
import { A } from "../assetmap";
import { api } from "../sync";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router";
import { AlertCircle, ArrowRight, Bell, BriefcaseBusiness, CalendarDays, Camera, Check, CheckCircle2, ChevronRight, CircleDollarSign, Clock3, Eye, EyeOff, Filter, Flag, MapPin, MessageCircle, Search, Settings, ShieldCheck, SlidersHorizontal, Sparkles, Star, Upload, UserRound, WalletCards, X } from "lucide-react";
import { applicants, gigs, queues } from "../data/mock";
import type { Gig } from "../data/mock";
import { BottomNav, Button, Chip, FormField, MoneyLabel, Page, Shell, StatusChip, TopBar } from "./components";
import { posterJobDefaults, useDemo } from "./store";
import type { PosterJobDraft, PublishedPosterJob } from "./store";

export function Root() { return <Outlet />; }

export function Welcome() {
  const nav = useNavigate();
  return <Shell><Page className="welcome">
    <img className="welcome-logo" src={A("/01-logo/gigconnect-wordmark-tagline-reversed.svg")} alt="GigConnect. Quick gigs. Real trust." />
    <img className="welcome-cil" src={A("/02-mascot/cil-hello.svg")} alt="Cil welcomes you" />
    <div className="welcome-copy"><h1>Work that fits your student life.</h1><p>Find trusted local gigs, get verified and get paid in the app.</p></div>
    <Button variant="secondary" onClick={() => nav("/account-type")}>Get started <ArrowRight /></Button>
    <Button variant="tertiary" onClick={() => nav("/login")}>I have an account</Button>
  </Page></Shell>;
}

export function AccountType() {
  const nav = useNavigate();
  return <Shell><Page><TopBar title="Choose account type" /><div className="intro"><p className="eyebrow">Let’s get you started</p><h1>How will you use GigConnect?</h1><p>You can switch roles later with a separate account.</p></div>
    <button className="choice-card" onClick={() => nav("/signup/student")}><span className="choice-icon"><UserRound /></span><span><strong>University student</strong><small>Find flexible gigs around your studies.</small></span><ChevronRight /></button>
    <button className="choice-card" onClick={() => nav("/signup/poster")}><span className="choice-icon accent"><BriefcaseBusiness /></span><span><strong>Job poster</strong><small>Post jobs and hire verified students.</small></span><ChevronRight /></button>
  </Page></Shell>;
}

export function StudentSignup() {
  const nav = useNavigate();
  const set = useDemo(state => state.set);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const email = read("email");
    const phone = read("phone").replace(/[\s()-]/g, "");
    const password = read("password");
    const next: Record<string, string> = {};
    if (!read("name")) next.name = "Enter your full name.";
    if (!email) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!phone) next.phone = "Enter your phone number.";
    else if (!/^(?:\+?60|0)(?:11\d{8}|1[02-9]\d{7}|3\d{8}|[4-9]\d{7})$/.test(phone)) next.phone = "Enter a valid Malaysian phone number.";
    if (!password) next.password = "Enter a password.";
    else if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!form.has("terms")) next.terms = "Agree to the terms and privacy notice to continue.";
    setErrors(next);
    if (Object.keys(next).length) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
      return;
    }
    const name = read("name");
    const intl = form.has("intl");
    (async () => {
      try {
        const result = await api("/api/signup", { name, email, password, role: "student" });
        if (result.status === 409) { setErrors({ email: "An account with this email already exists. Log in instead." }); return; }
        if (!result.ok && result.status !== 0) throw new Error("api");
      } catch {
        const st = useDemo.getState();
        set({ registered: [...st.registered.filter(a => a.email !== email.toLowerCase()), { email: email.toLowerCase(), name, role: "student" }], passwords: { ...st.passwords, [email.toLowerCase()]: password } });
      }
      set({ role: "student", studentEmail: email, studentName: name, studentInternational: intl, officeAnswer: "", studentEmailConfirmed: false, studentCodeResendAt: Date.now() + 45_000, studentVerificationFailures: 0 });
      nav("/student/confirm-email");
    })();
  };
  const fields = [
    { name: "name", label: "Full name", placeholder: "Muhammad Hafiy", autoComplete: "name" },
    { name: "email", label: "Email", type: "email", placeholder: "name@example.my", autoComplete: "email" },
    { name: "phone", label: "Phone number", type: "tel", placeholder: "+60 12 345 6789", autoComplete: "tel" },
    { name: "password", label: "Password", type: "password", placeholder: "At least 8 characters", autoComplete: "new-password" },
  ];
  return <Shell><Page><TopBar title="Create your account" /><form className="form-stack" onSubmit={submit} noValidate>
    {fields.map(field => <div key={field.name}>
      <FormField {...field} required aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `signup-${field.name}-error` : undefined} />
      {errors[field.name] && <p id={`signup-${field.name}-error`} className="mt-1 mb-0 text-sm danger-text">{errors[field.name]}</p>}
    </div>)}
    <label className="check-row"><input type="checkbox" name="intl" /><span>I’m an international student.</span></label>
    <div><label className="check-row"><input type="checkbox" name="terms" required aria-invalid={Boolean(errors.terms)} aria-describedby={errors.terms ? "signup-terms-error" : undefined} /><span>I agree to the terms and privacy notice.</span></label>
      {errors.terms && <p id="signup-terms-error" className="mt-1 mb-0 text-sm danger-text">{errors.terms}</p>}
    </div>
    <Button type="submit">Create account</Button>
  </form></Page></Shell>;
}

export function ConfirmStudentEmail() {
  const nav = useNavigate();
  const { studentEmail, studentEmailConfirmed, studentCodeResendAt, set } = useDemo();
  const [now, setNow] = useState(Date.now);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [resent, setResent] = useState(false);
  const seconds = Math.max(0, Math.ceil((studentCodeResendAt - now) / 1000));
  const countingDown = seconds > 0;
  useEffect(() => {
    if (!countingDown) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [countingDown]);
  if (!studentEmail) return <Navigate to="/signup/student" replace />;
  if (studentEmailConfirmed) return <Navigate to="/verify/student" replace />;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code !== "123456") {
      setError(/^\d{6}$/.test(code) ? "That code is incorrect. Try again." : "Enter the 6-digit code.");
      event.currentTarget.querySelector("input")?.focus();
      return;
    }
    set({ studentEmailConfirmed: true });
    nav("/verify/student", { replace: true });
  };
  const resend = () => {
    const time = Date.now();
    if (time < studentCodeResendAt) return;
    setNow(time);
    set({ studentCodeResendAt: time + 45_000 });
    setCode("");
    setError("");
    setResent(true);
  };
  return <Shell><Page><TopBar title="Confirm your email" /><div className="intro"><h1>Confirm your email</h1><p>Enter the 6-digit code for {studentEmail}.</p><p>Demo code: <strong>123456</strong></p></div>
    <form className="form-stack" onSubmit={submit} noValidate>
      <FormField label="6-digit code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={event => { setCode(event.target.value); setError(""); }} required aria-invalid={Boolean(error)} aria-describedby={error ? "student-code-error" : undefined} />
      {error && <p id="student-code-error" className="mb-0 text-sm danger-text" role="alert">{error}</p>}
      <Button type="submit">Confirm email</Button>
      <Button variant="tertiary" type="button" disabled={seconds > 0} onClick={resend}>{seconds ? `Resend code in 0:${String(seconds).padStart(2, "0")}` : "Resend code"}</Button>
      {resent && <p role="status">New demo code sent.</p>}
    </form></Page></Shell>;
}

export function Signup() {
  const { role = "student" } = useParams();
  const nav = useNavigate();
  const [errors, setErrors] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); const form = new FormData(e.currentTarget as HTMLFormElement); const email = String(form.get("email")).trim(); const password = String(form.get("password")); const name = String(form.get("name") ?? "").trim() || "New poster"; if (!email.includes("@") || password.length < 8) { setErrors(true); return; } (async () => { try { const result = await api("/api/signup", { name, email, password, role: role === "poster" ? "poster" : "student" }); if (result.status === 409) { setErrors(true); return; } if (!result.ok) throw new Error("api"); } catch { const st = useDemo.getState(); st.set({ registered: [...st.registered.filter(a => a.email !== email.toLowerCase()), { email: email.toLowerCase(), name, role: role === "poster" ? "poster" : "student" }], passwords: { ...st.passwords, [email.toLowerCase()]: password } }); } nav(`/verify/${role}`); })(); };
  return <Shell><Page><TopBar title={role === "poster" ? "Create poster account" : "Create your account"} /><form className="form-stack" onSubmit={submit}>
    <FormField label="Full name" name="name" placeholder={role === "poster" ? "Mazin Ahmed" : "Muhammad Hafiy"} required />
    <FormField label="Email" name="email" type="email" placeholder="name@example.my" error={errors ? "Enter a valid email address." : undefined} required />
    <FormField label="Phone number" name="phone" placeholder="+60 12 345 6789" required />
    {role === "poster" && <FormField label="Business name (optional)" name="business" placeholder="Kopi Corner" />}
    <FormField label="Password" name="password" type="password" placeholder="At least 8 characters" error={errors ? "Use at least 8 characters." : undefined} required />
    <label className="check-row"><input type="checkbox" required /><span>I agree to the terms and privacy notice.</span></label>
    <Button type="submit">Create account</Button>
  </form></Page></Shell>;
}

function findAccount(email: string) {
  const key = email.trim().toLowerCase();
  return ACCOUNTS.find(item => item.email === key) ?? useDemo.getState().registered.find(item => item.email === key);
}

export function Login() {
  const nav = useNavigate();
  const { setRole, loginFailures, lockedUntil, set } = useDemo();
  const [tick, setTick] = useState(Date.now());
  useEffect(() => { if (!lockedUntil) return; const t = window.setInterval(() => setTick(Date.now()), 500); return () => window.clearInterval(t); }, [lockedUntil]);
  const locked = lockedUntil > tick;
  useEffect(() => { if (lockedUntil && lockedUntil <= tick) set({ lockedUntil: 0, loginFailures: 0 }); }, [lockedUntil, tick, set]);
  const lockSeconds = Math.max(0, Math.ceil((lockedUntil - tick) / 1000));
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (locked) return;
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    const nextErrors: { email?: string; password?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";
    else if (password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }
    (async () => {
      let account: { email: string; name: string; role: string } | undefined;
      try {
        const result = await api("/api/login", { email, password });
        if (result.ok) account = result.data;
        else if (result.status === 401) account = undefined;
        else throw new Error("api");
      } catch {
        const local = findAccount(email);
        if (local && password === (useDemo.getState().passwords[email.toLowerCase()] ?? PASSWORD)) account = local;
      }
      if (!account) {
        setErrors({ password: "Email or password does not match." });
        const failures = loginFailures + 1;
        set(failures >= 3 ? { loginFailures: failures, lockedUntil: Date.now() + 60_000 } : { loginFailures: failures });
        return;
      }
      setErrors({});
      set({ loginFailures: 0, lockedUntil: 0 });
      if (account.role === "admin") { setRole("admin"); nav("/admin/login"); }
      else if (account.role === "poster") { set({ posterName: account.name }); setRole("poster"); nav("/poster/home"); }
      else { personalise(account.name); set({ studentName: account.name, activeStudent: account.name }); setRole("student"); nav("/student/home"); }
    })();
  };
  return <Shell><Page><TopBar title="Log in" /><div className="intro"><h1>Welcome back</h1><p>Log in with your demo account.</p></div>{locked && <div className="alert danger" role="alert"><AlertCircle />Too many wrong attempts. Try again in {lockSeconds} seconds, or reset your password.</div>}{!locked && loginFailures > 0 && <div className="alert danger" role="alert"><AlertCircle />Email or password is incorrect. You have {3 - loginFailures} {3 - loginFailures === 1 ? "attempt" : "attempts"} left before a short lock.</div>}<form className="form-stack" onSubmit={submit} noValidate>
    <FormField label="Email" name="email" type="email" defaultValue="muhammad.hafiy@example.edu.my" error={errors.email} required />
    <label className="field"><span>Password</span><div className={`password-wrap ${errors.password ? "invalid" : ""}`}><input name="password" type={show ? "text" : "password"} required aria-invalid={Boolean(errors.password)} /><button type="button" aria-label="Show password" onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</button></div>{errors.password && <small>{errors.password}</small>}</label>
    <button className="text-link" type="button" onClick={() => nav("/reset-password")}>Forgot password?</button>
    <Button type="submit" disabled={locked}>Log in</Button>
    <button className="text-link centre" type="button" onClick={() => nav("/account-type")}>New here? Create an account</button>
  </form></Page></Shell>;
}

export function Verify() {
  const nav = useNavigate();
  const { role = "student" } = useParams();
  const { set, studentEmail, studentEmailConfirmed, studentVerificationFailures } = useDemo();
  const [uploads, setUploads] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const toggle = (name: string) => setUploads((x) => x.includes(name) ? x.filter((i) => i !== name) : [...x, name]);
  if (role === "student" && studentEmail && !studentEmailConfirmed) return <Navigate to="/student/confirm-email" replace />;
  if (role === "student" && studentVerificationFailures >= 3) return <Navigate to="/student/verification/rejected" replace />;
  const done = () => {
    if (role === "poster") { set({ posterVerified: true }); nav("/state/poster-verified"); }
    else if (useDemo.getState().studentInternational) nav("/student/verification/in-review");
    else nav("/student/verification/success");
  };
  const fail = () => {
    const failures = studentVerificationFailures + 1;
    set({ studentVerificationFailures: failures });
    nav(failures >= 3 ? "/student/verification/rejected" : "/student/verification/failed");
  };
  return <Shell><Page><TopBar title="Verify your identity" /><div className="intro"><p className="eyebrow">Quick gigs. Real trust.</p><h1>Add two clear photos</h1><p>We use these to check that you are you. Sample uploads only.</p></div>
    {["ID card", "Selfie"].map((name) => <button key={name} className={`upload-card ${uploads.includes(name) ? "uploaded" : ""}`} onClick={() => toggle(name)}><span>{uploads.includes(name) ? <Check /> : <Upload />}</span><div><strong>{name}</strong><small>{uploads.includes(name) ? "Added · tap to change" : "Tap to simulate upload"}</small></div></button>)}
    {role === "poster" && <button className={`upload-card ${uploads.includes("SSM") ? "uploaded" : ""}`} onClick={() => toggle("SSM")}><span><ShieldCheck /></span><div><strong>SSM document (optional)</strong><small>Add a verified business badge.</small></div></button>}
    <label className="check-row"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>I consent to identity checks for this prototype.</span></label>
    <Button disabled={uploads.length < 2 || !consent} onClick={done}>Submit for verification</Button>
    <button className="text-link centre" onClick={role === "poster" ? () => nav("/state/poster-verification-failed") : fail}>Preview failed state</button>
  </Page></Shell>;
}

export function StudentVerified() {
  const nav = useNavigate();
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-verified.svg")} alt="" /><StatusChip>Student ID verified</StatusChip><h1>You’re verified</h1><p>Your student status has been checked. You can now apply for gigs.</p><Button onClick={() => nav("/student/notifications/enable")}>Continue</Button></Page></Shell>;
}

export function StudentVerificationFailed() {
  const nav = useNavigate();
  const failures = useDemo(state => state.studentVerificationFailures);
  const left = 3 - (failures || 1);
  if (left < 1) return <Navigate to="/student/verification/rejected" replace />;
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-caution.svg")} alt="" /><StatusChip type="warning">Try again</StatusChip><h1>We couldn’t verify your identity</h1><p>Your selfie was unclear. You have {left} of 3 tries left.</p><Button onClick={() => nav("/verify/student", { replace: true })}>Try again</Button></Page></Shell>;
}

export function StudentVerificationRejected() {
  const nav = useNavigate();
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-caution.svg")} alt="" /><StatusChip type="danger">Verification rejected</StatusChip><h1>We couldn’t verify your student ID</h1><p>All 3 tries have been used. You can return to the student home screen.</p><Button onClick={() => nav("/student/home")}>Back to home</Button></Page></Shell>;
}

export function StudentHome() {
  const nav = useNavigate();
  const { completed, paid } = useDemo();
  const [filterOpen, setFilterOpen] = useState(false);
  const [category, setCategory] = useState("All");
  const catalog = useStudentGigs();
  const matches = catalog.filter(gig => category === "All" || gig.category === category);
  const visible = [...matches.filter(gig => gig.job && gig.id !== "cafe"), ...matches.filter(gig => !gig.job || gig.id === "cafe").slice(0, 5)];
  return <Shell nav="student"><Page><div className="home-head"><div><p>Good morning</p><h1>Hi, Aisyah</h1></div><button className="icon-button notification" onClick={() => nav("/student/notifications")}><Bell /><i /></button></div>
    <section className="hero-card"><div><p>Quick gigs near you</p><h2>Find work that fits your week.</h2><span>12 new in Subang Jaya today</span></div><img src={A("/02-mascot/cil-hello.svg")} alt="" /><Chip active>{gigMoney(paid ? gigPay(gigs[0]).total : 0)} earned · {completed ? "1 gig" : "0 gigs"} done</Chip></section>
    <div className="search-row"><div className="search"><Search /><input placeholder="Search café, tutor, usher…" /></div><button className="filter-button" onClick={() => setFilterOpen(true)}><Filter /></button></div>
    <div className="chip-row">{["All", "Food & retail", "Events", "Tutoring", "Other"].map((x) => <Chip key={x} active={category === x} onClick={() => setCategory(x)}>{x}</Chip>)}</div>
    <div className="section-title"><h2>Gigs near you</h2><button onClick={() => nav("/student/map")}>Map view</button></div>
    {visible.length ? visible.map((gig) => <button className="gig-card" key={gig.id} onClick={() => nav(`/student/gig/${gig.id}`)}><div className="min-w-0"><StatusChip>Verified</StatusChip><h3 className="break-words">{gig.title}</h3><p className="break-words">{gig.company} · {gig.place}</p><span><MapPin /> {gig.distance ? `${gig.distance} · ` : ""}{gig.date}</span>{gig.job && <span>{gig.time}</span>}<div className="mini-tags">{gig.tags.map(t => <i key={t}>{t}</i>)}</div></div><strong>{gig.pay}</strong><ChevronRight /></button>) : <Empty title="No gigs found" text="Try a different category or clear your filters." action={() => setCategory("All")} label="Clear filters" />}
    {filterOpen && <div className="sheet-scrim" onClick={() => setFilterOpen(false)}><section className="bottom-sheet" onClick={(e) => e.stopPropagation()}><div className="sheet-handle" /><div className="sheet-title"><h2>Filter gigs</h2><button onClick={() => setFilterOpen(false)}><X /></button></div><p>Category</p><div className="chip-row">{["Food & retail", "Events", "Tutoring", "Other"].map(x => <Chip key={x} active={category === x} onClick={() => setCategory(x)}>{x}</Chip>)}</div><p>Minimum pay</p><input className="range" type="range" /><Button onClick={() => setFilterOpen(false)}>Show results</Button></section></div>}
  </Page></Shell>;
}

export function Empty({ title, text, action, label }: { title: string; text: string; action: () => void; label: string }) {
  return <div className="empty-inline"><img src={A("/02-mascot/cil-sleep.svg")} alt="" /><h2>{title}</h2><p>{text}</p><Button onClick={action}>{label}</Button></div>;
}

const gigDetails: Record<string, { hours: number; about: string; requirements: string[] }> = {
  cafe: { hours: 6, about: "Take orders and run food during the weekend breakfast rush. Training and meals included.", requirements: ["BM + English", "Closed-toe shoes"] },
  usher: { hours: 8, about: "Welcome guests, check tickets and guide attendees to their seats at Sunway Convention.", requirements: ["Customer service", "Smart attire"] },
  tutor: { hours: 2, about: "Help a Form 4 student practise maths and review exam questions in an online session.", requirements: ["Form 4 maths", "Reliable internet"] },
  retail: { hours: 6, about: "Set up the pop-up stall, help shoppers and keep stock organised.", requirements: ["Retail", "Customer service"] },
  photo: { hours: 7, about: "Help the photographer set up equipment, organise shots and check in guests.", requirements: ["Events", "Teamwork"] },
  library: { hours: 4, about: "Count, label and organise books for the library’s inventory check.", requirements: ["Attention to detail"] },
  promoter: { hours: 8, about: "Introduce shoppers to the brand and help run product demonstrations.", requirements: ["BM + English", "Customer service"] },
  design: { hours: 5, about: "Create social media posts and adapt templates for a local brand.", requirements: ["Canva", "Remote work"] },
};

export const gigMoney = (amount: number) => `RM${amount.toFixed(2)}`;
type StudentGig = Gig & { job?: PublishedPosterJob };

export function useStudentGigs(includeCancelled = false): StudentGig[] {
  const jobs = useDemo(state => state.posterJobs);
  const suspended = useDemo(state => state.suspendedJobs);
  return useMemo(() => {
    const fromJob = (job: PublishedPosterJob, original?: Gig): StudentGig => ({
      id: job.id, title: job.title, company: "Kopi Corner", category: job.category,
      place: job.id === "cafe" && job.address === posterJobDefaults.address ? original?.place ?? job.address : job.address,
      date: posterDate(job.date, true), time: `${posterTime(job.startTime)} – ${posterTime(job.endTime)}`,
      pay: `RM${Number(job.hourlyRate)}/hr`, distance: original?.distance ?? "",
      tags: [...(original?.tags.filter(tag => !tag.endsWith(" spots")) ?? []), `${job.spots} ${job.spots === "1" ? "spot" : "spots"}`],
      job,
    });
    const cafe = jobs.find(job => job.id === "cafe");
    const published = jobs.filter(job => job.id !== "cafe" && (includeCancelled || !job.cancelled) && !suspended.includes(job.id)).reverse().map(job => fromJob(job));
    return [...published, ...gigs.flatMap(gig => {
      if (suspended.includes(gig.id)) return [];
      if (gig.id !== "cafe" || !cafe) return [gig];
      return includeCancelled || !cafe.cancelled ? [fromJob(cafe, gig)] : [];
    })];
  }, [jobs, suspended, includeCancelled]);
}

export function gigPay(gig: StudentGig) {
  if (gig.job) {
    const { hours, perWorker } = jobTotals(gig.job);
    return { duration: `${posterHours(hours)} ${hours === 1 ? "hour" : "hours"}`, total: perWorker };
  }
  const rate = Number(gig.pay.match(/[\d.]+/)?.[0] ?? 0);
  const hourly = gig.pay.endsWith("/hr");
  const hours = gigDetails[gig.id].hours;
  return { duration: hourly ? `${hours} hours` : "1 day", total: rate * (hourly ? hours : 1) };
}

export function GigDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  const gig = useStudentGigs().find(x => x.id === id);
  const studentApplications = useDemo(state => state.studentApplications);
  const pendingOffice = useDemo(state => state.studentInternational && state.officeAnswer !== "yes");
  const [saved, setSaved] = useState(false);
  if (!gig) return <NotFound />;
  const pay = gigPay(gig);
  const details = gigDetails[gig.id];
  const spots = gig.job?.spots ?? gig.tags.find(tag => tag.endsWith(" spots"))?.split(" ")[0];
  return <Shell><div className="detail-hero"><TopBar action={<button className="icon-button" aria-label={saved ? "Remove from saved gigs" : "Save gig"} aria-pressed={saved} onClick={() => setSaved(!saved)}><Star fill={saved ? "currentColor" : "none"} /></button>} /><div className="category-icon"><BriefcaseBusiness /></div><StatusChip>SSM-verified business</StatusChip><h1>{gig.title}</h1><p>{gig.company} · {gig.place}</p></div><Page className="detail-body">
    <div className="pay-line"><strong>{gig.pay}</strong><span>{pay.duration} · {gigMoney(pay.total)} total</span></div>
    <div className="facts"><div><CalendarDays /><small>When</small><b>{gig.date}</b></div><div><Clock3 /><small>Time</small><b>{gig.time}</b></div><div><MapPin /><small>Spots</small><b>{spots ? `${spots} open` : "Open"}</b></div></div>
    <h2>About the gig</h2><p>{gig.job?.description || details?.about || "No description provided."}</p>
    <h2>Requirements</h2><div className="chip-row"><Chip>Student ID verified</Chip>{details?.requirements.map(item => <Chip key={item}>{item}</Chip>)}</div>
    {gig.job && <PosterJobTotals job={gig.job} />}
    <div className="alert danger"><Flag />Never pay to apply. Report any gig that asks for a deposit.</div>
    <div className="sticky-action"><Button variant="secondary" onClick={() => nav("/report")} aria-label="Report"><Flag /></Button>{gig.job && studentApplications[gig.id] ? <Button onClick={() => nav("/student/my-gigs?tab=applied")}>View application</Button> : pendingOffice ? <Button disabled>Verification pending</Button> : <Button onClick={() => nav(`/student/apply/${gig.id}`)}>Apply now <ArrowRight /></Button>}</div>
    {pendingOffice && <div className="alert"><ShieldCheck />You can browse gigs, but you cannot apply until your university confirms your status.</div>}
  </Page></Shell>;
}

export function Apply() {
  const nav = useNavigate();
  const { id } = useParams();
  const { set, studentApplications } = useDemo();
  const [message, setMessage] = useState("");
  const gig = useStudentGigs().find(item => item.id === id);
  if (!gig) return <NotFound />;
  if (gig.job && studentApplications[gig.id]) return <Shell><Page><TopBar title="Application already sent" /><div className="summary-card"><h2>{gig.title}</h2><p>You’ve already applied for this gig.</p></div><Button onClick={() => nav("/student/my-gigs?tab=applied")}>View my gigs</Button></Page></Shell>;
  return <Shell><Page><TopBar title="Apply for this gig" /><div className="summary-card"><StatusChip>Verified</StatusChip><h2>{gig.title}</h2><p>{gig.date} · {gigMoney(gigPay(gig).total)} total</p></div><label className="field"><span>Short message</span><textarea value={message} maxLength={240} onChange={(e) => setMessage(e.target.value)} placeholder="Tell the poster why you’re a good fit." /><small>{message.length}/240</small></label><div className="alert"><ShieldCheck />Your verified student profile is included with this application.</div><Button disabled={message.trim().length < 10} onClick={() => { set({ applied: true, studentApplications: { ...useDemo.getState().studentApplications, [gig.id]: message.trim() } }); nav(`/student/application-sent/${gig.id}`); }}>Send application</Button></Page></Shell>;
}

export function ApplicationSent() {
  const nav = useNavigate();
  const { id } = useParams();
  const gig = useStudentGigs(true).find(item => item.id === id);
  if (!gig) return <Navigate to="/student/my-gigs?tab=applied" replace />;
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-ontheway.svg")} alt="Cil on the way" /><StatusChip type="warning">Application sent</StatusChip><h1>Your application is with {gig.company}.</h1><p>We’ll send you a notification when {gig.id === "cafe" ? "Mazin responds" : "the poster responds"}.</p><Button onClick={() => nav("/student/my-gigs?tab=applied")}>View my gigs</Button><Button variant="tertiary" onClick={() => nav("/student/home")}>Back to home</Button></Page></Shell>;
}

export function MyGigs() {
  const nav = useNavigate();
  const { applied, completed, studentApplications, applicantStatuses } = useDemo();
  const { search } = useLocation();
  const [tab, setTab] = useState(new URLSearchParams(search).get("tab") === "applied" ? "Applied" : completed ? "Done" : "Upcoming");
  const appliedGigs = useStudentGigs(true).filter(gig => studentApplications[gig.id]);
  return <Shell nav="student"><Page><TopBar title="My gigs" /><div className="segments">{["Applied", "Upcoming", "Done"].map(x => <button key={x} className={tab === x ? "active" : ""} aria-pressed={tab === x} onClick={() => setTab(x)}>{x}</button>)}</div>
    {tab === "Applied" && (appliedGigs.length ? appliedGigs.map(gig => {
      const status = gig.job ? applicantStatuses[posterApplicantKey(gig.id, "aisyah-rahman")] : undefined;
      return <div key={gig.id} className="summary-card"><StatusChip type={gig.job?.cancelled || status === "declined" ? "danger" : status ? "verified" : "warning"}>{gig.job?.cancelled ? "Job cancelled" : status === "paid" ? "Payment released" : status === "approved" ? "Approved" : status === "declined" ? "Declined" : "Awaiting response"}</StatusChip><h2>{gig.title}</h2><p>Your application is with {gig.company}.</p>{gig.id === "cafe" && <Button variant="secondary" onClick={() => nav("/state/application-declined")}>Preview declined</Button>}</div>;
    }) : <Empty title="No applications yet" text="The gigs you apply for will appear here." action={() => nav("/student/home")} label="Browse gigs" />)}
    {tab === "Upcoming" && <button className="gig-card" onClick={() => nav("/student/gig-day")}><div><StatusChip>Confirmed</StatusChip><h3>Weekend café crew</h3><p>Wed 18 Nov · 8:00am – 2:00pm</p><span><MapPin /> Kopi Corner, SS15</span></div><ChevronRight /></button>}
    {tab === "Done" && (completed ? <button className="gig-card" onClick={() => nav("/student/payment-released")}><div><StatusChip>Completed</StatusChip><h3>Weekend café crew</h3><p>Payment released · RM96.00</p></div><ChevronRight /></button> : <Empty title="No completed gigs yet" text="Your completed work will appear here." action={() => setTab("Upcoming")} label="View upcoming" />)}
    {applied && <button className="text-link centre" onClick={() => nav("/state/cancel-gig")}>Cancel an upcoming gig</button>}
  </Page></Shell>;
}

export function GigDay() {
  const nav = useNavigate();
  const { set } = useDemo();
  const [checked, setChecked] = useState(false);
  return <Shell><Page><TopBar title="Gig day" /><img className="state-mascot" src={A("/02-mascot/cil-ontheway.svg")} alt="" /><StatusChip type={checked ? "verified" : "warning"}>{checked ? "Checked in" : "Starts in 45 minutes"}</StatusChip><h1>Weekend café crew</h1><p>Kopi Corner · 5 Jalan Universiti PJS 11, Petaling Jaya</p><div className="timeline"><div className="done"><Check />Booking confirmed</div><div className={checked ? "done" : ""}><Clock3 />Check in with poster QR</div><div><CircleDollarSign />Complete gig and get paid</div></div>{!checked ? <Button onClick={() => setChecked(true)}>Scan QR to check in</Button> : <Button onClick={() => { set({ completed: true }); nav("/student/payment-released"); }}>Mark gig complete</Button>}<Button variant="secondary" onClick={() => nav("/state/share-shift")}>Share my shift</Button></Page></Shell>;
}

export function PaymentReleased() {
  const nav = useNavigate();
  const { set } = useDemo();
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-paid.svg")} alt="Cil with payment" /><StatusChip>Payment released</StatusChip><h1>RM96.00 is in your wallet.</h1><MoneyLabel /><p>Kopi Corner confirmed your completed gig.</p><div className="rating"><button><Star /></button><button><Star /></button><button><Star /></button><button><Star /></button><button><Star /></button></div><Button onClick={() => { set({ paid: true }); nav("/student/wallet"); }}>Submit rating</Button></Page></Shell>;
}

export function Wallet() {
  const nav = useNavigate();
  const [sheet, setSheet] = useState(false);
  return <Shell nav="student"><Page><div className="page-heading"><h1>Wallet</h1><button className="icon-button" onClick={() => nav("/state/payout-account")}><Settings /></button></div><section className="balance-card"><div><p>Available balance</p><h2>RM 948.50</h2><span><Clock3 /> RM320.00 releases after check-out</span></div><img src={A("/02-mascot/cil-paid.svg")} alt="" /><Button variant="secondary" onClick={() => setSheet(true)}>Withdraw</Button></section><MoneyLabel />
    <div className="segments"><button>Daily</button><button className="active">Weekly</button><button>Monthly</button></div><section className="chart-card"><p>This week</p><h2>RM826</h2><div className="bars">{[62,96,40,128,84,240,176].map((v,i) => <div><i style={{height:`${Math.max(28,v/1.8)}px`}} className={i===5?"active":""}/><span>{"MTWTFSS"[i]}</span></div>)}</div></section>
    <div className="section-title"><h2>Recent</h2><button onClick={() => nav("/state/transactions")}>See all</button></div>{[["Kopi Corner","Sat · 6 hrs","+RM96.00"],["Sunway Convention","Sun · 1 day","+RM120.00"],["To Maybank ··4021","Mon","−RM300.00"]].map(x => <button className="list-row" onClick={() => nav("/state/transaction")}><WalletCards /><span><strong>{x[0]}</strong><small>{x[1]}</small></span><b>{x[2]}</b></button>)}
    {sheet && <div className="sheet-scrim"><section className="bottom-sheet"><div className="sheet-handle" /><div className="sheet-title"><h2>Withdraw funds</h2><button onClick={() => setSheet(false)}><X /></button></div><FormField label="Amount" defaultValue="100.00" /><p>To Maybank account ending 4021</p><Button onClick={() => { setSheet(false); nav("/state/withdraw-success"); }}>Confirm withdrawal</Button><button className="text-link centre" onClick={() => nav("/state/withdraw-failed")}>Preview failed state</button></section></div>}
  </Page></Shell>;
}

export function Profile() {
  const nav = useNavigate();
  const { skills } = useDemo();
  return <Shell nav="student"><Page><div className="page-heading"><h1>Profile</h1><button className="icon-button" onClick={() => nav("/state/settings")}><Settings /></button></div><div className="profile-head"><div className="avatar">AR<span><Check /></span></div><h2>Muhammad Hafiy</h2><p>BSc Software Engineering · Taylor’s University</p><Button variant="secondary" onClick={() => nav("/student/profile/edit")}>Edit profile</Button></div><div className="stats"><div><b>New</b><small>Rating</small></div><div><b>0</b><small>Gigs</small></div><div><b>—</b><small>On time</small></div></div><div className="section-title"><h2>Skills</h2><button onClick={() => nav("/student/profile/edit")}>Edit</button></div><div className="chip-row">{skills.map(x => <Chip key={x}>{x}</Chip>)}</div><button className="ai-card" onClick={() => nav("/student/profile/ai-helper")}><Sparkles /><span><strong>Build my profile with AI</strong><small>Turn your experience into a clear profile.</small></span><ChevronRight /></button>{[["Verification · student ID","/verify/student"],["My applications","/student/my-gigs"],["Reviews","/state/reviews"]].map(x => <button className="settings-row" onClick={() => nav(x[1])}><span>{x[0]}</span><ChevronRight /></button>)}<button className="settings-row danger-text" onClick={() => nav("/")}><span>Log out</span><ChevronRight /></button></Page></Shell>;
}

export function EditProfile() {
  const nav = useNavigate();
  const { skills, set } = useDemo();
  const options = ["Barista","Canva","Customer service","Tutoring","Events","Retail"];
  const [selected, setSelected] = useState(skills);
  return <Shell><Page><TopBar title="Edit profile" /><button className="photo-upload"><Camera /><span>Add photo</span></button><FormField label="Full name" defaultValue="Muhammad Hafiy" /><FormField label="Phone number" defaultValue="+60 12 345 6789" /><label className="field"><span>About me</span><textarea defaultValue="Friendly software engineering student who enjoys customer-facing work." /></label><h2>Skills</h2><div className="chip-row">{options.map(x => <Chip active={selected.includes(x)} onClick={() => setSelected(selected.includes(x) ? selected.filter(y=>y!==x) : [...selected,x])}>{x}</Chip>)}</div><Button onClick={() => { set({skills:selected}); nav("/student/profile"); }}>Save changes</Button></Page></Shell>;
}

export function AIHelper() {
  const nav = useNavigate();
  const { set } = useDemo();
  const [messages, setMessages] = useState(["What work or volunteering have you enjoyed?"]);
  const [text, setText] = useState("");
  const send = () => { if (!text) return; setMessages([...messages, text, "That sounds useful. I’ve drafted a friendly profile highlighting customer service, Canva and teamwork."]); setText(""); };
  return <Shell><Page className="chat-page"><TopBar title="AI profile helper" /><div className="alert"><Sparkles />This helper uses mock responses. Do not enter sensitive details.</div><div className="chat">{messages.map((m,i)=><div className={i%2 ? "bubble user" : "bubble"}>{m}</div>)}</div><div className="suggestion-card"><StatusChip type="open">Suggested profile</StatusChip><h2>Friendly, reliable and ready to help</h2><p>Software engineering student with café service, Canva and team experience.</p><div className="chip-row"><Chip>Barista</Chip><Chip>Canva</Chip><Chip>Customer service</Chip></div><Button onClick={() => {set({skills:["Barista","Canva","Customer service"]});nav("/student/profile");}}>Use this profile</Button></div><div className="quick-row"><Chip onClick={()=>setText("Add more skills")}>Add more skills</Chip><Chip onClick={()=>setText("Make it friendlier")}>Friendlier</Chip></div><div className="chat-input"><input value={text} onChange={e=>setText(e.target.value)} placeholder="Type a message" aria-label="Message" /><button onClick={send} aria-label="Send"><ArrowRight /></button></div></Page></Shell>;
}

export function StudentMap() {
  const nav = useNavigate();
  const catalog = useStudentGigs();
  const cards = catalog.filter((gig, index) => gig.job || index === 0);
  return <Shell nav="student"><div className="map-screen"><div className="map-top"><div className="search"><Search /><input placeholder="Search this area" aria-label="Search this area" /></div><button className="filter-button" aria-label="Filters"><SlidersHorizontal /></button></div><div className="map-art"><span className="road r1"/><span className="road r2"/><span className="road r3"/>{catalog.slice(0, 5).map((gig, i) => <button key={gig.id} aria-label={`${gig.title}, ${gig.pay}`} style={{left:`${15+i*15}%`,top:`${22+(i%3)*18}%`}} onClick={() => nav(`/student/gig/${gig.id}`)}>RM{gig.pay.match(/[\d.]+/)?.[0]}</button>)}</div>
    <div className="absolute inset-x-4 bottom-[92px] flex gap-3 overflow-x-auto snap-x snap-mandatory p-1" aria-label="Gigs on the map">{cards.map(gig => <button key={gig.id} className="map-card !static min-h-11 min-w-full snap-start" onClick={() => nav(`/student/gig/${gig.id}`)}><strong className="min-w-0 break-words">{gig.title}</strong><span>{gig.company}{gig.distance ? ` · ${gig.distance}` : ""}{gig.job && gig.id !== "cafe" ? <><br />{gig.date}<br />{gig.time}</> : null}</span><b>{gig.pay}</b></button>)}</div>
  </div></Shell>;
}

export function Notifications() {
  const nav=useNavigate();
  return <Shell><Page><TopBar title="Notifications" />{[["Application update","Kopi Corner viewed your application.","/student/my-gigs"],["Gig reminder","Weekend café crew starts tomorrow.","/student/gig-day"],["Payment released","RM96.00 is now in your wallet.","/student/wallet"]].map(x=><button className="list-row" onClick={()=>nav(x[2])}><Bell/><span><strong>{x[0]}</strong><small>{x[1]}</small></span><ChevronRight/></button>)}</Page></Shell>;
}

export function PosterHome() {
  const nav = useNavigate();
  const { posterJobs, applicantStatuses, studentApplications } = useDemo();
  const [tab, setTab] = useState("Active");
  const jobs = tab === "Drafts" ? [] : posterJobs.filter(job => job.cancelled === (tab === "Past"));
  const pending = applicants.filter(applicant => !applicantStatuses[applicant.id]).length;
  const heldTotal = posterJobs.reduce((sum, job) => sum + posterCandidates(job.id, studentApplications).filter(person => applicantStatuses[posterApplicantKey(job.id, person.id)] === "approved").length * Math.round(jobTotals(job).perWorker * 110) / 100, 0);
  return <Shell nav="poster"><Page>
    <div className="home-head"><div><p>Good morning</p><h1>Kopi Corner</h1><StatusChip>SSM verified</StatusChip></div><div className="head-actions"><button className="icon-button" aria-label="Messages" onClick={() => nav("/chats")}><MessageCircle/></button><button className="icon-button" aria-label="Poster profile" onClick={() => nav("/poster/profile")}><Settings/></button></div></div>
    <section className="poster-hero"><p>Hire trusted students</p><h2>Post a clear gig in a few minutes.</h2><Button variant="accent" onClick={() => nav("/poster/post-job/1")}>Post a job</Button></section>
    <div className="stats"><div><b>{posterJobs.filter(job => !job.cancelled).length}</b><small>Open jobs</small></div><div><b>{pending}</b><small>Applicants</small></div><div><b>{gigMoney(heldTotal)}</b><small>Held</small></div></div><MoneyLabel/>
    <div className="segments">{["Active", "Drafts", "Past"].map(item => <button key={item} className={tab === item ? "active" : ""} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</div>
    {jobs.map(job => <button key={job.id} className="poster-job-card" onClick={() => nav(posterJobPath(job.id))}>
      <div><StatusChip type={job.cancelled ? "danger" : "open"}>{job.cancelled ? "Cancelled" : "Open"}</StatusChip><h2>{job.title}</h2><p>{posterDate(job.date)} · {posterTime(job.startTime)} – {posterTime(job.endTime)}</p></div>
      <div className="applicant-count"><b>{posterCandidates(job.id, studentApplications).length}</b><small>Applicants</small></div>
    </button>)}
    {!jobs.length && <p>{tab === "Drafts" ? "No saved job drafts." : `No ${tab.toLowerCase()} jobs yet.`}</p>}
    <button className="choice-card" onClick={() => nav("/poster/applicants")}><span className="choice-icon"><UserRound/></span><span><strong>Review applicants</strong><small>{pending} {pending === 1 ? "person is" : "people are"} waiting for your response.</small></span><ChevronRight/></button>
  </Page></Shell>;
}

export const posterJobPath = (id: string) => id === "cafe" ? "/poster/job" : `/poster/job/${id}`;
export const posterApplicantKey = (job: string, applicant: string) => job === "cafe" ? applicant : `${job}:${applicant}`;
export const posterCandidates = (job: string, applications: Record<string, string>) => job === "cafe" ? applicants : applications[job] ? applicants.filter(applicant => applicant.id === "aisyah-rahman") : [];
export const posterApplicantQuery = (job: string) => job === "cafe" ? "" : `?job=${encodeURIComponent(job)}`;
export const posterDate = (value: string, full = false) => new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: full ? "numeric" : undefined });
const timeMinutes = (value: string) => {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
};
export const posterTime = (value: string) => {
  const [hour, minute] = value.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")}${hour < 12 ? "am" : "pm"}`;
};
export const posterHours = (hours: number) => Number(hours.toFixed(4));

export function jobTotals(job: PosterJobDraft) {
  const minutes = job.startTime && job.endTime ? (timeMinutes(job.endTime) - timeMinutes(job.startTime) + 1440) % 1440 : 0;
  const hours = minutes / 60;
  const rate = Math.max(0, Number(job.hourlyRate) || 0);
  const spots = Math.max(0, Math.trunc(Number(job.spots) || 0));
  const workersCents = Math.round(rate * hours * spots * 100);
  const feeCents = Math.round(workersCents / 10);
  return { rate, hours, spots, perWorker: Math.round(rate * hours * 100) / 100, workers: workersCents / 100, fee: feeCents / 100, total: (workersCents + feeCents) / 100 };
}

export function PosterJobTotals({ job }: { job: PosterJobDraft }) {
  const totals = jobTotals(job);
  return <div className="price-card">
    <p>Worker pay <b>{gigMoney(totals.rate)} × {posterHours(totals.hours)} hrs × {totals.spots} {totals.spots === 1 ? "spot" : "spots"}</b><strong>{gigMoney(totals.workers)}</strong></p>
    <p>Platform fee · 10%<strong>{gigMoney(totals.fee)}</strong></p><hr/>
    <p>Total held<strong>{gigMoney(totals.total)}</strong></p>
  </div>;
}

export function PostJob() {
  const { id, step = "1" } = useParams();
  const { draftJob, posterJobs } = useDemo();
  const existing = posterJobs.find(job => job.id === id);
  if (id && (!existing || existing.cancelled)) return <Navigate to="/poster/home" replace />;
  return <PostJobWizard key={id ?? "draft"} id={id} step={["1", "2", "3"].includes(step) ? Number(step) : 1} initialDraft={existing ?? draftJob} />;
}

function PostJobWizard({ id, step, initialDraft }: { id?: string; step: number; initialDraft: PosterJobDraft }) {
  const nav = useNavigate();
  const [draft, setDraft] = useState(initialDraft);
  const [hoursInput, setHoursInput] = useState<string | null>(null);
  const [error, setError] = useState("");
  const path = id ? `/poster/job/${id}/edit` : "/poster/post-job";
  const totals = jobTotals(draft);
  const update = (patch: Partial<PosterJobDraft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    setError("");
    if (!id) useDemo.getState().set({ draftJob: next });
  };
  const changeHours = (value: string) => {
    setHoursInput(value);
    const minutes = Math.round(Number(value) * 60);
    if (!draft.startTime || minutes < 1 || minutes >= 1440) return;
    const end = (timeMinutes(draft.startTime) + minutes) % 1440;
    update({ endTime: `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}` });
  };
  const next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.title.trim()) { if (step !== 1) nav(`${path}/1`); setError("Enter a job title."); return; }
    if (step >= 2 && (!draft.date || !draft.startTime || !draft.endTime || !draft.address.trim() || !totals.hours)) {
      if (step !== 2) nav(`${path}/2`);
      setError(!draft.address.trim() ? "Enter an address." : "Enter a date and two different shift times.");
      return;
    }
    if (step < 3) { setHoursInput(null); nav(`${path}/${step + 1}`); return; }
    const state = useDemo.getState();
    const jobId = id ?? crypto.randomUUID();
    const record = { ...draft, title: draft.title.trim(), address: draft.address.trim(), id: jobId, cancelled: false };
    state.set(id
      ? { posterJobs: state.posterJobs.map(job => job.id === id ? record : job) }
      : { posterJobs: [...state.posterJobs, record], draftJob: posterJobDefaults });
    nav(posterJobPath(jobId));
  };
  return <Shell><Page><TopBar title={id ? "Edit job" : "Post a job"} />
    <div className="stepper">{[1, 2, 3].map(n => <i key={n} aria-current={n === step ? "step" : undefined} className={n <= step ? "active" : ""}>{n}</i>)}</div>
    <form className="form-stack" onSubmit={next}>
      {step === 1 && <><h1>Start with the basics</h1><FormField label="Job title" required value={draft.title} onChange={e => update({ title: e.target.value })} />
        <section><h3>Job length</h3><div className="chip-row"><button type="button" className="chip active" aria-pressed="true">Short-term</button><button type="button" className="chip" disabled>Long-term · Coming soon</button></div></section>
        <section><h3>Category</h3><div className="chip-row">{["Food & retail", "Events", "Tutoring", "Other"].map(category => <button key={category} type="button" className={`chip${draft.category === category ? " active" : ""}`} aria-pressed={draft.category === category} onClick={() => update({ category })}>{category}</button>)}</div></section>
        <label className="field"><span>Description</span><textarea maxLength={500} aria-describedby="poster-description-count" value={draft.description} onChange={e => update({ description: e.target.value })} /><span id="poster-description-count">{draft.description.length}/500 characters</span></label>
      </>}
      {step === 2 && <><h1>When and where?</h1>
        <FormField label="Date" type="date" required value={draft.date} onChange={e => update({ date: e.target.value })} />
        <FormField label="Start time" type="time" required value={draft.startTime} onChange={e => update({ startTime: e.target.value })} />
        <FormField label="End time" type="time" required value={draft.endTime} onChange={e => update({ endTime: e.target.value })} />
        <FormField label="Address" required value={draft.address} onChange={e => update({ address: e.target.value })} />
      </>}
      {step === 3 && <><h1>Pay and review</h1>
        <FormField label="Hourly pay" type="number" min="0.01" step="0.01" required value={draft.hourlyRate} onChange={e => update({ hourlyRate: e.target.value })} />
        <FormField label="Hours" type="number" min="0.0167" max="23.9833" step="any" required value={hoursInput ?? posterHours(totals.hours)} onChange={e => changeHours(e.target.value)} onBlur={() => { if (hoursInput && Number(hoursInput) >= 0.0167 && Number(hoursInput) <= 23.9833) setHoursInput(null); }} aria-describedby="poster-hours-note" />
        <p id="poster-hours-note" className="mb-0 text-sm">Calculated from the shift times. Editing hours adjusts the end time.</p>
        <FormField label="Number of spots" type="number" min="1" step="1" required value={draft.spots} onChange={e => update({ spots: e.target.value })} />
        {draft.startTime && draft.endTime && <p className="mb-0">{posterTime(draft.startTime)} – {posterTime(draft.endTime)}</p>}
        <div><PosterJobTotals job={draft} /><MoneyLabel/></div>
      </>}
      {error && <p className="danger-text mb-0" role="alert">{error}</p>}
      <Button type="submit">{step === 3 ? (id ? "Save changes" : "Pay and publish") : "Continue"}</Button>
    </form>
  </Page></Shell>;
}

export function PosterJob() {
  const nav = useNavigate();
  const { id = "cafe" } = useParams();
  const { posterJobs, studentApplications, set } = useDemo();
  const [confirm, setConfirm] = useState(false);
  const job = posterJobs.find(item => item.id === id);
  if (!job) return <NotFound />;
  const totals = jobTotals(job);
  return <Shell><Page><TopBar title="Job page" /><StatusChip type={job.cancelled ? "danger" : "open"}>{job.cancelled ? "Cancelled" : "Open"}</StatusChip><h1>{job.title}</h1><p>Kopi Corner · {posterDate(job.date, true)}</p>
    <div className="facts"><div><Clock3/><small>Time</small><b>{posterTime(job.startTime)} – {posterTime(job.endTime)}</b></div><div><UserRound/><small>Spots</small><b>{job.spots}</b></div><div><CircleDollarSign/><small>Worker</small><b>{gigMoney(totals.perWorker)}</b></div></div>
    <PosterJobTotals job={job} /><MoneyLabel/>
    <Button onClick={() => nav(`/poster/applicants${posterApplicantQuery(id)}`)}>{id === "cafe" ? `View ${posterCandidates(id, studentApplications).length} applicants` : "View applicants"}</Button>
    {!job.cancelled && <><Button variant="secondary" onClick={() => nav(`/poster/job/${id}/edit/1`)}>Edit job</Button><Button variant="danger" onClick={() => setConfirm(true)}>Cancel job</Button></>}
    {confirm && <PosterCancelDialog onClose={() => setConfirm(false)} onCancel={() => {
      set({ posterJobs: posterJobs.map(item => item.id === id ? { ...item, cancelled: true } : item) });
      setConfirm(false);
      nav("/poster/home");
    }} />}
  </Page></Shell>;
}

function PosterCancelDialog({ onClose, onCancel }: { onClose: () => void; onCancel: () => void }) {
  return <div className="dialog-scrim"><div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="poster-cancel-title" onKeyDown={event => {
    if (event.key === "Escape") onClose();
    if (event.key === "Tab") {
      const buttons = [...event.currentTarget.querySelectorAll("button")];
      if (event.shiftKey && document.activeElement === buttons[0] || !event.shiftKey && document.activeElement === buttons[1]) {
        event.preventDefault();
        buttons[event.shiftKey ? 1 : 0].focus();
      }
    }
  }}><AlertCircle/><h2 id="poster-cancel-title">Cancel this job?</h2><p>Applicants will be notified. This cannot be undone.</p><Button variant="danger" onClick={onCancel}>Cancel job</Button><Button variant="secondary" autoFocus onClick={onClose}>Keep job</Button></div></div>;
}

export function Applicants() {
  const nav = useNavigate();
  const { search } = useLocation();
  const { posterJobs, applicantStatuses, studentApplications } = useDemo();
  const [empty, setEmpty] = useState(false);
  const [tab, setTab] = useState("New");
  const jobId = new URLSearchParams(search).get("job") ?? "cafe";
  const job = posterJobs.find(item => item.id === jobId);
  if (!job) return <NotFound />;
  const candidates = posterCandidates(jobId, studentApplications);
  const newCount = candidates.filter(applicant => !applicantStatuses[posterApplicantKey(jobId, applicant.id)]).length;
  const visible = candidates.filter(applicant => {
    const status = applicantStatuses[posterApplicantKey(jobId, applicant.id)];
    return tab === "New" ? !status : tab === "Approved" ? status === "approved" || status === "paid" : status === "declined";
  });
  return <Shell nav="poster"><Page><TopBar title="Applicants" />
    {jobId !== "cafe" && <h1>{job.title}</h1>}
    <div className="segments">{["New", "Approved", "Declined"].map(item => <button key={item} className={tab === item ? "active" : ""} aria-pressed={tab === item} onClick={() => setTab(item)}>{item === "New" ? `New · ${newCount}` : item}</button>)}</div>
    {empty ? <Empty title="No applicants yet" text="Share the job to reach more verified students." action={() => setEmpty(false)} label="Show sample applicants" />
      : visible.length ? visible.map(applicant => <button key={applicant.id} className="applicant-row" onClick={() => nav(`/poster/applicant/${applicant.id}${posterApplicantQuery(jobId)}`)}><div className="avatar small">{applicant.name.split(" ").map(part => part[0]).join("")}</div><span><strong>{applicant.name}</strong><small>{applicant.university} · {applicant.skills.slice(0, 2).join(", ")}</small></span><ChevronRight/></button>)
      : <Empty title={tab === "New" ? "No new applicants yet" : `No ${tab.toLowerCase()} applicants yet`} text="Applicants for this job will appear here." action={() => nav(posterJobPath(jobId))} label="Back to job" />}
    {jobId === "cafe" && <button className="text-link centre" onClick={() => setEmpty(true)}>Preview empty state</button>}
  </Page></Shell>;
}

export function ApplicantProfile() {
  const { id = "" } = useParams();
  const { search } = useLocation();
  const jobId = new URLSearchParams(search).get("job") ?? "cafe";
  return <PosterApplicant key={posterApplicantKey(jobId, id)} id={id} jobId={jobId} />;
}

function PosterApplicant({ id, jobId }: { id: string; jobId: string }) {
  const nav = useNavigate();
  const { applicantStatuses, applicantRatings, posterJobs, studentApplications, set } = useDemo();
  const [rating, setRating] = useState(0);
  const applicant = posterCandidates(jobId, studentApplications).find(item => item.id === id);
  const job = posterJobs.find(item => item.id === jobId);
  if (!job) return <NotFound />;
  if (!applicant) return <Navigate to={`/poster/applicants${posterApplicantQuery(jobId)}`} replace />;
  const key = posterApplicantKey(jobId, id);
  const status = applicantStatuses[key];
  const savedRating = applicantRatings[key];
  const setStatus = (next: "approved" | "declined" | "paid") => set({ applicantStatuses: { ...applicantStatuses, [key]: next } });
  return <Shell><Page><TopBar title="Applicant" /><div className="profile-head"><div className="avatar">{applicant.name.split(" ").map(part => part[0]).join("")}<span><Check/></span></div><h1>{applicant.name}</h1><p>{applicant.university}</p><StatusChip>Student ID verified</StatusChip></div>
    <h2>About</h2><p>{applicant.about}</p><div className="chip-row">{applicant.skills.map(skill => <Chip key={skill}>{skill}</Chip>)}</div>
    {id === "aisyah-rahman" && studentApplications[jobId] && <div className="summary-card"><h2>Application for {job.title}</h2><p>{studentApplications[jobId]}</p></div>}
    {status === "paid" ? <>
      <div className="alert verified"><CheckCircle2/>{gigMoney(jobTotals(job).perWorker)} released to {applicant.name.split(" ")[0]}.</div><MoneyLabel/>
      {savedRating ? <div className="alert verified" role="status"><CheckCircle2/>Rating saved: {savedRating} out of 5 stars.</div> : <Button onClick={() => nav(`/poster/rate/${jobId}/${id}`)}>Rate {applicant.name.split(" ")[0]}</Button>}
    </> : status === "declined" ? <div className="alert"><AlertCircle/>This applicant was declined.</div>
      : status === "cancelled" ? <div className="alert"><AlertCircle/>{applicant.name.split(" ")[0]} cancelled the booking. Your spot is open to new applicants and you were refunded in full.</div>
      : status === "poster-cancelled" ? <div className="alert"><AlertCircle/>You cancelled this booking. The refund was sent to your payment method.</div>
      : job.cancelled ? <div className="alert"><AlertCircle/>This job was cancelled.</div>
      : status === "approved" ? <><div className="alert verified"><CheckCircle2/>Worker confirmed for {posterDate(job.date)}.</div><Button onClick={() => nav(`/poster/booking/${jobId}/${id}`)}>Booking details</Button><Button variant="secondary" onClick={() => nav(`/poster/review/${jobId}/${id}`)}>Review completed work</Button></>
      : <><Button onClick={() => { set({ applicantStatuses: { ...applicantStatuses, [key]: "approved" } }); nav(`/poster/booking/${jobId}/${id}`); }}>Accept and pay {gigMoney(Math.round(jobTotals(job).perWorker * 110) / 100)}</Button><MoneyLabel/><Button variant="secondary" onClick={() => setStatus("declined")}>Decline</Button></>}
    {!status && !job.cancelled && <button className="text-link centre" onClick={() => nav(`/poster/payment-failed/${jobId}/${id}`)}>Preview payment failed</button>}
  </Page></Shell>;
}

export function PosterProfile() {
  const nav=useNavigate();
  return <Shell nav="poster"><Page><TopBar title="Profile"/><div className="profile-head"><div className="avatar">{useDemo.getState().posterName.split(" ").map(w=>w[0]).join("")}<span><Check/></span></div><h1>{useDemo.getState().posterName}</h1><p>Kopi Corner · SSM verified</p></div>{[["My jobs","/poster/home"],["Messages","/chats"],["Reviews","/reviews"],["Business verification","/verify/poster"],["Payment method","/payout"],["Settings","/settings"]].map(x=><button key={x[0]} className="settings-row" onClick={()=>nav(x[1])}><span>{x[0]}</span><ChevronRight/></button>)}<button className="settings-row danger-text" onClick={()=>nav("/")}><span>Log out</span><ChevronRight/></button></Page></Shell>;
}

export function AdminLogin() {
  const nav=useNavigate(); const [lost,setLost]=useState(false);
  const set = useDemo((state) => state.set);
  return <Shell admin><div className="admin-auth"><img src={A("/01-logo/gigconnect-wordmark-color.svg")}/><div className="admin-card"><p className="eyebrow">Admin access</p><h1>{lost?"Recover access":"Two-factor authentication"}</h1><p>{lost?"Enter your recovery code to continue.":"Enter the 6-digit code from your authenticator app."}</p><FormField label={lost?"Recovery code":"Authentication code"} placeholder={lost?"XXXX-XXXX":"000000"} maxLength={lost?9:6}/><Button onClick={()=>{set({ adminAuthenticated: true });nav("/admin");}}>Continue</Button><button className="text-link centre" onClick={()=>setLost(!lost)}>{lost?"Use authenticator":"Lost authenticator?"}</button></div></div></Shell>;
}

export function AdminDashboard() {
  const nav=useNavigate(); const {resolved}=useDemo(); const [search,setSearch]=useState(""); const [tab,setTab]=useState("All");
  const rows=queues.filter(x=>(tab==="Resolved"?x.status==="Resolved"||resolved.includes(x.id):!resolved.includes(x.id))&&(x.id+x.name+x.type).toLowerCase().includes(search.toLowerCase()));
  return <Shell admin><div className="admin-layout"><AdminNav/><main className="admin-main"><div className="admin-heading"><div><p className="eyebrow">Operations</p><h1>Review queue</h1></div><Button onClick={()=>nav("/state/admin-preview")}>Preview notification</Button></div><div className="admin-stats">{["8 verifications","3 disputes","2 payment holds","5 support"].map(x=><div><b>{x.split(" ")[0]}</b><span>{x.substring(x.indexOf(" ")+1)}</span></div>)}</div><div className="admin-toolbar"><div className="segments"><button className={tab==="All"?"active":""} onClick={()=>setTab("All")}>All</button><button className={tab==="Resolved"?"active":""} onClick={()=>setTab("Resolved")}>Resolved</button></div><div className="search"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search queues"/></div></div><div className="admin-table"><div className="table-head"><span>ID</span><span>Queue</span><span>Subject</span><span>Status</span><span/></div>{rows.map(x=><button onClick={()=>nav(`/admin/queue/${x.id}`)}><b>{x.id}</b><span>{x.type}</span><span>{x.name}</span><StatusChip type={x.status==="Resolved"?"verified":"open"}>{resolved.includes(x.id)?"Resolved":x.status}</StatusChip><ChevronRight/></button>)}</div></main></div></Shell>;
}

function AdminNav(){
  const nav=useNavigate();
  const set = useDemo((state) => state.set);
  return <aside className="admin-nav"><img src={A("/01-logo/gigconnect-wordmark-reversed.svg")}/><nav><button className="active" onClick={()=>nav("/admin")}><BriefcaseBusiness/>Dashboard</button><button onClick={()=>nav("/state/admin-users")}><UserRound/>Users</button><button onClick={()=>nav("/state/admin-jobs")}><CalendarDays/>Jobs</button><button onClick={()=>nav("/state/admin-settings")}><Settings/>Settings</button></nav><button onClick={()=>{set({ adminAuthenticated: false });nav("/");}}><ArrowRight/>Sign out</button></aside>;
}

export function AdminDetail() {
  const nav=useNavigate(); const {id=""}=useParams(); const {resolve}=useDemo(); const row=queues.find(x=>x.id===id)||queues[0]; const [reject,setReject]=useState(false);
  return <Shell admin><div className="admin-layout"><AdminNav/><main className="admin-main"><button className="text-link" onClick={()=>nav("/admin")}>Back to queue</button><div className="admin-heading"><div><p className="eyebrow">{row.type} · {row.id}</p><h1>{row.name}</h1></div><StatusChip type="open">Open</StatusChip></div><div className="detail-grid"><section className="admin-card"><h2>Review details</h2><dl><dt>Submitted</dt><dd>Wed 18 Nov 2026 · 9:42am</dd><dt>Account</dt><dd>Verified email · Taylor’s University</dd><dt>Risk signals</dt><dd>None detected</dd><dt>Notes</dt><dd>Sample evidence and records for prototype review.</dd></dl></section><aside className="admin-card"><h2>Actions</h2><Button onClick={()=>{resolve(id);nav("/admin");}}>Approve and resolve</Button><Button variant="danger" onClick={()=>setReject(true)}>Reject with reason</Button><Button variant="secondary" onClick={()=>nav("/state/admin-preview")}>Preview notification</Button></aside></div>{reject&&<div className="dialog-scrim"><div className="dialog"><AlertCircle/><h2>Reject this case?</h2><label className="field"><span>Reason</span><textarea placeholder="Add a clear reason and next step."/></label><Button variant="danger" onClick={()=>{resolve(id);nav("/admin");}}>Reject and notify</Button><Button variant="secondary" onClick={()=>setReject(false)}>Cancel</Button></div></div>}</main></div></Shell>;
}

export function InternationalOffice() {
  const { studentName, studentInternational, set } = useDemo(); const [used,setUsed]=useState(false); const [answer,setAnswer]=useState("");
  const person = studentInternational && studentName ? studentName : "Alif Faisal";
  return <Shell><Page><img className="inline-logo" src={A("/01-logo/gigconnect-wordmark-color.svg")} alt="GigConnect" />{used?<div className="success-state"><CheckCircle2/><h1>Thank you</h1><p>Your response has been recorded. This one-time link has now been used.</p><StatusChip>{answer==="yes"?"Confirmation recorded":"Unable to confirm"}</StatusChip></div>:<><p className="eyebrow">University confirmation</p><h1>Can this student take part-time work?</h1><div className="summary-card"><strong>{person}</strong><p>Taylor’s University · International student</p></div><p>Confirm the university’s current record only. GigConnect manages the remaining review steps.</p><Button onClick={()=>{setAnswer("yes");setUsed(true);if(studentInternational)set({officeAnswer:"yes"});}}>Yes, confirm</Button><Button variant="secondary" onClick={()=>{setAnswer("no");setUsed(true);if(studentInternational)set({officeAnswer:"no"});}}>No, cannot confirm</Button></>}</Page></Shell>;
}

const stateCopy: Record<string,[string,string,string]> = {
  "poster-verified":["You’re verified","Your identity is verified. You can now post your first job.","/poster/post-job/1"],
  "poster-verification-failed":["We couldn’t verify your identity","Your selfie did not match the photo on your ID. You have 2 of 3 tries left.","/verify/poster"],
  "application-declined":["Application declined","Kopi Corner chose another applicant. This does not affect your profile.","/student/home"],
  "withdraw-success":["Withdrawal requested","RM100.00 is on its way to your Maybank account.","/student/wallet"],
  "withdraw-failed":["Withdrawal failed","Your bank could not accept this transfer. Check your payout account and retry.","/student/wallet"],
  "payment-failed":["Payment failed","No money moved. Check the payment method and retry.","/poster/applicant"],
  "cancel-gig":["Cancel this gig?","Late cancellation may affect your reliability. The poster will be notified.","/student/my-gigs"],
  "report":["Report a problem","Choose a reason and add details. We’ll send this to the moderation team.","/student/home"],
  "reset-password":["Reset your password","Enter your email, 6-digit code and a new password. Demo changes are instant.","/login"],
  "settings":["Settings","Manage notifications, profile details and your account.","/student/profile"],
  "share-shift":["Share my shift","A private shift summary is ready to share with someone you trust.","/student/gig-day"],
  "payout-account":["Payout account","Maybank account ending 4021 is connected for this demo.","/student/wallet"]
};

export function SimpleState() {
  const {name=""}=useParams(); const nav=useNavigate(); const data=stateCopy[name]||["Prototype screen",name.split("-").join(" "),"../"];
  const adminAuthenticated = useDemo((state) => state.adminAuthenticated);
  if (name.startsWith("admin") && !adminAuthenticated) return <Navigate to="/admin/login" replace />;
  const danger=name.includes("failed")||name.includes("declined")||name.includes("cancel")||name==="report";
  return <Shell admin={name.startsWith("admin")}><Page className="simple-state">{danger?<AlertCircle className="state-icon danger-icon"/>:<CheckCircle2 className="state-icon"/>}<StatusChip type={danger?"danger":"verified"}>{danger?"Action needed":"Ready"}</StatusChip><h1>{data[0]}</h1><p>{data[1]}</p>{name==="report"&&<><div className="chip-row"><Chip active>Safety concern</Chip><Chip>Job details</Chip><Chip>Payment</Chip></div><label className="field"><span>Details</span><textarea placeholder="Tell us what happened."/></label></>}{name==="reset-password"&&<><FormField label="Email" defaultValue="muhammad.hafiy@example.edu.my"/><FormField label="6-digit code" placeholder="000000" maxLength={6}/><FormField label="New password" type="password" placeholder="At least 8 characters"/></>}<Button onClick={()=>nav(data[2])}>{danger?"Try again":"Continue"}</Button>{name==="withdraw-failed"&&<Button variant="secondary" onClick={()=>nav("/state/payout-account")}>Payout account</Button>}</Page></Shell>;
}

export function NotFound(){ const nav=useNavigate(); return <Shell><Page className="simple-state"><AlertCircle className="state-icon"/><h1>Page not found</h1><p>This route is not part of the prototype.</p><Button onClick={()=>nav("/")}>Back to welcome</Button></Page></Shell>; }
