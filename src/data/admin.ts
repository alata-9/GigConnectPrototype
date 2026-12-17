export const AISYAH = "aisyah-rahman";

export type AdminUser = { id: string; name: string; type: "Student" | "Poster"; org: string; email: string; joined: string; verified: string; reports: number };
export const adminUsers: AdminUser[] = [
  { id: "u-aisyah", name: "Muhammad Hafiy", type: "Student", org: "Taylor’s University", email: "muhammad.hafiy@example.edu.my", joined: "17 Dec 2026", verified: "Student ID verified", reports: 1 },
  { id: "u-wei", name: "Alif Faisal", type: "Student", org: "Taylor’s University · International", email: "intl.student@example.edu.my", joined: "15 Dec 2026", verified: "In review", reports: 0 },
  { id: "u-daniel", name: "Daniel Tan", type: "Student", org: "Sunway University", email: "daniel.tan@example.edu.my", joined: "2 Dec 2026", verified: "Student ID verified", reports: 0 },
  { id: "u-nurul", name: "Nurul Aina", type: "Student", org: "Universiti Malaya", email: "nurul.aina@example.edu.my", joined: "28 Nov 2026", verified: "Student ID verified", reports: 0 },
  { id: "u-zul", name: "Zulkifli Ahmad", type: "Student", org: "UCSI University", email: "zulkifli.ahmad@example.edu.my", joined: "20 Nov 2026", verified: "Student ID verified", reports: 2 },
  { id: "u-farah", name: "Mazin Ahmed · Kopi Corner", type: "Poster", org: "SSM verified business", email: "mazin.ahmed@example.my", joined: "10 Nov 2026", verified: "ID and SSM verified", reports: 0 },
  { id: "u-wang", name: "Wang Zican · Campus Events", type: "Poster", org: "ID verified", email: "wang.zican@example.my", joined: "17 Dec 2026", verified: "ID verified", reports: 0 },
  { id: "u-nadia", name: "Nadia Karim · Campus Events", type: "Poster", org: "ID verified", email: "nadia@campusevents.example.my", joined: "3 Nov 2026", verified: "ID verified", reports: 0 },
  { id: "u-hana", name: "Hana Yusof · Book Nook", type: "Poster", org: "SSM verified business", email: "hana@booknook.example.my", joined: "29 Oct 2026", verified: "ID and SSM verified", reports: 1 },
];

export type CaseKind = "Verification" | "Dispute";
export type AdminCase = {
  id: string; kind: CaseKind; person: string; title: string; waiting: string; seededDecision?: { decision: string; reason: string };
  checks?: [string, "Passed" | "Failed" | "Could not check"][];
  nameProfile?: string; nameId?: string; international?: boolean;
  dispute?: { job: string; poster: string; worker: string; held: number; posterSays: string; workerSays: string };
};
export const adminCases: AdminCase[] = [
  { id: "V-1042", kind: "Verification", person: "Muhammad Hafiy", title: "Student ID check", waiting: "3 days", nameProfile: "Muhammad Hafiy", nameId: "Muhammad Hafiy",
    checks: [["Photo is clear", "Passed"], ["Selfie matches ID", "Passed"], ["ID is current", "Passed"], ["Name matches profile", "Passed"]] },
  { id: "V-1047", kind: "Verification", person: "Alif Faisal", title: "Student ID check · international", waiting: "2 days", nameProfile: "Alif Faisal", nameId: "Alif Faisal", international: true,
    checks: [["Photo is clear", "Passed"], ["Selfie matches ID", "Passed"], ["ID is current", "Could not check"], ["Name matches profile", "Passed"]] },
  { id: "V-1051", kind: "Verification", person: "Daniel Tan", title: "Student ID check", waiting: "1 day", nameProfile: "Daniel Tan", nameId: "Daniel Tan Wei Jie",
    checks: [["Photo is clear", "Passed"], ["Selfie matches ID", "Passed"], ["ID is current", "Passed"], ["Name matches profile", "Failed"]] },
  { id: "D-0318", kind: "Dispute", person: "Mazin Ahmed · Muhammad Hafiy", title: "Weekend café crew", waiting: "1 day",
    dispute: { job: "Weekend café crew · Sat 19 Dec", poster: "Mazin Ahmed · Kopi Corner", worker: "Muhammad Hafiy", held: 105.6, posterSays: "Worker did not show up. Waited 30 minutes, no reply.", workerSays: "Checked in at 7:58am by scanning the QR code at the counter." } },
  { id: "V-1033", kind: "Verification", person: "Nurul Aina", title: "Student ID check", waiting: "Decided", nameProfile: "Nurul Aina", nameId: "Nurul Aina", seededDecision: { decision: "Approved", reason: "All checks passed." },
    checks: [["Photo is clear", "Passed"], ["Selfie matches ID", "Passed"], ["ID is current", "Passed"], ["Name matches profile", "Passed"]] },
  { id: "D-0290", kind: "Dispute", person: "Hana Yusof · Zulkifli Ahmad", title: "Library shelver", waiting: "Decided", seededDecision: { decision: "Released to worker", reason: "Check-in and checklist confirmed the shift." },
    dispute: { job: "Library shelver · Fri 11 Dec", poster: "Hana Yusof · Book Nook", worker: "Zulkifli Ahmad", held: 57.2, posterSays: "Shelves were not finished.", workerSays: "All 4 hours were completed. Photo proof uploaded." } },
];

export type AdminReport = { id: string; reporter: string; reported: string; kind: "Users" | "Jobs" | "Bookings"; reason: string; details: string; when: string; leads: string };
export const adminReports: AdminReport[] = [
  { id: "RP-0043", reporter: "Daniel Tan", reported: "Muhammad Hafiy", kind: "Users", reason: "No-show", details: "Did not arrive for the Sunday event shift.", when: "2 days ago", leads: "Open dispute D-0318 is related to the same user." },
  { id: "RP-0046", reporter: "Nurul Aina", reported: "Weekend brand promoter · Northstar Events", kind: "Jobs", reason: "Asked me to pay a deposit", details: "They asked for RM50 before I could start.", when: "1 day ago", leads: "Review the job. A suspension removes it from student search." },
  { id: "RP-0049", reporter: "Mazin Ahmed", reported: "Booking B-2203", kind: "Bookings", reason: "Worker did not show up", details: "Waited 30 minutes, no reply.", when: "Today", leads: "Payment is held while D-0318 is reviewed." },
];

export type AdminPayment = { id: string; booking: string; job: string; worker: string; poster: string; amount: number; fee: number; seeded?: "Held" | "Released" | "Frozen" | "Failed"; note: string };
export const adminPayments: AdminPayment[] = [
  { id: "P-5520", booking: "B-2203", job: "Weekend café crew", worker: "Muhammad Hafiy", poster: "Kopi Corner", amount: 96, fee: 9.6, note: "Follows the live booking in the app." },
  { id: "P-5521", booking: "B-2210", job: "Event usher", worker: "Daniel Tan", poster: "Sunway Convention", amount: 120, fee: 12, seeded: "Failed", note: "The poster’s bank did not approve the payment. Nobody was charged." },
  { id: "P-5498", booking: "B-2187", job: "Library shelver", worker: "Zulkifli Ahmad", poster: "Book Nook", amount: 52, fee: 5.2, seeded: "Released", note: "Released automatically after 48 hours." },
  { id: "P-5530", booking: "B-2215", job: "Social media helper", worker: "Nurul Aina", poster: "Kraf Kita", amount: 110, fee: 11, seeded: "Frozen", note: "Frozen while a report is reviewed." },
];

export type DataRequest = { id: string; person: string; kind: string; received: string; due: string; seededDone?: boolean; note: string };
export const dataRequests: DataRequest[] = [
  { id: "R-0007", person: "Muhammad Hafiy", kind: "Delete my data", received: "14 Dec 2026", due: "[VERIFY-MY] deadline", note: "Student asked to delete their account and ID photos." },
  { id: "R-0009", person: "Mazin Ahmed", kind: "Access my data", received: "9 Dec 2026", due: "[VERIFY-MY] deadline", seededDone: true, note: "Export sent by email." },
  { id: "R-0011", person: "Daniel Tan", kind: "Correct my name", received: "16 Dec 2026", due: "[VERIFY-MY] deadline", note: "Name on profile should match the name on the student ID." },
];

export const seedAudit = [
  { id: "S-1", at: new Date("2026-12-15T10:12:00+08:00").getTime(), admin: "Hafiz Omar", action: "Approved verification", target: "V-1033 · Nurul Aina", reason: "All checks passed." },
  { id: "S-2", at: new Date("2026-12-14T16:40:00+08:00").getTime(), admin: "Demo Admin", action: "Released payment", target: "D-0290 · Library shelver", reason: "Check-in and checklist confirmed the shift." },
  { id: "S-3", at: new Date("2026-12-13T09:05:00+08:00").getTime(), admin: "Mei Ling Tan", action: "Suspended job", target: "Pop-up retail helper", reason: "Poster asked workers for a deposit." },
  { id: "S-4", at: new Date("2026-12-11T14:30:00+08:00").getTime(), admin: "Demo Admin", action: "Updated master data", target: "Universities · UCSI University", reason: "Office email corrected." },
];

export const universities = [
  { name: "Taylor’s University", office: "intl.office@taylors.example.my", days: 14 },
  { name: "Sunway University", office: "intl@sunway.example.my", days: 14 },
  { name: "Universiti Malaya", office: "intl@um.example.my", days: 14 },
  { name: "UCSI University", office: "intl@ucsi.example.my", days: 14 },
  { name: "Monash University Malaysia", office: "intl@monash.example.my", days: 14 },
];
