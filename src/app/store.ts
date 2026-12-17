import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const memory = new Map<string, string>();
const safeStorage = {
  getItem: (k: string) => { try { return window.localStorage.getItem(k); } catch { return memory.get(k) ?? null; } },
  setItem: (k: string, v: string) => { try { window.localStorage.setItem(k, v); } catch { memory.set(k, v); } },
  removeItem: (k: string) => { try { window.localStorage.removeItem(k); } catch { memory.delete(k); } },
};

export type PosterJobDraft = {
  title: string;
  category: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  address: string;
  hourlyRate: string;
  spots: string;
};

export type PublishedPosterJob = PosterJobDraft & { id: string; cancelled: boolean };

export const posterJobDefaults: PosterJobDraft = {
  title: "Weekend café crew",
  category: "Food & retail",
  description: "Take orders and run food during the weekend breakfast rush. Training and meals included.",
  date: "2026-12-19",
  startTime: "08:00",
  endTime: "14:00",
  address: "5 Jalan Universiti PJS 11, Petaling Jaya",
  hourlyRate: "16.00",
  spots: "4",
};

export type ApplicantStatus = "approved" | "declined" | "paid" | "cancelled" | "poster-cancelled";
export type Txn = { id: string; title: string; sub: string; amount: number; when: string };
export type ChatMsg = { from: "me" | "them"; text: string };
export type Review = { rating: number; tags: string[]; comment: string };
export type FiledReport = { id: string; by: "student" | "poster"; reason: string; details: string; at: number };
export type Decision = { decision: string; reason: string; at: number };
export type AuditEntry = { id: string; at: number; admin: string; action: string; target: string; reason: string };
export type AdminAccount = { id: string; name: string; email: string; role: "Super admin" | "Admin"; status: "Active" | "Removed" };

type DemoState = {
  role: "student" | "poster" | "admin";
  offline: boolean;
  applied: boolean;
  studentApplications: Record<string, string>;
  studentEmail: string;
  studentName: string;
  posterName: string;
  studentInternational: boolean;
  officeAnswer: "" | "yes" | "no";
  studentEmailConfirmed: boolean;
  studentCodeResendAt: number;
  studentVerificationFailures: number;
  loginFailures: number;
  completed: boolean;
  paid: boolean;
  posterVerified: boolean;
  draftJob: PosterJobDraft;
  posterJobs: PublishedPosterJob[];
  applicantStatuses: Record<string, ApplicantStatus>;
  applicantRatings: Record<string, number>;
  skills: string[];
  // gig day (the café job, worked by the signed-in student)
  checkedIn: boolean;
  checkedInAt: string;
  tasks: boolean[];
  proofUploaded: boolean;
  submitted: boolean;
  shiftShared: boolean;
  trustedContact: string;
  lateCancel: boolean;
  // reviews
  studentReview: Review | null;
  posterReview: Review | null;
  // wallet
  withdrawals: Txn[];
  payout: string;
  // settings
  notificationsOn: boolean;
  gigUpdatesOn: boolean;
  // chat and reports
  chats: Record<string, ChatMsg[]>;
  passwords: Record<string, string>;
  activeStudent: string;
  gigDayJob: string;
  registered: { email: string; name: string; role: "student" | "poster" }[];
  lockedUntil: number;
  reports: FiledReport[];
  // admin
  adminAuthenticated: boolean;
  adminFailures: number;
  adminName: string;
  suspendedJobs: string[];
  userStatus: Record<string, "active" | "suspended">;
  cases: Record<string, Decision>;
  dataRequests: Record<string, Decision>;
  audit: AuditEntry[];
  accounts: AdminAccount[];
  resolved: string[];
  setRole: (role: DemoState["role"]) => void;
  toggleOffline: () => void;
  set: (patch: Partial<DemoState>) => void;
  resolve: (id: string) => void;
  log: (action: string, target: string, reason: string) => void;
  reset: () => void;
};

export const initial = {
  role: "student" as const,
  offline: false,
  applied: false,
  studentApplications: {} as Record<string, string>,
  studentEmail: "",
  studentName: "",
  posterName: "Mazin Ahmed",
  studentInternational: false,
  officeAnswer: "" as "" | "yes" | "no",
  studentEmailConfirmed: false,
  studentCodeResendAt: 0,
  studentVerificationFailures: 0,
  loginFailures: 0,
  completed: false,
  paid: false,
  posterVerified: false,
  draftJob: posterJobDefaults,
  posterJobs: [{ ...posterJobDefaults, id: "cafe", cancelled: false }] as PublishedPosterJob[],
  applicantStatuses: {} as Record<string, ApplicantStatus>,
  applicantRatings: {} as Record<string, number>,
  skills: ["Barista", "Canva"],
  checkedIn: false,
  checkedInAt: "",
  tasks: [false, false, false],
  proofUploaded: false,
  submitted: false,
  shiftShared: false,
  trustedContact: "Mum · +60 12 777 0102",
  lateCancel: false,
  studentReview: null as Review | null,
  posterReview: null as Review | null,
  withdrawals: [] as Txn[],
  payout: "Maybank ··4021",
  notificationsOn: true,
  gigUpdatesOn: true,
  chats: {} as Record<string, ChatMsg[]>,
  passwords: {} as Record<string, string>,
  activeStudent: "",
  gigDayJob: "",
  registered: [] as { email: string; name: string; role: "student" | "poster" }[],
  lockedUntil: 0,
  reports: [] as FiledReport[],
  adminAuthenticated: false,
  adminFailures: 0,
  adminName: "Demo Admin",
  suspendedJobs: [] as string[],
  userStatus: {} as Record<string, "active" | "suspended">,
  cases: {} as Record<string, Decision>,
  dataRequests: {} as Record<string, Decision>,
  audit: [] as AuditEntry[],
  accounts: [
    { id: "a1", name: "Demo Admin", email: "admin@gigconnect.example.my", role: "Super admin", status: "Active" },
    { id: "a2", name: "Hafiz Omar", email: "hafiz.omar@example.my", role: "Admin", status: "Active" },
    { id: "a3", name: "Mei Ling Tan", email: "meiling.tan@example.my", role: "Admin", status: "Active" },
  ] as AdminAccount[],
  resolved: [] as string[],
};

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      ...initial,
      setRole: (role) => set({ role }),
      toggleOffline: () => set((s) => ({ offline: !s.offline })),
      set: (patch) => set(patch),
      resolve: (id) => set((s) => ({ resolved: [...s.resolved, id] })),
      log: (action, target, reason) => set({
        audit: [{ id: `L-${Date.now()}-${get().audit.length}`, at: Date.now(), admin: get().adminName, action, target, reason }, ...get().audit],
      }),
      reset: () => set(state => ({ ...initial, registered: state.registered, passwords: state.passwords })),
    }),
    { name: "gigconnect-demo-v2", version: 2, storage: createJSONStorage(() => safeStorage) },
  ),
);

// Keep applicant names in step with the persisted student after a reload.
import("../data/accounts").then(({ personalise }) => {
  const apply = () => { const state = useDemo.getState(); personalise(state.activeStudent || state.studentName); };
  apply();
  let last = useDemo.getState().activeStudent;
  useDemo.subscribe(state => { if (state.activeStudent !== last) { last = state.activeStudent; apply(); } });
});
