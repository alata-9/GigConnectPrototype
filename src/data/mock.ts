export type Gig = {
  id: string;
  title: string;
  company: string;
  category: string;
  place: string;
  date: string;
  time: string;
  pay: string;
  distance: string;
  tags: string[];
};

export const gigs: Gig[] = [
  { id: "cafe", title: "Weekend café crew", company: "Kopi Corner", category: "Food & retail", place: "Sunway University", date: "Sat 19 Dec 2026", time: "8:00am – 2:00pm", pay: "RM16/hr", distance: "2.1 km", tags: ["Barista", "4 spots"] },
  { id: "usher", title: "Event usher", company: "Sunway Convention", category: "Events", place: "Sunway Pyramid", date: "Sun 20 Dec 2026", time: "10:00am – 6:00pm", pay: "RM120/day", distance: "4.8 km", tags: ["Events", "8 spots"] },
  { id: "tutor", title: "Maths tutor, Form 4", company: "Bright Minds", category: "Tutoring", place: "Online", date: "Tue 22 Dec 2026", time: "7:00pm – 9:00pm", pay: "RM40/hr", distance: "Remote", tags: ["Tutoring", "Online"] },
  { id: "retail", title: "Pop-up retail helper", company: "Local Market", category: "Food & retail", place: "SS15 Subang", date: "Sun 27 Dec 2026", time: "11:00am – 5:00pm", pay: "RM18/hr", distance: "3.2 km", tags: ["Retail", "2 spots"] },
  { id: "photo", title: "Event photo assistant", company: "Frame Studio", category: "Events", place: "Petaling Jaya", date: "Fri 25 Dec 2026", time: "3:00pm – 10:00pm", pay: "RM150/day", distance: "6.4 km", tags: ["Canva", "Events"] },
  { id: "library", title: "Library inventory helper", company: "Taylor's University", category: "Other", place: "Lakeside Campus", date: "Mon 21 Dec 2026", time: "9:00am – 1:00pm", pay: "RM15/hr", distance: "0.4 km", tags: ["Campus", "4 hours"] },
  { id: "promoter", title: "Weekend brand promoter", company: "Northstar Events", category: "Events", place: "1 Utama", date: "Sat 2 Jan 2027", time: "12:00pm – 8:00pm", pay: "RM140/day", distance: "9.1 km", tags: ["Events", "BM + English"] },
  { id: "design", title: "Social media helper", company: "Kraf Kita", category: "Other", place: "Remote", date: "Wed 23 Dec 2026", time: "Flexible · 5 hours", pay: "RM22/hr", distance: "Remote", tags: ["Canva", "Remote"] }
];

export const applicants = [
  {
    id: "aisyah-rahman",
    name: "Muhammad Hafiy",
    university: "Taylor’s University",
    about: "Friendly software engineering student with café service and Canva experience.",
    skills: ["Barista", "Canva", "Customer service"],
  },
  {
    id: "wei-chen",
    name: "Alif Faisal",
    university: "Taylor’s University",
    about: "Reliable business student with event registration, cash handling and customer service experience.",
    skills: ["Events", "Cash handling", "Customer service"],
  },
  {
    id: "nur-iman",
    name: "Nur Iman",
    university: "Taylor’s University",
    about: "Communications student who enjoys busy team environments and has helped at campus events.",
    skills: ["Events", "Teamwork", "Social media"],
  },
  {
    id: "daniel-lee",
    name: "Daniel Lee",
    university: "Taylor’s University",
    about: "Hospitality student with front-of-house experience and a calm, helpful approach during busy shifts.",
    skills: ["Hospitality", "Food service", "Teamwork"],
  },
];

export const queues = [
  { id: "V-1042", type: "Verification", name: "Alif Faisal", status: "Open" },
  { id: "D-0318", type: "Dispute", name: "Kopi Corner", status: "Open" },
  { id: "R-0007", type: "Report", name: "Misleading job details", status: "Open" },
  { id: "P-5521", type: "Payment", name: "Release delayed", status: "Open" },
  { id: "S-0031", type: "Support", name: "Muhammad Hafiy", status: "Resolved" }
];
