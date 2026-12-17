# GigConnect demo script (Capstone 1, PRJ63504)

Target length: 8 to 10 minutes. Show it from your laptop in Chrome, full screen, zoom 100%.

## Before you present (do this tonight and again 15 minutes before)

1. Open the live Netlify link. Locally, without the shared backend: `npm install`, then `npm run build && npm run preview`.
2. Click **Reset demo** (left panel) so every screen starts clean. On the live link this clears the shared data for everyone, so do it only before you start, never while other groups are testing. The wallet starts at RM 0.00 on purpose: the money arrives during the story.
3. Record a backup screen video of the full run below (Windows: Win+Alt+R, Mac: Cmd+Shift+5). If anything breaks on the day, play the video.
4. Close other tabs, turn off notifications, plug in the charger.

## Demo accounts (password for all: `password1234`)

| Role | Name | Email |
|---|---|---|
| Student | Muhammad Hafiy | muhammad.hafiy@example.edu.my |
| Student | Alif Faisal | alif.faisal@example.edu.my |
| Poster | Mazin Ahmed | mazin.ahmed@example.my |
| Poster | Wang Zican | wang.zican@example.my |
| Admin | Demo Admin | admin@gigconnect.example.my (then code **123456**) |

The student who logs in is the applicant the poster sees first. The other student appears as the second applicant. Both posters manage the same business (Kopi Corner) in this prototype.

Other demo codes: email confirmation **123456**, venue check-in code **2468**, reset password code **123456**.

The left panel (Student / Poster / Admin, Reset demo, Simulate offline) is for you. Say "this panel is only for the prototype".

## The story (one gig, three roles)

Weekend café crew, Kopi Corner, Sat 19 Dec 2026, RM16/hr x 6 hrs.

### 1. Problem and users (30 s, no clicking)
Students need quick, safe part-time work. Small businesses need trusted help at short notice. Both sides worry about trust and getting paid. GigConnect is verified, with payment held until the work is done.

### 2. Student finds a gig (1.5 min)
- Log in as Muhammad. On Home type "usher" in search, then clear it. Open **Filters**, choose 3 km, show results, then Reset.
- Say: "Every poster is verified. Nobody pays to apply."
- Open **Weekend café crew**. Point at the fee breakdown (10% platform fee) and "Never pay to apply".
- Tap **Apply now**, type a short message, **Send application**.

### 3. Poster accepts and pays (1.5 min)
- Switch to **Poster** (left panel), log in as Mazin if asked. Home shows open jobs, applicants and held money.
- **Review applicants**, open the student, tap **Accept and pay RM 105.60**.
- Say: "The money is held, not paid out. Poster pays RM105.60 for a RM96 job: worker pay plus our 10% fee." Point at the "Simulated payment (prototype)" label.
- Optional (20 s): open a second applicant and **Decline**, to show both outcomes.

### 4. Gig day (2 min)
- Switch to **Student**. **My gigs**, **Upcoming**: the café gig is now there because the poster accepted. Tap it.
- Tap **Scan QR to check in**, then **Simulate scan** ("Enter code instead" with 2468 is the fallback).
- Tick the three checklist items, tap the proof photo card, **Submit completion**.
- Optional safety feature (20 s): **Share my shift** before checking in.

### 5. Poster releases payment and rates (1 min)
- Switch to **Poster**. Open the student, **Review completed work**, **Approve and release RM 96.00**.
- Rate 5 stars, pick a tag, **Submit review**.
- Say: "If the poster does nothing, payment releases automatically after 48 hours."

### 6. Student gets paid (1 min)
- Switch to **Student**, open **Wallet**: balance is now RM 96.00. Open **Transactions** to show the credit.
- **Withdraw**, tap RM 50, confirm. Balance becomes RM 46.00.
- Open **Rate Kopi Corner** from Profile or the payment screen, submit. Say: "Reviews show on profiles only after both sides submit, so nobody can retaliate."

### 7. Trust and safety: admin (2 min)
- Switch to **Admin**, sign in with the 6-digit code 123456.
- **Review queue**: open V-1047 (international student awaiting university reply) and talk through the checks.
- Open **D-0318** (poster says no-show, worker says checked in). Click **Decide dispute**, pick "Released to worker", type a reason, confirm.
- **Payments**: the café payment row reflects the live booking. **Audit log**: your decision is recorded with who, what and why.
- **Jobs**: suspend one listing with a reason. Back in the student app that job has disappeared from search.
- Mention: Users, Reports, Data requests, Master data, Admin accounts, and the Loading / Error toggle (top right) for the designed states.

### 8. Close (30 s)
Next steps: real backend (Flutter app plus API and PostgreSQL), real payment gateway, real ID verification, Play Store and App Store release.

## Likely questions and safe answers

- **Is the payment real?** No, simulated, and labelled on every money screen.
- **Where is the data?** On the live link, accounts (hashed passwords) and the shared demo data are stored on Netlify (Netlify Functions + Netlify Blobs), so two devices see the same jobs and applications within about 3 seconds. Payments, QR scan and email codes are simulated. A production version would use a relational database with per-user records and real authentication.
- **Why 48 hours auto-release?** Protects workers from unresponsive posters.
- **International students?** They tick "international student" at signup. The university's international office confirms by one-time link, and they cannot apply until it does (try `/international-office`).
- **What about dark mode, long-term jobs?** Out of scope for this release. Long-term jobs show "Coming soon".

## Extra paths you can show if asked
- Two devices: log in as Mazin (poster) on a laptop and Alif (student) on a phone. Post a job on the laptop; it appears on the phone. Apply on the phone; the application appears on the laptop.
- Failed states: Poster > applicant > "Preview payment failed". Student > Withdraw > "Preview failed state". Wrong password 3 times locks log in for 1 minute.
- Forgot password: Log in > Forgot password? > code 123456.
- Cancel: Student > Upcoming > Cancel this gig (free, or "Preview late cancellation"). Poster > Booking details > Cancel booking.
- Chats: the speech-bubble icon on each home screen. The other side replies after a second.
- Report a problem: the flag on a gig, or Rate screen. It appears in Admin > Reports straight away.

## If something goes wrong on the day
1. Click **Reset demo**, then log in again. This clears everything, for every device on the live link.
2. If the page is blank, reload the browser. The state is saved, so you keep your place.
3. If it still fails, play the backup video and keep talking.

## Known limits (say these before anyone asks)
- One shared demo room: everyone on the live link sees the same data, and "Reset demo" clears it for everyone.
- One active student at a time: if two students apply and get booked at the same moment, the screens follow whoever logged in last.
- New posters see the Kopi Corner business profile; business names from sign-up are not stored.
- The four group accounts and the admin keep the password `password1234`; "Forgot password" works only for accounts created by sign-up.
