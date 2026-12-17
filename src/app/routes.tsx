import { Navigate, Outlet, createMemoryRouter } from "react-router";
import { Root, Welcome, AccountType, Login, Signup, Verify, GigDetail, Apply, ApplicationSent, EditProfile, AIHelper, StudentMap, PosterHome, PostJob, PosterJob, Applicants, ApplicantProfile, PosterProfile, InternationalOffice, SimpleState, NotFound } from "./screens";
import { StudentHomeV2, MyGigsV2, ScanCheckIn, GigDayV2, ShareShift, PaymentReleasedV2, RateEmployer, ReportProblem, WalletV2, Transactions, TransactionDetail, Withdraw, WithdrawResult, PayoutAccount, ProfileV2, ReviewsScreen, CancelGig, CancelDone, ApplicationDeclined, SettingsScreen, ResetPassword, NotificationsV2, NotificationPermission, InReview } from "./student2";
import { PosterBooking, PosterReviewWork, PosterRate, PosterCancelBooking, PosterPaymentFailed, ChatList, ChatThread } from "./poster2";
import { AdminSignIn, AdminQueue, AdminCaseDetail, AdminUsers, AdminJobs, AdminReports, AdminPayments, AdminData, AdminAudit, AdminMasterData, AdminAccounts, AdminMyAccount } from "./admin";
import { useDemo } from "./store";
import { StudentSignup, ConfirmStudentEmail, StudentVerified, StudentVerificationFailed, StudentVerificationRejected } from "./screens";

function AdminGate() {
  const adminAuthenticated = useDemo((state) => state.adminAuthenticated);
  return adminAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />;
}

export const router = createMemoryRouter([
  { path: "/", Component: Root, children: [
    { index: true, Component: Welcome },
    { path: "account-type", Component: AccountType },
    { path: "login", Component: Login },
    { path: "signup/student", Component: StudentSignup },
    { path: "signup/:role", Component: Signup },
    { path: "verify/:role", Component: Verify },
    { path: "student/confirm-email", Component: ConfirmStudentEmail },
    { path: "student/verification/success", Component: StudentVerified },
    { path: "student/verification/failed", Component: StudentVerificationFailed },
    { path: "student/verification/rejected", Component: StudentVerificationRejected },
    { path: "student/home", Component: StudentHomeV2 },
    { path: "student/gig/:id", Component: GigDetail },
    { path: "student/apply/:id", Component: Apply },
    { path: "student/application-sent", Component: ApplicationSent },
    { path: "student/application-sent/:id", Component: ApplicationSent },
    { path: "student/my-gigs", Component: MyGigsV2 },
    { path: "student/gig-day", Component: GigDayV2 },
    { path: "student/payment-released", Component: PaymentReleasedV2 },
    { path: "student/wallet", Component: WalletV2 },
    { path: "student/profile", Component: ProfileV2 },
    { path: "student/profile/edit", Component: EditProfile },
    { path: "student/profile/ai-helper", Component: AIHelper },
    { path: "student/map", Component: StudentMap },
    { path: "student/notifications", Component: NotificationsV2 },
    { path: "student/notifications/enable", Component: NotificationPermission },
    { path: "student/verification/in-review", Component: InReview },
    { path: "student/scan", Component: ScanCheckIn },
    { path: "student/share-shift", Component: ShareShift },
    { path: "student/rate", Component: RateEmployer },
    { path: "student/transactions", Component: Transactions },
    { path: "student/transactions/:id", Component: TransactionDetail },
    { path: "student/withdraw", Component: Withdraw },
    { path: "student/withdraw/:kind", Component: WithdrawResult },
    { path: "student/cancel", Component: CancelGig },
    { path: "student/cancel/done", Component: CancelDone },
    { path: "state/application-declined", Component: ApplicationDeclined },
    { path: "settings", Component: SettingsScreen },
    { path: "payout", Component: PayoutAccount },
    { path: "reviews", Component: ReviewsScreen },
    { path: "report", Component: ReportProblem },
    { path: "reset-password", Component: ResetPassword },
    { path: "chats", Component: ChatList },
    { path: "chats/:peer", Component: ChatThread },
    { path: "poster/booking/:jobId/:id", Component: PosterBooking },
    { path: "poster/review/:jobId/:id", Component: PosterReviewWork },
    { path: "poster/rate/:jobId/:id", Component: PosterRate },
    { path: "poster/cancel/:jobId/:id", Component: PosterCancelBooking },
    { path: "poster/payment-failed/:jobId/:id", Component: PosterPaymentFailed },
    { path: "poster/home", Component: PosterHome },
    { path: "poster/post-job", element: <Navigate to="/poster/post-job/1" replace /> },
    { path: "poster/post-job/:step", Component: PostJob },
    { path: "poster/job/:id/edit/:step", Component: PostJob },
    { path: "poster/job", Component: PosterJob },
    { path: "poster/job/:id", Component: PosterJob },
    { path: "poster/jobs", element: <Navigate to="/poster/home" replace /> },
    { path: "poster/applicants", Component: Applicants },
    { path: "poster/applicant/:id", Component: ApplicantProfile },
    { path: "poster/profile", Component: PosterProfile },
    { path: "admin/login", Component: AdminSignIn },
    { Component: AdminGate, children: [
      { path: "admin", Component: AdminQueue },
      { path: "admin/cases/:id", Component: AdminCaseDetail },
      { path: "admin/users", Component: AdminUsers },
      { path: "admin/jobs", Component: AdminJobs },
      { path: "admin/reports", Component: AdminReports },
      { path: "admin/payments", Component: AdminPayments },
      { path: "admin/data-requests", Component: AdminData },
      { path: "admin/audit", Component: AdminAudit },
      { path: "admin/master-data", Component: AdminMasterData },
      { path: "admin/accounts", Component: AdminAccounts },
      { path: "admin/account", Component: AdminMyAccount },
    ] },
    { path: "international-office", Component: InternationalOffice },
    { path: "state/student-verified", Component: NotFound },
    { path: "state/verification-failed", Component: NotFound },
    { path: "state/:name", Component: SimpleState },
    { path: "*", Component: NotFound }
  ] }
]);

// Test hook: only present in audit builds (vite build --mode audit), never in production.
if (import.meta.env.MODE === "audit") (window as unknown as { __router: typeof router }).__router = router;
