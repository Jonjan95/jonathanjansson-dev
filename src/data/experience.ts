// "Experience and education" on the home page, newest first.
// Only what Jonathan has chosen to make public: programme, school, city,
// end date, and where he works now.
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
    when: "Oct 2026 – now",
    title: "Test automation and CI/CD",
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
