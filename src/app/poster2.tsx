import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { AlertCircle, Check, CheckCircle2, ChevronRight, Clock3, Send, Star } from "lucide-react";
import { AISYAH } from "../data/admin";
import { applicants } from "../data/mock";
import { Button, Chip, MoneyLabel, Page, Shell, StatusChip, TopBar } from "./components";
import { Empty, gigMoney, jobTotals, posterApplicantKey, posterDate, posterTime } from "./screens";
import { A } from "../assetmap";
import { useDemo } from "./store";

const fm = (n: number) => `RM ${n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function useBooking() {
  const { jobId = "cafe", id = "" } = useParams();
  const { posterJobs, applicantStatuses, submitted, gigDayJob } = useDemo();
  const job = posterJobs.find(item => item.id === jobId);
  const applicant = applicants.find(item => item.id === id);
  const key = posterApplicantKey(jobId, id);
  const status = applicantStatuses[key];
  // Aisyah must submit completion herself; seeded applicants count as already submitted.
  const workerSubmitted = id !== AISYAH || (submitted && gigDayJob === jobId);
  return { job, applicant, key, status, jobId, id, workerSubmitted };
}

export function PosterBooking() {
  const nav = useNavigate();
  const { job, applicant, status, jobId, id } = useBooking();
  if (!job || !applicant) return <Navigate to="/poster/home" replace />;
  const t = jobTotals(job);
  const charge = Math.round(t.perWorker * 110) / 100;
  return <Shell nav="poster"><Page className="success-state"><CheckCircle2 className="state-icon" /><StatusChip>Booking confirmed</StatusChip><h1>{applicant.name.split(" ")[0]} is booked</h1>
    <div className="summary-card"><h2>{job.title}</h2><p>{posterDate(job.date, true)} · {posterTime(job.startTime)} – {posterTime(job.endTime)}</p><p>{job.address}</p>
      <p>Worker pay <b>{fm(t.perWorker)}</b></p><p>Platform fee (10%) <b>{fm(t.perWorker / 10)}</b></p><p>Held now <b>{fm(charge)}</b></p></div>
    <MoneyLabel /><p>The money is held until you approve the work, or released automatically 48 hours after the worker submits.</p>
    {status === "approved" && <Button onClick={() => nav(`/poster/review/${jobId}/${id}`)}>Review completed work</Button>}
    <Button variant="secondary" onClick={() => nav("/chats")}>Message {applicant.name.split(" ")[0]}</Button>
    <Button variant="tertiary" onClick={() => nav("/poster/home")}>Back to home</Button>
    {status === "approved" && <button className="text-link centre" onClick={() => nav(`/poster/cancel/${jobId}/${id}`)}>Cancel booking</button>}</Page></Shell>;
}

export function PosterReviewWork() {
  const nav = useNavigate();
  const { job, applicant, key, status, jobId, id, workerSubmitted } = useBooking();
  const { applicantStatuses, set } = useDemo();
  if (!job || !applicant) return <Navigate to="/poster/home" replace />;
  const t = jobTotals(job);
  if (status === "paid") return <Navigate to={`/poster/rate/${jobId}/${id}`} replace />;
  return <Shell nav="poster"><Page><TopBar title="Review work" /><h1>Review completed work</h1>
    <div className="summary-card"><StatusChip type={workerSubmitted ? "verified" : "warning"}>{workerSubmitted ? "Submitted" : "Not submitted yet"}</StatusChip><h2>{applicant.name}</h2><p>{job.title} · {posterDate(job.date)}</p></div>
    {workerSubmitted ? <>
      <div className="summary-card"><h2>Checklist</h2>{["Set up the counter", "Serve breakfast orders", "Clean tables and close"].map(task => <p key={task}><Check size={16} /> {task}</p>)}<p><Check size={16} /> Checked in 7:58am · Proof photo uploaded</p></div>
      <div className="summary-card"><p>Release to worker <b>{fm(t.perWorker)}</b></p></div><MoneyLabel />
      <Button onClick={() => { set({ applicantStatuses: { ...applicantStatuses, [key]: "paid" }, paid: id === AISYAH ? true : useDemo.getState().paid }); nav(`/poster/rate/${jobId}/${id}`); }}>Approve and release {fm(t.perWorker)}</Button>
      <Button variant="secondary" onClick={() => nav("/report")}>Report a problem</Button>
      <button className="text-link centre" onClick={() => nav(`/poster/payment-failed/${jobId}/${id}`)}>Preview payment failed</button></>
      : <><div className="alert"><Clock3 />{applicant.name.split(" ")[0]} has not submitted yet. You can review once they check out. Payment auto-releases 48 hours after submission.</div><Button onClick={() => nav(-1)}>Back</Button></>}</Page></Shell>;
}

export function PosterRate() {
  const nav = useNavigate();
  const { job, applicant, key, status, jobId, id } = useBooking();
  const { applicantRatings, posterReview, set } = useDemo();
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  if (!job || !applicant) return <Navigate to="/poster/home" replace />;
  if (applicantRatings[key] || posterReview && id === AISYAH) return <Shell nav="poster"><Page className="success-state"><img src={A("/02-mascot/cil-verified.svg")} alt="" /><StatusChip>Review submitted</StatusChip><h1>Thanks for your review</h1><p>Reviews appear on profiles only after both sides submit.</p><Button onClick={() => nav("/poster/home")}>Back to home</Button><Button variant="tertiary" onClick={() => nav("/reviews")}>View reviews</Button></Page></Shell>;
  return <Shell nav="poster"><Page><TopBar title={`Rate ${applicant.name.split(" ")[0]}`} />
    {status === "paid" && <div className="alert verified" role="status"><CheckCircle2 />{fm(jobTotals(job).perWorker)} released to {applicant.name.split(" ")[0]}.</div>}<MoneyLabel />
    <h1>Rate {applicant.name.split(" ")[0]}</h1>
    <div className="rating" role="group" aria-label="Star rating">{[1, 2, 3, 4, 5].map(value => <button key={value} aria-label={`${value} ${value === 1 ? "star" : "stars"}`} aria-pressed={rating === value} onClick={() => setRating(value)}><Star style={{ fill: value <= rating ? "var(--accent)" : "none" }} /></button>)}</div>
    <h2>What went well?</h2><div className="chip-row">{["On time", "Friendly", "Did the job well"].map(tag => <Chip key={tag} active={tags.includes(tag)} onClick={() => setTags(tags.includes(tag) ? tags.filter(item => item !== tag) : [...tags, tag])}>{tag}</Chip>)}</div>
    <label className="field"><span>Comment</span><textarea value={comment} maxLength={300} onChange={event => setComment(event.target.value)} placeholder="On time and great with customers." /></label>
    <p className="prototype-label">Reviews appear on profiles only after both sides submit.</p>
    <Button disabled={!rating} onClick={() => set({ applicantRatings: { ...applicantRatings, [key]: rating }, ...(id === AISYAH ? { posterReview: { rating, tags, comment: comment.trim() || "On time and great with customers." } } : {}) })}>Submit review</Button>
    <button className="text-link centre" onClick={() => nav(`/poster/applicant/${id}${jobId === "cafe" ? "" : `?job=${jobId}`}`)}>Skip for now</button></Page></Shell>;
}

export function PosterCancelBooking() {
  const nav = useNavigate();
  const { job, applicant, key, jobId, id } = useBooking();
  const { applicantStatuses, set } = useDemo();
  const [reason, setReason] = useState("");
  const [done, setDone] = useState(false);
  if (!job || !applicant) return <Navigate to="/poster/home" replace />;
  if (done) return <Shell nav="poster"><Page className="success-state"><img src={A("/02-mascot/cil-sleep.svg")} alt="" /><StatusChip type="warning">Booking cancelled</StatusChip><h1>Booking cancelled</h1><p>{applicant.name.split(" ")[0]} was notified. {fm(Math.round(jobTotals(job).perWorker * 110) / 100)} will return to your payment method.</p><MoneyLabel /><Button onClick={() => nav("/poster/home")}>Back to home</Button></Page></Shell>;
  return <Shell nav="poster"><Page><TopBar title="Cancel booking" /><h1>Cancel this booking?</h1>
    <div className="summary-card"><h2>{applicant.name}</h2><p>{job.title} · {posterDate(job.date)}</p></div>
    <div className="summary-card"><p>Refund <b>{fm(Math.round(jobTotals(job).perWorker * 110) / 100)} in full</b></p><p>Worker is told <b>Right away</b></p></div><MoneyLabel />
    <h2>Why?</h2><div className="chip-row">{["No longer need help", "Wrong date", "Other"].map(item => <Chip key={item} active={reason === item} onClick={() => setReason(item)}>{item}</Chip>)}</div>
    <Button variant="danger" disabled={!reason} onClick={() => { set({ applicantStatuses: { ...applicantStatuses, [key]: "poster-cancelled" } }); setDone(true); }}>Cancel booking</Button>
    <Button variant="secondary" onClick={() => nav(`/poster/booking/${jobId}/${id}`)}>Keep booking</Button></Page></Shell>;
}

export function PosterPaymentFailed() {
  const nav = useNavigate();
  const { job, applicant, jobId, id } = useBooking();
  if (!job || !applicant) return <Navigate to="/poster/home" replace />;
  return <Shell nav="poster"><Page className="success-state"><AlertCircle className="state-icon danger-icon" /><StatusChip type="danger">Payment failed</StatusChip><h1>Your payment did not go through</h1><p>Your bank did not approve the FPX payment. Nothing was charged and {applicant.name.split(" ")[0]} has not been booked.</p><MoneyLabel />
    <Button onClick={() => nav(`/poster/applicant/${id}${jobId === "cafe" ? "" : `?job=${jobId}`}`)}>Try again</Button><Button variant="secondary" onClick={() => nav("/payout")}>Use another payment method</Button></Page></Shell>;
}

/* ------------------------------------------------------------------ Chats */

type Peer = { id: string; name: string; sub: string; reply: string };
const peersFor = (role: string): Peer[] => role === "poster"
  ? [{ id: "aisyah", name: applicants[0].name, sub: "Weekend café crew", reply: "Thanks! See you at 8am. Should I bring my own apron?" },
     { id: "wei", name: applicants[1].name, sub: "Weekend café crew", reply: "Sounds good. I can confirm by tonight." }]
  : [{ id: "kopi", name: "Kopi Corner · Mazin", sub: "Weekend café crew", reply: "Yes, aprons are provided. Please wear black shoes." },
     { id: "bright", name: "Bright Minds", sub: "Maths tutor, Form 4", reply: "Thanks for your interest. We will reply this week." }];
const seed: Record<string, string> = { aisyah: "Hi Mazin, I can start at 8am on Saturday.", kopi: "Hi Muhammad, thanks for applying. Can you start at 8am?", wei: "Hi Mazin, is the shift still open?", bright: "Hi, thanks for applying to our maths tutor role." };

export function ChatList() {
  const nav = useNavigate();
  const { role, chats } = useDemo();
  const poster = role === "poster";
  const peers = peersFor(role);
  return <Shell nav={poster ? "poster" : "student"}><Page><TopBar title="Messages" />
    {peers.length ? peers.map(peer => { const list = chats[`${role}:${peer.id}`] ?? []; const last = list[list.length - 1]?.text ?? seed[peer.id]; return <button key={peer.id} className="list-row" onClick={() => nav(`/chats/${peer.id}`)}><div className="avatar small">{peer.name.split(" ").map(part => part[0]).slice(0, 2).join("")}</div><span><strong>{peer.name}</strong><small>{peer.sub} · {last}</small></span><ChevronRight /></button>; })
      : <Empty title="No messages yet" text="Chats open after a booking." action={() => nav(-1)} label="Back" />}</Page></Shell>;
}

export function ChatThread() {
  const nav = useNavigate();
  const { peer: peerId = "" } = useParams();
  const { role, chats, set } = useDemo();
  const peer = peersFor(role).find(item => item.id === peerId);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const key = `${role}:${peerId}`;
  const list = chats[key] ?? [];
  useEffect(() => { end.current?.scrollIntoView?.({ block: "end" }); }, [list.length]);
  if (!peer) return <Navigate to="/chats" replace />;
  const send = (event: FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    const current = useDemo.getState().chats[key] ?? [];
    set({ chats: { ...useDemo.getState().chats, [key]: [...current, { from: "me", text: value }] } });
    setText("");
    window.setTimeout(() => {
      const latest = useDemo.getState().chats[key] ?? [];
      useDemo.getState().set({ chats: { ...useDemo.getState().chats, [key]: [...latest, { from: "them", text: peer.reply }] } });
    }, 900);
  };
  return <Shell nav={role === "poster" ? "poster" : "student"}><Page className="chat-page"><TopBar title={peer.name} />
    <div className="chat-log" aria-live="polite"><div className="bubble them">{seed[peer.id]}</div>{list.map((message, index) => <div key={index} className={`bubble ${message.from}`}>{message.text}</div>)}<div ref={end} /></div>
    <form className="chat-input" onSubmit={send}><input aria-label="Message" placeholder="Write a message" value={text} onChange={event => setText(event.target.value)} /><button className="icon-button send" aria-label="Send" type="submit"><Send /></button></form></Page></Shell>;
}
void gigMoney;
