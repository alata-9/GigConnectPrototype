# GigConnect clickable prototype

A front-end-only React, TypeScript, Tailwind and React Router prototype using the supplied GigConnect “Soft Signal” brand assets.

## Run

```sh
npm install
npm run dev
```

## Demo accounts

All demo accounts use `password1234`.

- Student: `aisyah.rahman@example.edu.my`
- Poster: `farah@example.my`
- Admin: any email containing `admin`

The role switcher and **Reset demo** control sit outside the mobile frame. Reset clears the persistent Zustand demo store.

## Main routes

- `/` welcome and onboarding
- `/student/home`, `/student/gig/cafe`, `/student/my-gigs`, `/student/wallet`, `/student/profile`
- `/poster/home`, `/poster/post-job/1`, `/poster/applicants`, `/poster/job`
- `/admin/login`, `/admin`
- `/international-office`
- `/state/:name` reachable error, empty, cancellation and payment states

The mobile student and poster experiences are designed for 390 × 844. Admin uses a desktop layout.

## Demo build notes (v2)
- Run: `npm install`, then `npm run dev` (development) or `npm run build && npm run preview` (recommended for presenting).
- Full presenter walkthrough and accounts: see `DEMO-SCRIPT.md`.
- Demo state is stored in the browser (key `gigconnect-demo-v2`). Use **Reset demo** in the left panel to start clean.

## Shared backend (Netlify Functions + Netlify Blobs)

`netlify/functions/api.ts` stores accounts (scrypt-hashed passwords) and the shared demo state in Netlify Blobs.
Sign-up, login, posted jobs, applications, bookings and payments are shared across every browser that opens the site.
If the function is not deployed, the app falls back to the browser-only mode automatically.
Deploy by dropping the whole project folder (this source) on Netlify; do not drop only `dist`, or the function is not included.
