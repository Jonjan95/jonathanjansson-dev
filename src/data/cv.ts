import { site } from "./site";

// Edit here for both /cv/ and the PDF. Site-wide contact details come from site.ts.
const profileAddress = (url: string) => url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

export const cv = {
  role: "Software development student",
  location: "Malmö, Sweden",
  profile: "I’m studying software development in Malmö, with a focus on Java and test automation. Many of my projects start with something I find myself needing or a fun idea my friends and I come up with together.",
  availability: {
    title: "Seeking a second internship (LIA 2)",
    dates: "25 January – 16 April 2027",
    text: "Software development or test automation in Skåne. Open to hybrid work.",
  },
  skillsTitle: "Technical Skills",
  languagesTitle: "Languages and Licence",
  languages: "Swedish (native) · English (fluent) · Category B driving licence",
  contacts: [
    { label: site.email, href: "mailto:" + site.email },
    { label: new URL(site.url).hostname, href: site.url },
    { label: profileAddress(site.links.github), href: site.links.github },
    ...(site.links.linkedin ? [{ label: profileAddress(site.links.linkedin), href: site.links.linkedin }] : []),
  ],
};

// When a role ends, mark it previous, update its dates and put the new role first.
export interface Entry {
  kind: "current" | "education" | "previous";
  dates: string;
  title: string;
  where: string;
  city?: string;
  text?: string;
  detail?: string;
}

export const experience: Entry[] = [
  {
    kind: "current",
    dates: "Oct 2026 – Present",
    title: "Test automation intern",
    where: "VertiGIS",
    city: "Staffanstorp",
    detail: "I’m introducing end-to-end testing with Playwright and TypeScript for a new web application that will replace an older system. I work with another tester in Azure DevOps and I’m building the frontend CI/CD pipeline.",
    text: "I’m introducing end-to-end tests with Playwright and building the frontend CI/CD pipeline.",
  },
  {
    kind: "education",
    dates: "Graduating May 2027",
    title: "Software development with a focus on testing",
    where: "Jensen Yrkeshögskola, Malmö",
    detail: "My studies cover Java, Spring Boot, Next.js and MySQL, with a focus on automated testing and test-driven development.",
  },
];

export interface Row {
  title: string;
  subtitle: string;
  date?: string;
  text: string;
  open?: boolean;
  link?: string;
}
export const groups: { title: string; rows: Row[] }[] = [
  { title: "Work Experience", rows: experience.filter(e => e.kind !== "education").map(e => ({
    title: e.title, subtitle: [e.where, e.city].filter(Boolean).join(", "), date: e.dates, open: e.kind === "current",
    text: e.detail ?? e.text ?? ""
  })) },
  { title: "Education", rows: experience.filter(e => e.kind === "education").map(e => ({
    title: e.title, subtitle: e.where, date: e.dates, open: true,
    text: e.detail ?? ""
  })) },
  { title: "Projects", rows: [
    { title: "JobAgent", subtitle: "Java 21, Spring Boot, Spring AI, htmx", text: "I use JobAgent to compare job listings with my skills, check which roles are still open and track my applications.", link: "/#jobagent" },
    { title: "Jumps", subtitle: "Lua, Python, GitHub Actions", text: "My World of Warcraft addon syncs a leaderboard between players without a dedicated server. I simulate duels to test how quickly scores update.", link: "/#jumps" },
    { title: "AI-Powered Test Engineer", subtitle: "Java, Spring Boot, Next.js, PostgreSQL", text: "I built a tool that turns user stories into runnable Playwright tests. It also suggests edge cases and analyses failed runs.", link: site.links.github + "/AI-Powered-Test-Engineer" }
  ] },
  { title: "Additional Work Experience", rows: [
    { title: "Service technician", subtitle: "Saps", date: "Summer 2026", text: "Diagnosed faults in ticket machines, parcel lockers and network equipment. Replaced routers on site." },
    { title: "Warehouse worker", subtitle: "Sandvik", date: "2024 – 2025", text: "Prepared spare parts for international shipping and checked outgoing deliveries." },
    { title: "Warehouse and construction roles", subtitle: "HKScan and Fasad & Betong", date: "2020 – 2023", text: "" },
    { title: "Lead machine operator", subtitle: "Kopparbergs Brewery", date: "2014 – 2019", text: "Operated production machinery, resolved faults and trained colleagues." }
  ] },
  { title: "Previous Education", rows: [
    { title: "Software development", subtitle: "Movant, Malmö", date: "2023 – 2025", text: "C, C++, Python, embedded systems and real-time operating systems." },
    { title: "Network technician", subtitle: "Movant, Lund", date: "2022 – 2023", text: "Network administration, IT support and Active Directory." },
    { title: "Adult education", subtitle: "Komvux, Kristianstad", date: "2019 – 2022", text: "" }
  ] }
];
export const skills = [
  ["Backend", "Java 21, Spring Boot, REST APIs, PostgreSQL, MySQL"],
  ["Frontend", "TypeScript, React, Next.js, HTML, CSS"],
  ["Testing", "Playwright, JUnit, Mockito, Postman"],
  ["Tools", "Git, GitHub Actions, Azure DevOps, Docker, Cloudflare"],
  ["Other", "Python, Lua, C/C++, agentic development"]
];
