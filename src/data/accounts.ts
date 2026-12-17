import { applicants } from "./mock";

export const PASSWORD = "password1234";
export type Account = { email: string; name: string; role: "student" | "poster" | "admin" };
export const ACCOUNTS: Account[] = [
  { email: "muhammad.hafiy@example.edu.my", name: "Muhammad Hafiy", role: "student" },
  { email: "alif.faisal@example.edu.my", name: "Alif Faisal", role: "student" },
  { email: "mazin.ahmed@example.my", name: "Mazin Ahmed", role: "poster" },
  { email: "wang.zican@example.my", name: "Wang Zican", role: "poster" },
  { email: "admin@gigconnect.example.my", name: "Admin", role: "admin" },
];
export const STUDENTS = ["Muhammad Hafiy", "Alif Faisal"];

/** The signed-in student is applicant #1 on the poster side; the other group member is applicant #2. */
export function personalise(student: string) {
  const first = student || STUDENTS[0];
  const other = STUDENTS.find(name => name !== first) ?? STUDENTS[1];
  if (applicants[0]) applicants[0].name = first;
  if (applicants[1]) applicants[1].name = other;
}
