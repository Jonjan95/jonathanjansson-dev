// "Experience and education" on the home page, newest first.
// Only what Jonathan has chosen to make public: programme, school, city,
// end date, and the LIA placements. Waits for his approval in phase 1.
export interface Entry {
  when: string;
  title: string;
  where: string;
  text?: string;
  /** Marks the entry that is happening now. */
  now?: boolean;
}

export const experience: Entry[] = [
  {
    when: "25 Jan – 16 Apr 2027",
    title: "Second LIA",
    where: "Open · Malmö, Lund or remote",
    text: "Looking for a team that builds and tests real software.",
  },
  {
    when: "Oct 2026 – now",
    title: "LIA, test automation and CI/CD",
    where: "VertiGIS",
    text: "Bringing in Playwright E2E tests and building the frontend CI/CD pipeline.",
    now: true,
  },
  {
    when: "Graduates May 2027",
    title: "Systems developer student",
    where: "Jensen YH, Malmö",
  },
];
