import { api } from "../sync";
import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { AlertCircle, ArrowRight, Bell, Check, CheckCircle2, ChevronRight, Clock3, Filter, Flag, MapPin, MessageCircle, QrCode, Search, Settings, ShieldCheck, Sparkles, Star, Upload, WalletCards, X } from "lucide-react";
import { AISYAH } from "../data/admin";
import { Button, Chip, FormField, MoneyLabel, Page, Shell, StatusChip, TopBar } from "./components";
import { Empty, gigMoney, gigPay, jobTotals, posterApplicantKey, posterCandidates, posterDate, posterTime, useStudentGigs } from "./screens";
import { A } from "../assetmap";
import { useDemo } from "./store";
import type { PublishedPosterJob, Txn } from "./store";

export const fm = (n: number) => `RM ${n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const UNVERIFIED = ["retail", "design"];
const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();

/** Shifts the signed-in student holds, derived from what posters decided. */
export function useShifts() {
  const { posterJobs, applicantStatuses, studentApplications } = useDemo();
  const shifts = posterJobs.filter(job => !job.cancelled).map(job => ({ job, status: applicantStatuses[posterApplicantKey(job.id, AISYAH)], applied: Boolean(studentApplications[job.id]) }));
  const approvedOrPaid = (status?: string) => status === "approved" || status === "paid";
  return {
    all: shifts,
    upcoming: shifts.filter(item => item.status === "approved"),
    done: shifts.filter(item => item.status === "paid"),
    anyApprovedOrPaid: shifts.some(item => approvedOrPaid(item.status)),
  };
}

export function useWallet() {
  const { posterJobs, applicantStatuses, withdrawals } = useDemo();
  const paidJobs = posterJobs.filter(job => applicantStatuses[posterApplicantKey(job.id, AISYAH)] === "paid");
  const earned = paidJobs.reduce((sum, job) => sum + jobTotals(job).perWorker, 0);
  const out = withdrawals.reduce((sum, txn) => sum + Math.abs(txn.amount), 0);
  const credits: Txn[] = paidJobs.map(job => ({ id: `t-${job.id}`, title: "Kopi Corner", sub: `${job.title} · ${posterDate(job.date)}`, amount: jobTotals(job).perWorker, when: "Today" }));
  return { earned, balance: Math.max(0, Math.round((earned - out) * 100) / 100), txns: [...withdrawals, ...credits], paidCount: paidJobs.length };
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (next: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch${on ? " on" : ""}`} onClick={() => onChange(!on)}><i /></button>;
}

/* ---------------------------------------------------------------- Home */

export function StudentHomeV2() {
  const nav = useNavigate();
  const wallet = useWallet();
  const { notificationsOn } = useDemo();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [distance, setDistance] = useState<number | null>(null);
  const [minPay, setMinPay] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const catalog = useStudentGigs();
  const hourly = (gig: { pay: string }) => { const rate = Number(gig.pay.match(/[\d.]+/)?.[0] ?? 0); return gig.pay.endsWith("/hr") ? rate : rate / 8; };
  const matches = catalog.filter(gig => {
    const text = `${gig.title} ${gig.company} ${gig.category} ${gig.place}`.toLowerCase();
    const km = parseFloat(gig.distance);
    return (!query.trim() || text.includes(query.trim().toLowerCase()))
      && (category === "All" || gig.category === category)
      && (distance === null || Number.isNaN(km) || km <= distance)
      && hourly(gig) >= minPay
      && (!verifiedOnly || !UNVERIFIED.includes(gig.id));
  });
  const filtered = category !== "All" || distance !== null || minPay > 0 || verifiedOnly || query.trim() !== "";
  const clear = () => { setCategory("All"); setDistance(null); setMinPay(0); setVerifiedOnly(false); setQuery(""); };
  return <Shell nav="student"><Page>
    <div className="home-head"><div><p>Good morning</p><h1>Hi, {useDemo.getState().studentName.split(" ")[0] || "Muhammad"}</h1></div>
      <div className="head-actions"><button className="icon-button" aria-label="Messages" onClick={() => nav("/chats")}><MessageCircle /></button><button className="icon-button notification" aria-label="Notifications" onClick={() => nav("/student/notifications")}><Bell />{notificationsOn && <i />}</button></div></div>
    <section className="hero-card"><div><p>Quick gigs near you</p><h2>Find work that fits your week.</h2><span>{catalog.length} gigs open near SS15 Subang</span></div><img src={A("/02-mascot/cil-hello.svg")} alt="" /><Chip active>{fm(wallet.earned)} earned · {wallet.paidCount} {wallet.paidCount === 1 ? "gig" : "gigs"} done</Chip></section>
    <div className="search-row"><div className="search"><Search /><input aria-label="Search gigs" placeholder="Search café, tutor, usher…" value={query} onChange={event => setQuery(event.target.value)} /></div><button className="filter-button" aria-label="Filters" onClick={() => setOpen(true)}><Filter /></button></div>
    <div className="chip-row">{["All", "Food & retail", "Events", "Tutoring", "Other"].map(item => <Chip key={item} active={category === item} onClick={() => setCategory(item)}>{item}</Chip>)}</div>
    <div className="section-title"><h2>Gigs near you</h2><button onClick={() => nav("/student/map")}>Map view</button></div>
    {matches.length ? matches.map(gig => <button className="gig-card" key={gig.id} onClick={() => nav(`/student/gig/${gig.id}`)}><div className="min-w-0">{!UNVERIFIED.includes(gig.id) && <StatusChip>Verified</StatusChip>}<h3 className="break-words">{gig.title}</h3><p className="break-words">{gig.company} · {gig.place}</p><span><MapPin /> {gig.distance ? `${gig.distance} · ` : ""}{gig.date}</span><span>{gig.time}</span><div className="mini-tags">{gig.tags.map(tag => <i key={tag}>{tag}</i>)}</div></div><strong>{gig.pay}</strong><ChevronRight /></button>)
      : <Empty title="No gigs match your filters" text="Try a wider distance or remove the pay filter." action={clear} label="Clear filters" />}
    {open && <div className="sheet-scrim" onClick={() => setOpen(false)}><section className="bottom-sheet" role="dialog" aria-label="Filter gigs" onClick={event => event.stopPropagation()}>
      <div className="sheet-handle" /><div className="sheet-title"><h2>Filters</h2><button aria-label="Close filters" onClick={() => setOpen(false)}><X /></button></div>
      <p><b>Distance</b></p><div className="chip-row">{[1, 3, 5, 10].map(km => <Chip key={km} active={distance === km} onClick={() => setDistance(distance === km ? null : km)}>{km} km</Chip>)}</div>
      <p><b>Pay per hour</b></p><div className="chip-row">{[[0, "Any"], [12, "RM12+"], [15, "RM15+"]].map(([value, label]) => <Chip key={label} active={minPay === value} onClick={() => setMinPay(Number(value))}>{label}</Chip>)}</div>
      <p><b>Category</b></p><div className="chip-row">{["Food & retail", "Events", "Tutoring", "Other"].map(item => <Chip key={item} active={category === item} onClick={() => setCategory(category === item ? "All" : item)}>{item}</Chip>)}</div>
      <div className="switch-row"><span>Verified posters only</span><Switch on={verifiedOnly} onChange={setVerifiedOnly} label="Verified posters only" /></div>
      <Button onClick={() => setOpen(false)}>Show {matches.length} {matches.length === 1 ? "gig" : "gigs"}</Button>
      <button className="text-link centre" onClick={clear}>Reset</button>
    </section></div>}
    {filtered && !open && matches.length > 0 && <button className="text-link centre" onClick={clear}>Clear filters</button>}
  </Page></Shell>;
}

/* ------------------------------------------------------------- My gigs */

export function MyGigsV2() {
  const nav = useNavigate();
  const { search } = useLocation();
  const { studentApplications, applicantStatuses, submitted: submittedAny, gigDayJob } = useDemo();
  const shifts = useShifts();
  const gigs = useStudentGigs(true);
  const [tab, setTab] = useState(() => { const t = new URLSearchParams(search).get("tab"); return t === "applied" ? "Applied" : shifts.done.length && !shifts.upcoming.length ? "Done" : shifts.upcoming.length ? "Upcoming" : "Applied"; });
  const applied = gigs.filter(gig => studentApplications[gig.id]);
  const label = (gigId: string, cancelledJob?: boolean) => {
    const status = applicantStatuses[posterApplicantKey(gigId, AISYAH)];
    if (cancelledJob) return ["Job cancelled", "danger"] as const;
    if (status === "paid") return ["Payment released", "verified"] as const;
    if (status === "approved") return ["Approved", "verified"] as const;
    if (status === "declined") return ["Declined", "danger"] as const;
    if (status === "cancelled") return ["You cancelled", "danger"] as const;
    if (status === "poster-cancelled") return ["Cancelled by poster", "danger"] as const;
    return ["Awaiting response", "warning"] as const;
  };
  const shiftCard = (job: PublishedPosterJob, kind: "up" | "done") => <button key={job.id} className="gig-card" onClick={() => nav(kind === "up" ? `/student/gig-day?job=${job.id}` : "/student/payment-released")}><div><StatusChip type={kind === "up" && submittedAny && gigDayJob === job.id ? "warning" : "verified"}>{kind === "done" ? "Completed" : submittedAny && gigDayJob === job.id ? "Submitted · awaiting approval" : "Confirmed"}</StatusChip><h3>{job.title}</h3><p>{posterDate(job.date)} · {posterTime(job.startTime)} – {posterTime(job.endTime)}</p>{kind === "done" ? <span>Payment released · {gigMoney(jobTotals(job).perWorker)}</span> : <span><MapPin /> Kopi Corner · {job.address}</span>}</div><ChevronRight /></button>;
  return <Shell nav="student"><Page><TopBar title="My gigs" /><div className="segments">{["Applied", "Upcoming", "Done"].map(item => <button key={item} className={tab === item ? "active" : ""} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}</div>
    {tab === "Applied" && (applied.length ? applied.map(gig => { const [text, type] = label(gig.id, gig.job?.cancelled); const status = applicantStatuses[posterApplicantKey(gig.id, AISYAH)];
      return <div key={gig.id} className="summary-card"><StatusChip type={type}>{text}</StatusChip><h2>{gig.title}</h2><p>Your application is with {gig.company}.</p>{status === "declined" && <Button variant="secondary" onClick={() => nav(`/state/application-declined?gig=${gig.id}`)}>See details</Button>}{status === "approved" && <Button variant="secondary" onClick={() => setTab("Upcoming")}>Go to upcoming</Button>}</div>; })
      : <Empty title="No applications yet" text="The gigs you apply for will appear here." action={() => nav("/student/home")} label="Browse gigs" />)}
    {tab === "Upcoming" && (shifts.upcoming.length ? <>{shifts.upcoming.map(item => shiftCard(item.job, "up"))}<button className="text-link centre" onClick={() => nav("/student/cancel")}>Cancel this gig</button></>
      : <Empty title="No upcoming gigs" text="Gigs that posters confirm for you appear here." action={() => nav("/student/home")} label="Browse gigs" />)}
    {tab === "Done" && (shifts.done.length ? shifts.done.map(item => shiftCard(item.job, "done")) : <Empty title="No completed gigs yet" text="Your completed work will appear here." action={() => setTab("Upcoming")} label="View upcoming" />)}
  </Page></Shell>;
}

/* --------------------------------------------------- Gig day and check-in */

const TASKS = ["Set up the counter", "Serve breakfast orders", "Clean tables and close"];

export function ScanCheckIn() {
  const nav = useNavigate();
  const set = useDemo(state => state.set);
  const gigDayJob = useDemo(state => state.gigDayJob);
  const [manual, setManual] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const confirm = () => { set({ checkedIn: true, checkedInAt: "7:58am" }); nav(gigDayJob ? `/student/gig-day?job=${gigDayJob}` : "/student/gig-day", { replace: true }); };
  return <Shell><Page className="scan-page"><TopBar title="Check in" />
    <h1>Scan to check in</h1><p>Point your camera at the QR code at the venue.</p>
    <div className="scan-frame" aria-hidden="true"><QrCode /><i /></div>
    <p className="prototype-label">Check-in opens 15 minutes before your shift</p>
    <Button onClick={confirm}>Simulate scan</Button>
    {!manual ? <button className="text-link centre" onClick={() => setManual(true)}>Enter code instead</button>
      : <form className="form-stack" onSubmit={(event: FormEvent) => { event.preventDefault(); if (code.trim() === "2468") confirm(); else setError("That code is not right. Check the code shown at the counter."); }}>
        <FormField label="Venue code" inputMode="numeric" maxLength={4} value={code} onChange={event => { setCode(event.target.value); setError(""); }} error={error} />
        <p className="prototype-label">Demo code: 2468</p><Button type="submit" variant="secondary">Check in</Button></form>}
  </Page></Shell>;
}

export function GigDayV2() {
  const nav = useNavigate();
  const { search } = useLocation();
  const { checkedIn: checkedInAny, checkedInAt, tasks: tasksAny, proofUploaded: proofAny, submitted: submittedAny, gigDayJob, set, applicantStatuses } = useDemo();
  const shifts = useShifts();
  const wanted = new URLSearchParams(search).get("job");
  const item = shifts.upcoming.find(entry => entry.job.id === wanted) ?? shifts.upcoming[0];
  const paidNow = !item && submittedAny && gigDayJob && shifts.done.some(entry => entry.job.id === gigDayJob && (!wanted || wanted === gigDayJob));
  if (paidNow) return <Navigate to="/student/payment-released" replace />;
  if (!item) return <Shell><Page><TopBar title="Gig day" /><Empty title="No confirmed gig yet" text="When a poster accepts your application, your shift appears here." action={() => nav("/student/home")} label="Browse gigs" /></Page></Shell>;
  const { job } = item;
  // Check-in, checklist and submission belong to one gig; another gig starts fresh.
  const mine = gigDayJob === job.id;
  const checkedIn = checkedInAny && mine, submitted = submittedAny && mine, proofUploaded = proofAny && mine;
  const tasks = mine ? tasksAny : [false, false, false];
  const startScan = () => { if (!mine) set({ gigDayJob: job.id, checkedIn: false, checkedInAt: "", tasks: [false, false, false], proofUploaded: false, submitted: false, studentReview: null, posterReview: null }); nav("/student/scan"); };
  const allDone = tasks.every(Boolean) && proofUploaded;
  const release = () => set({ applicantStatuses: { ...applicantStatuses, [posterApplicantKey(job.id, AISYAH)]: "paid" }, paid: true });
  if (submitted) return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-ontheway.svg")} alt="" /><StatusChip type="warning">Submitted</StatusChip><h1>Completion sent to Kopi Corner</h1><p>Payment is released when the employer approves your work, or automatically after 48 hours.</p><MoneyLabel />
    <Button onClick={() => nav("/student/home")}>Back to home</Button>
    <button className="text-link centre" onClick={() => { release(); nav("/student/payment-released"); }}>Demo: skip 48 hours</button></Page></Shell>;
  return <Shell><Page><TopBar title="Gig day" />
    <StatusChip type={checkedIn ? "verified" : "warning"}>{checkedIn ? `Checked in ${checkedInAt}` : "Check-in opens 15 minutes before"}</StatusChip>
    <h1>{job.title}</h1><p>Kopi Corner · {job.address}</p><p><Clock3 size={16} /> {posterDate(job.date, true)} · {posterTime(job.startTime)} – {posterTime(job.endTime)}</p>
    {!checkedIn ? <><div className="timeline"><div className="done"><Check />Booking confirmed</div><div><Clock3 />Check in with the QR code</div><div><WalletCards />Complete the gig and get paid</div></div>
      <Button onClick={startScan}><QrCode /> Scan QR to check in</Button></>
      : <><h2>Shift checklist</h2>{TASKS.map((task, index) => <label key={task} className="check-row task-row"><input type="checkbox" checked={tasks[index]} onChange={() => set({ tasks: tasks.map((done, i) => i === index ? !done : done) })} /><span>{task}</span></label>)}
        <button className={`upload-card ${proofUploaded ? "uploaded" : ""}`} onClick={() => set({ proofUploaded: !proofUploaded })}><span>{proofUploaded ? <Check /> : <Upload />}</span><div><strong>Proof of completion</strong><small>{proofUploaded ? "Uploaded · tap to remove" : "Tap to add a photo (sample)"}</small></div></button>
        <p className="prototype-label">Payment is released when the employer approves your work, or automatically after 48 hours.</p>
        <Button disabled={!allDone} onClick={() => set({ submitted: true, completed: true })}>Submit completion</Button>
        {!allDone && <p className="prototype-label">Tick every task and add proof to submit.</p>}</>}
    <Button variant="secondary" onClick={() => nav("/student/share-shift")}>Share my shift</Button>
    {!checkedIn && <button className="text-link centre" onClick={() => nav("/student/cancel")}>Cancel this gig</button>}
  </Page></Shell>;
}

export function ShareShift() {
  const nav = useNavigate();
  const { shiftShared, trustedContact, set } = useDemo();
  const shifts = useShifts();
  const job = shifts.upcoming[0]?.job;
  const [contact, setContact] = useState(trustedContact);
  if (shiftShared) return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-verified.svg")} alt="" /><StatusChip>Sharing on</StatusChip><h1>Shift shared</h1><p>{contact} will see the venue, the time and your check-in status. They cannot see your wallet or messages.</p><Button onClick={() => nav("/student/gig-day")}>Back to gig day</Button><button className="text-link centre" onClick={() => set({ shiftShared: false })}>Stop sharing</button></Page></Shell>;
  return <Shell><Page><TopBar title="Share my shift" /><h1>Share my shift</h1><p>Let someone you trust know where you are working and when you check in.</p>
    {job && <div className="summary-card"><StatusChip>Verified</StatusChip><h2>{job.title}</h2><p>Kopi Corner · {job.address}</p><p>{posterDate(job.date)} · {posterTime(job.startTime)} – {posterTime(job.endTime)}</p></div>}
    <FormField label="Trusted contact" value={contact} onChange={event => setContact(event.target.value)} />
    <div className="summary-card"><p><b>Check-in and check-out</b><br />Sent when you scan the QR code</p><p><b>Reminder to confirm you are safe</b><br />Every 2 hours during the shift</p></div>
    <div className="alert"><ShieldCheck />Your contact sees the venue, the time and your check-in status. They cannot see your wallet or messages.</div>
    <Button disabled={!contact.trim()} onClick={() => set({ shiftShared: true, trustedContact: contact.trim() })}>Share my shift</Button></Page></Shell>;
}

/* ------------------------------------------------- Payment, rating, report */

export function PaymentReleasedV2() {
  const nav = useNavigate();
  const shifts = useShifts();
  const job = shifts.done[0]?.job;
  if (!job) return <Navigate to="/student/my-gigs" replace />;
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-paid.svg")} alt="" /><StatusChip>Payment released</StatusChip><h1>+{fm(jobTotals(job).perWorker)}</h1><p>released to your wallet</p><MoneyLabel />
    <Button onClick={() => nav("/student/rate")}>Rate Kopi Corner</Button><Button variant="secondary" onClick={() => nav("/student/wallet")}>View wallet</Button></Page></Shell>;
}

export function RateEmployer() {
  const nav = useNavigate();
  const { studentReview, posterReview, set } = useDemo();
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  if (studentReview) return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-verified.svg")} alt="" /><StatusChip>Review submitted</StatusChip><h1>Thanks for your review</h1><p>{posterReview ? "Both reviews are in, so they now appear on profiles." : "Reviews appear on profiles only after both sides submit."}</p><Button onClick={() => nav("/student/wallet")}>View wallet</Button><Button variant="tertiary" onClick={() => nav("/student/home")}>Back to home</Button></Page></Shell>;
  return <Shell><Page><TopBar title="Rate Kopi Corner" /><h1>Rate Kopi Corner</h1>
    <div className="rating" role="group" aria-label="Star rating">{[1, 2, 3, 4, 5].map(value => <button key={value} aria-label={`${value} ${value === 1 ? "star" : "stars"}`} aria-pressed={rating === value} onClick={() => setRating(value)}><Star style={{ fill: value <= rating ? "var(--accent)" : "none" }} /></button>)}</div>
    <h2>What went well?</h2><div className="chip-row">{["Clear instructions", "Paid on time", "Friendly team"].map(tag => <Chip key={tag} active={tags.includes(tag)} onClick={() => setTags(tags.includes(tag) ? tags.filter(item => item !== tag) : [...tags, tag])}>{tag}</Chip>)}</div>
    <label className="field"><span>Comment</span><textarea value={comment} maxLength={300} onChange={event => setComment(event.target.value)} placeholder="Clear instructions and a friendly team." /></label>
    <p className="prototype-label">Reviews appear on profiles only after both sides submit.</p>
    <Button disabled={!rating} onClick={() => set({ studentReview: { rating, tags, comment: comment.trim() || "Clear instructions and a friendly team." } })}>Submit review</Button>
    <button className="text-link centre" onClick={() => nav("/report")}>Report a problem</button></Page></Shell>;
}

const STUDENT_REASONS = ["Asked me to pay a deposit", "Unsafe conditions", "Pay or hours different", "No-show", "Other"];
const POSTER_REASONS = ["Worker did not show up", "Work not completed", "Unsafe behaviour", "Wrong person attended", "Other"];

export function ReportProblem() {
  const nav = useNavigate();
  const { role, reports, set } = useDemo();
  const poster = role === "poster";
  const reasons = poster ? POSTER_REASONS : STUDENT_REASONS;
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [evidence, setEvidence] = useState(false);
  const [sent, setSent] = useState(false);
  const home = poster ? "/poster/home" : "/student/home";
  if (sent) return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-caution.svg")} alt="" /><StatusChip type="verified">Report sent</StatusChip><h1>Thanks. We’ll review it.</h1><p>{poster ? "Payment is held while we review. We will notify you of the outcome." : "We treat your report as confidential and review it before any action."}</p><Button onClick={() => nav(home)}>Back to home</Button></Page></Shell>;
  return <Shell><Page><TopBar title="Report a problem" /><h1>{poster ? "What went wrong?" : "Report a problem"}</h1>
    <div className="chip-row">{reasons.map(item => <Chip key={item} active={reason === item} onClick={() => setReason(item)}>{item}</Chip>)}</div>
    <label className="field"><span>{poster ? "Details (optional)" : "Details"}</span><textarea value={details} onChange={event => setDetails(event.target.value)} placeholder={poster ? "Waited 30 minutes, no reply." : "They asked for RM50 before I could start."} /></label>
    {!poster && <button className={`upload-card ${evidence ? "uploaded" : ""}`} onClick={() => setEvidence(!evidence)}><span>{evidence ? <Check /> : <Upload />}</span><div><strong>Evidence (optional)</strong><small>{evidence ? "Photo added · tap to remove" : "Tap to upload a photo"}</small></div></button>}
    <div className="alert"><ShieldCheck />{poster ? "Payment is held while we review. We will notify you of the outcome." : "We treat your report as confidential and review it before any action."}</div>
    <Button disabled={!reason || (!poster && details.trim().length < 5)} onClick={() => { set({ reports: [{ id: `RP-${String(50 + reports.length).padStart(4, "0")}`, by: poster ? "poster" : "student", reason, details: details.trim(), at: Date.now() }, ...reports] }); setSent(true); }}>Submit report</Button></Page></Shell>;
}

/* ---------------------------------------------------------------- Wallet */

export function WalletV2() {
  const nav = useNavigate();
  const { balance, earned, txns } = useWallet();
  const { payout } = useDemo();
  const [range, setRange] = useState("Weekly");
  const labels = range === "Daily" ? ["6", "9", "12", "15", "18", "21", "24"] : range === "Monthly" ? ["W1", "W2", "W3", "W4", "W5", "W6", "W7"] : ["M", "T", "W", "T", "F", "S", "S"];
  const bars = labels.map((_, index) => index === (range === "Daily" ? 2 : range === "Monthly" ? 3 : 5) ? earned : 0);
  const top = Math.max(earned, 1);
  return <Shell nav="student"><Page><div className="page-heading"><h1>Wallet</h1><button className="icon-button" aria-label="Payout account" onClick={() => nav("/payout")}><Settings /></button></div>
    <section className="balance-card"><div><p>Available balance</p><h2>{fm(balance)}</h2><span><Clock3 /> Payments release after check-out</span></div><img src={A("/02-mascot/cil-paid.svg")} alt="" /><Button variant="secondary" disabled={balance <= 0} onClick={() => nav("/student/withdraw")}>Withdraw</Button></section><MoneyLabel />
    <div className="segments">{["Daily", "Weekly", "Monthly"].map(item => <button key={item} className={range === item ? "active" : ""} aria-pressed={range === item} onClick={() => setRange(item)}>{item}</button>)}</div>
    <section className="chart-card"><p>{range === "Daily" ? "Today" : range === "Monthly" ? "This month" : "This week"}</p><h2>{fm(earned)}</h2><div className="bars">{bars.map((value, index) => <div key={index}><i style={{ height: `${Math.max(8, (value / top) * 120)}px` }} className={value > 0 ? "active" : ""} /><span>{labels[index]}</span></div>)}</div></section>
    <div className="section-title"><h2>Recent</h2><button onClick={() => nav("/student/transactions")}>See all</button></div>
    {txns.length ? txns.slice(0, 4).map(txn => <button key={txn.id} className="list-row" onClick={() => nav(`/student/transactions/${txn.id}`)}><WalletCards /><span><strong>{txn.title}</strong><small>{txn.sub}</small></span><b>{txn.amount > 0 ? "+" : "−"}{gigMoney(Math.abs(txn.amount))}</b></button>)
      : <p className="muted-note">No transactions yet. Your earnings appear here when a poster releases payment. Withdrawals go to {payout}.</p>}
  </Page></Shell>;
}

export function Transactions() {
  const nav = useNavigate();
  const { txns } = useWallet();
  return <Shell nav="student"><Page><TopBar title="Transactions" />{txns.length ? txns.map(txn => <button key={txn.id} className="list-row" onClick={() => nav(`/student/transactions/${txn.id}`)}><WalletCards /><span><strong>{txn.title}</strong><small>{txn.sub} · {txn.when}</small></span><b>{txn.amount > 0 ? "+" : "−"}{gigMoney(Math.abs(txn.amount))}</b></button>) : <Empty title="No transactions yet" text="Earnings and withdrawals appear here." action={() => nav("/student/wallet")} label="Back to wallet" />}</Page></Shell>;
}

export function TransactionDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  const txn = useWallet().txns.find(item => item.id === id);
  if (!txn) return <Navigate to="/student/transactions" replace />;
  return <Shell><Page><TopBar title="Transaction" /><div className="summary-card"><StatusChip>{txn.amount > 0 ? "Credited" : "Requested"}</StatusChip><h1>{txn.amount > 0 ? "+" : "−"}{gigMoney(Math.abs(txn.amount))}</h1><p>{txn.title}</p><p>{txn.sub}</p><p>{txn.when}</p></div><MoneyLabel /><Button variant="secondary" onClick={() => nav("/student/wallet")}>Back to wallet</Button></Page></Shell>;
}

export function Withdraw() {
  const nav = useNavigate();
  const { balance } = useWallet();
  const { payout, withdrawals, set } = useDemo();
  const [amount, setAmount] = useState(() => String(Math.min(100, Math.floor(balance))));
  const value = Number(amount);
  const error = !amount ? "Enter an amount." : Number.isNaN(value) || value <= 0 ? "Enter an amount above RM 0." : value > balance ? `You can withdraw up to ${fm(balance)}.` : "";
  if (balance <= 0) return <Shell><Page><TopBar title="Withdraw" /><Empty title="Nothing to withdraw yet" text="Your balance is RM 0.00. Earnings appear after a poster releases payment." action={() => nav("/student/wallet")} label="Back to wallet" /></Page></Shell>;
  return <Shell><Page><TopBar title="Withdraw" /><section className="summary-card"><p>Available balance</p><h1>{fm(balance)}</h1></section>
    <FormField label="Amount to withdraw (RM)" inputMode="decimal" value={amount} onChange={event => setAmount(event.target.value)} error={error} />
    <div className="chip-row">{[50, 100, 150].map(preset => <Chip key={preset} active={value === preset} onClick={() => setAmount(String(Math.min(preset, balance)))}>RM {preset}</Chip>)}<Chip active={value === balance} onClick={() => setAmount(String(balance))}>All</Chip></div>
    <div className="summary-card"><p><b>{payout}</b><br />1–2 working days</p></div><MoneyLabel />
    <Button disabled={Boolean(error)} onClick={() => { set({ withdrawals: [{ id: `w-${Date.now()}`, title: `To ${payout}`, sub: "Withdrawal · 1–2 working days", amount: -value, when: "Today" }, ...withdrawals] }); nav(`/student/withdraw/success?amount=${value}`); }}>Withdraw {fm(value || 0)}</Button>
    <button className="text-link centre" onClick={() => nav(`/student/withdraw/failed?amount=${value || 0}`)}>Preview failed state</button></Page></Shell>;
}

export function WithdrawResult() {
  const nav = useNavigate();
  const { kind } = useParams();
  const { search } = useLocation();
  const amount = Number(new URLSearchParams(search).get("amount") ?? 0);
  const payout = useDemo(state => state.payout);
  const failed = kind === "failed";
  return <Shell><Page className="success-state">{failed ? <AlertCircle className="state-icon danger-icon" /> : <CheckCircle2 className="state-icon" />}<StatusChip type={failed ? "danger" : "verified"}>{failed ? "Action needed" : "Requested"}</StatusChip>
    <h1>{failed ? "Withdrawal failed" : "Withdrawal requested"}</h1><p>{failed ? `${payout} could not be reached and your balance was not changed.` : `${fm(amount)} is on its way to ${payout}. It usually takes 1–2 working days.`}</p><MoneyLabel />
    {failed ? <><Button onClick={() => nav("/student/withdraw")}>Try again</Button><Button variant="secondary" onClick={() => nav("/payout")}>Use another account</Button></> : <Button onClick={() => nav("/student/wallet")}>Back to wallet</Button>}</Page></Shell>;
}

export function PayoutAccount() {
  const nav = useNavigate();
  const { role, payout, set } = useDemo();
  const [bank, setBank] = useState(payout.split(" ")[0] || "Maybank");
  const [last4, setLast4] = useState(payout.slice(-4).replace(/\D/g, "") || "4021");
  const [saved, setSaved] = useState(false);
  const poster = role === "poster";
  const valid = /^\d{4}$/.test(last4);
  return <Shell><Page><TopBar title={poster ? "Payment method" : "Payout account"} /><h1>{poster ? "Payment method" : "Payout account"}</h1><p>{poster ? "You pay when you accept a worker. Simulated in this prototype." : "Withdrawals go to this account."}</p>
    <div className="chip-row">{["Maybank", "CIMB", "Public Bank", "RHB"].map(item => <Chip key={item} active={bank === item} onClick={() => { setBank(item); setSaved(false); }}>{item}</Chip>)}</div>
    <FormField label="Last 4 digits of the account" inputMode="numeric" maxLength={4} value={last4} onChange={event => { setLast4(event.target.value); setSaved(false); }} error={last4 && !valid ? "Enter 4 digits." : undefined} /><MoneyLabel />
    {saved && <div className="alert verified" role="status"><CheckCircle2 />Saved: {bank} ··{last4}</div>}
    <Button disabled={!valid} onClick={() => { set({ payout: `${bank} ··${last4}` }); setSaved(true); }}>Save account</Button><Button variant="secondary" onClick={() => nav(-1)}>Back</Button></Page></Shell>;
}

/* --------------------------------------------------------------- Profile */

export function ProfileV2() {
  const nav = useNavigate();
  const { skills, studentName, studentInternational, officeAnswer, studentReview, posterReview } = useDemo();
  const wallet = useWallet();
  const name = studentName || "Muhammad Hafiy";
  const pending = studentInternational && officeAnswer !== "yes";
  const reviewed = Boolean(studentReview && posterReview);
  return <Shell nav="student"><Page><div className="page-heading"><h1>Profile</h1><button className="icon-button" aria-label="Settings" onClick={() => nav("/settings")}><Settings /></button></div>
    <div className="profile-head"><div className="avatar">{initials(name)}{!pending && <span><Check /></span>}</div><h2>{name}</h2><p>Taylor’s University</p>{pending ? <StatusChip type="warning">Verification in review</StatusChip> : <StatusChip>Student ID verified</StatusChip>}<Button variant="secondary" onClick={() => nav("/student/profile/edit")}>Edit profile</Button></div>
    <div className="stats"><div><b>{reviewed && posterReview ? posterReview.rating.toFixed(1) : "New"}</b><small>Rating</small></div><div><b>{wallet.paidCount}</b><small>Gigs</small></div><div><b>{wallet.paidCount ? "100%" : "—"}</b><small>On time</small></div></div>
    <div className="section-title"><h2>Skills</h2><button onClick={() => nav("/student/profile/edit")}>Edit</button></div><div className="chip-row">{skills.map(skill => <Chip key={skill}>{skill}</Chip>)}</div>
    <button className="ai-card" onClick={() => nav("/student/profile/ai-helper")}><Sparkles /><span><strong>Build my profile with AI</strong><small>Answer a few questions</small></span><ChevronRight /></button>
    {[[pending ? "Verification · in review" : "Verification · student ID", pending ? "/student/verification/in-review" : "/verify/student"], ["My applications", "/student/my-gigs?tab=applied"], ["Messages", "/chats"], ["Reviews", "/reviews"], ["Settings", "/settings"]].map(row => <button key={row[0]} className="settings-row" onClick={() => nav(row[1])}><span>{row[0]}</span><ChevronRight /></button>)}
    <button className="settings-row danger-text" onClick={() => nav("/")}><span>Log out</span><ChevronRight /></button></Page></Shell>;
}

export function ReviewsScreen() {
  const nav = useNavigate();
  const { role, studentReview, posterReview } = useDemo();
  const poster = role === "poster";
  const mine = poster ? posterReview : studentReview;
  const theirs = poster ? studentReview : posterReview;
  const visible = mine && theirs ? theirs : null;
  return <Shell nav={poster ? "poster" : "student"}><Page><TopBar title="Reviews" />
    {visible ? <div className="summary-card"><div className="stars-line">{[1, 2, 3, 4, 5].map(value => <Star key={value} size={18} style={{ fill: value <= visible.rating ? "var(--accent)" : "none" }} />)}<b>{visible.rating}.0</b></div><p>{visible.comment}</p><div className="chip-row">{visible.tags.map(tag => <Chip key={tag}>{tag}</Chip>)}</div><small>{poster ? "From Muhammad Hafiy" : "From Kopi Corner"} · today</small></div>
      : <Empty title="No reviews yet" text={mine ? "You have submitted your review. Both reviews appear on profiles once the other side submits theirs." : "Reviews appear on profiles only after both sides submit."} action={() => nav(poster ? "/poster/home" : "/student/home")} label="Back to home" />}</Page></Shell>;
}

/* ----------------------------------------------------------------- Cancel */

export function CancelGig() {
  const nav = useNavigate();
  const { applicantStatuses, set } = useDemo();
  const shifts = useShifts();
  const [late, setLate] = useState(false);
  const [reason, setReason] = useState("");
  const item = shifts.upcoming[0];
  if (!item) return <Navigate to="/student/my-gigs" replace />;
  const { job } = item;
  return <Shell><Page><TopBar title="Cancel gig" />
    <div className="summary-card"><StatusChip>Verified</StatusChip><h2>{job.title}</h2><p>Kopi Corner · {job.address}</p><p>{posterDate(job.date)} · {posterTime(job.startTime)} – {posterTime(job.endTime)}</p></div>
    <p>{late ? "The gig starts in 2 hours. Cancelling now lowers your reliability score." : "The gig starts in 4 days. You can cancel for free."}</p>
    <div className="summary-card"><h2>What happens next</h2><p>Poster <b>Refunded in full</b></p><p>Your reliability score <b>{late ? "Will drop" : "No change"}</b></p><p>Your spot <b>Offered to the next applicant</b></p></div>
    <h2>Why are you cancelling?</h2><div className="chip-row">{["Clash with class", "Unwell", "Other"].map(item2 => <Chip key={item2} active={reason === item2} onClick={() => setReason(item2)}>{item2}</Chip>)}</div>
    <Button onClick={() => nav("/student/gig-day")}>Keep gig</Button>
    <Button variant="danger" disabled={!reason} onClick={() => { set({ applicantStatuses: { ...applicantStatuses, [posterApplicantKey(job.id, AISYAH)]: "cancelled" }, lateCancel: late, checkedIn: false, checkedInAt: "", tasks: [false, false, false], proofUploaded: false, submitted: false }); nav("/student/cancel/done"); }}>Cancel this gig</Button>
    <button className="text-link centre" onClick={() => setLate(!late)}>{late ? "Preview free cancellation" : "Preview late cancellation (under 24 hours)"}</button></Page></Shell>;
}

export function CancelDone() {
  const nav = useNavigate();
  const late = useDemo(state => state.lateCancel);
  return <Shell><Page className="success-state"><img src={A("/02-mascot/cil-sleep.svg")} alt="" /><StatusChip type="warning">Gig cancelled</StatusChip><h1>Your gig is cancelled</h1><p>Kopi Corner was refunded in full and your spot was offered to the next applicant. {late ? "Your reliability score will drop." : "Your reliability score is unchanged."}</p><Button onClick={() => nav("/student/home")}>Browse gigs</Button></Page></Shell>;
}

export function ApplicationDeclined() {
  const nav = useNavigate();
  const { search } = useLocation();
  const catalog = useStudentGigs();
  const id = new URLSearchParams(search).get("gig") ?? "cafe";
  const gig = catalog.find(item => item.id === id) ?? catalog[0];
  const similar = catalog.filter(item => item.id !== gig?.id).slice(0, 2);
  return <Shell><Page><TopBar title="Application" />{gig && <div className="summary-card"><StatusChip type="danger">Declined</StatusChip><h2>{gig.title}</h2><p>{gig.company} · {gig.place}</p></div>}
    <p>{gig?.company ?? "The poster"} filled all positions. This does not affect your rating.</p><h2>Similar gigs near you</h2>
    {similar.map(item => <button className="gig-card" key={item.id} onClick={() => nav(`/student/gig/${item.id}`)}><div><h3>{item.title}</h3><p>{item.company} · {item.distance}</p><span>{item.date}</span></div><strong>{item.pay}</strong><ChevronRight /></button>)}
    <Button onClick={() => nav("/student/home")}>Browse gigs</Button></Page></Shell>;
}

/* ----------------------------------------------- Account, settings, auth */

export function SettingsScreen() {
  const nav = useNavigate();
  const { role, notificationsOn, gigUpdatesOn, payout, studentName, studentInternational, officeAnswer, set } = useDemo();
  const poster = role === "poster";
  const name = poster ? useDemo.getState().posterName : studentName || "Muhammad Hafiy";
  const row = (label: string, value: string, to?: string): ReactNode => <button key={label} className="settings-row" onClick={() => to && nav(to)} disabled={!to}><span><strong>{label}</strong><br /><small>{value}</small></span>{to && <ChevronRight />}</button>;
  return <Shell nav={poster ? "poster" : "student"}><Page><TopBar title="Settings" />
    <div className="settings-profile"><div className="avatar small">{initials(name)}</div><span><strong>{name}</strong><br /><small>{poster ? "Kopi Corner · SSM verified" : "Taylor’s University"}</small></span><button className="text-link" onClick={() => nav(poster ? "/poster/profile" : "/student/profile/edit")}>Edit</button></div>
    <h2>Account</h2>
    {poster ? <>{row("Verification", "ID and SSM · Verified", "/verify/poster")}{row("Payment method", payout, "/payout")}</>
      : <>{row("Verification", studentInternational && officeAnswer !== "yes" ? "Student ID · In review" : "Student ID · Verified", studentInternational && officeAnswer !== "yes" ? "/student/verification/in-review" : "/verify/student")}{row("Payout account", payout, "/payout")}</>}
    <h2>Preferences</h2>
    <div className="switch-row"><span>Notifications</span><Switch on={notificationsOn} onChange={next => set({ notificationsOn: next })} label="Notifications" /></div>
    <div className="switch-row"><span>Gig updates</span><Switch on={gigUpdatesOn} onChange={next => set({ gigUpdatesOn: next })} label="Gig updates" /></div>
    <div className="switch-row"><span>Language</span><b>English</b></div>
    <button className="settings-row danger-text" onClick={() => nav("/")}><span>Log out</span><ChevronRight /></button></Page></Shell>;
}

export function ResetPassword() {
  const nav = useNavigate();
  const { set } = useDemo();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("muhammad.hafiy@example.edu.my");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  if (step === 3) return <Shell><Page className="success-state"><CheckCircle2 className="state-icon" /><StatusChip>Password updated</StatusChip><h1>Password reset</h1><p>{note || "Log in with your new password."}</p><Button onClick={() => nav("/login")}>Log in</Button></Page></Shell>;
  return <Shell><Page><TopBar title="Reset your password" /><h1>Reset your password</h1>
    {step === 1 ? <form className="form-stack" onSubmit={(event: FormEvent) => { event.preventDefault(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Enter a valid email address."); return; } setError(""); setStep(2); }}>
      <p>Enter your account’s email and we’ll send you a code.</p><FormField label="Email" type="email" value={email} onChange={event => setEmail(event.target.value)} error={error} /><Button type="submit">Send code</Button></form>
      : <form className="form-stack" onSubmit={(event: FormEvent) => { event.preventDefault(); if (code !== "123456") { setError(/^\d{6}$/.test(code) ? "That code is incorrect. Try again." : "Enter the 6-digit code."); return; } if (password.length < 8) { setError("Use at least 8 characters for the new password."); return; } const key = email.trim().toLowerCase(); const finish = (demo: boolean) => { if (!demo) set({ loginFailures: 0, lockedUntil: 0, passwords: { ...useDemo.getState().passwords, [key]: password } }); else set({ loginFailures: 0, lockedUntil: 0 }); setNote(demo ? "This is a demo account, so its password stays password1234." : ""); setStep(3); }; api("/api/reset-password", { email: key, password, code }).then(result => { if (result.ok) finish(false); else if (result.status === 403 && result.data?.error === "demo-account") finish(true); else if (result.status === 404) setError("No account found for that email."); else if (result.status === 403) setError("That code is incorrect. Try again."); else finish(false); }).catch(() => finish(false)); }}>
        <p>If {email} has an account, we sent it a 6-digit code. It expires in 10 minutes.</p><p className="prototype-label">Demo code: 123456</p>
        <FormField label="Code" inputMode="numeric" maxLength={6} value={code} onChange={event => { setCode(event.target.value); setError(""); }} /><FormField label="New password" type="password" value={password} onChange={event => { setPassword(event.target.value); setError(""); }} />
        {error && <p className="danger-text mb-0" role="alert">{error}</p>}<Button type="submit">Reset password</Button><button type="button" className="text-link centre" onClick={() => { setCode(""); setError(""); }}>Send a new code</button></form>}</Page></Shell>;
}

export function NotificationsV2() {
  const nav = useNavigate();
  const { applicantStatuses, notificationsOn, studentInternational, officeAnswer, posterJobs } = useDemo();
  const status = applicantStatuses[AISYAH];
  const job = posterJobs.find(item => item.id === "cafe");
  type Item = { title: string; body: string; time: string; to: string; today: boolean };
  const items: Item[] = [];
  if (status === "paid") items.push({ title: "Payment released", body: `${fm(job ? jobTotals(job).perWorker : 96)} is now in your wallet.`, time: "now", to: "/student/payment-released", today: true });
  if (status === "approved" || status === "paid") { items.push({ title: "Shift tomorrow", body: "Weekend café crew starts at 8am. Check-in opens 15 minutes before.", time: "1h ago", to: "/student/gig-day", today: true }); items.push({ title: "Application accepted", body: "Kopi Corner accepted you for Sat 8am–2pm.", time: "3h ago", to: "/student/my-gigs", today: true }); }
  if (status === "declined") items.push({ title: "Application declined", body: "Kopi Corner filled all positions.", time: "3h ago", to: "/state/application-declined?gig=cafe", today: true });
  if (status === "poster-cancelled") items.push({ title: "Booking cancelled", body: "Kopi Corner cancelled your booking. Your reliability score is not affected.", time: "now", to: "/student/my-gigs?tab=applied", today: true });
  items.push(studentInternational && officeAnswer !== "yes" ? { title: "Verification in review", body: "We are waiting for your university to confirm.", time: "Yesterday", to: "/student/verification/in-review", today: false } : { title: "Verification complete", body: "Your student ID is verified. You can apply for gigs.", time: "Yesterday", to: "/student/profile", today: false });
  const group = (today: boolean) => items.filter(item => item.today === today);
  const render = (list: Item[]) => list.map(item => <button key={item.title} className="list-row" onClick={() => nav(item.to)}><Bell /><span><strong>{item.title}</strong><small>{item.body}</small></span><small>{item.time}</small></button>);
  return <Shell nav="student"><Page><TopBar title="Notifications" />
    {!notificationsOn && <button className="ai-card" onClick={() => nav("/student/notifications/enable")}><Bell /><span><strong>Don’t miss a gig update</strong><small>Turn on notifications</small></span><ChevronRight /></button>}
    <h2>Today</h2>{group(true).length ? render(group(true)) : <p className="muted-note">Nothing new today. Updates appear when a poster responds.</p>}
    <h2>Earlier</h2>{render(group(false))}</Page></Shell>;
}

export function NotificationPermission() {
  const nav = useNavigate();
  const { set, notificationsOn } = useDemo();
  const [prefs, setPrefs] = useState([true, true, true]);
  void notificationsOn;
  return <Shell><Page><TopBar title="Notifications" /><img className="state-mascot" src={A("/02-mascot/cil-hello.svg")} alt="" /><h1>Don’t miss a gig update</h1><p>Get a message when a poster responds, your payment is released or a shift is about to start.</p>
    {[["Application updates", "Accepted or declined"], ["Payments", "Released to your wallet"], ["Shift reminders", "Before check-in opens"]].map((row, index) => <div className="switch-row" key={row[0]}><span><strong>{row[0]}</strong><br /><small>{row[1]}</small></span><Switch on={prefs[index]} onChange={next => setPrefs(prefs.map((value, i) => i === index ? next : value))} label={row[0]} /></div>)}
    <p className="prototype-label">You can change this any time in Settings.</p>
    <Button onClick={() => { set({ notificationsOn: true, gigUpdatesOn: prefs[0] }); nav("/student/home"); }}>Turn on notifications</Button><Button variant="tertiary" onClick={() => { set({ notificationsOn: false }); nav("/student/home"); }}>Not now</Button></Page></Shell>;
}

export function InReview() {
  const nav = useNavigate();
  const { officeAnswer, studentName } = useDemo();
  const approved = officeAnswer === "yes";
  const refused = officeAnswer === "no";
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return <Shell><Page><TopBar title="Your status" /><StatusChip type={approved ? "verified" : refused ? "danger" : "warning"}>{approved ? "Approved" : refused ? "Not approved" : "In review"}</StatusChip>
    <h1>{approved ? "You can apply for gigs" : refused ? "We could not confirm your status" : "Your status: in review"}</h1>
    <p>{approved ? `${studentName || "Your"} university confirmed that you can take part-time work.` : refused ? "Your university could not confirm this. You can browse gigs but cannot apply." : "We are waiting for your university. You do not need to do anything."}</p>
    <div className="timeline"><div className="done"><Check />Documents uploaded · Done</div><div className="done"><Check />University verification · Done</div><div className={approved || refused ? "done" : ""}><Clock3 />Compliance review · {approved || refused ? "Done" : "In review"}</div><div className={approved ? "done" : ""}><ShieldCheck />Approval · {approved ? "Approved" : refused ? "Not approved" : "Pending"}</div></div>
    {!approved && !refused && <p>We emailed the international office at Taylor’s University. They have up to 14 days to confirm you can take part-time work.</p>}
    <button className="ai-card" onClick={() => nav("/student/profile/ai-helper")}><Sparkles /><span><strong>While you wait: build your profile</strong><small>Add your skills so you are ready to apply</small></span><ChevronRight /></button>
    <Button onClick={() => nav("/student/home")}>Go to home</Button>
    {!approved && !refused && <button className="text-link centre" onClick={() => nav("/international-office")}>Demo: open the international office’s email</button>}</Page></Shell>;
}
