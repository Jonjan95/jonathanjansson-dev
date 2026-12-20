// When a role ends, mark it previous, update its dates and put the new role first.
export interface Entry {
  kind: "current" | "education" | "previous";
  dates: string;
  title: string;
  where: string;
  text?: string;
}

export const experience: Entry[] = [
  {
    kind: "current",
    dates: "Oct 2026 – Present",
    title: "Test automation intern",
    where: "VertiGIS",
    text: "I’m introducing end-to-end tests with Playwright and building the frontend CI/CD pipeline.",
  },
  {
    kind: "education",
    dates: "Graduating May 2027",
    title: "Software development with a focus on testing",
    where: "Jensen YH, Malmö",
  },
];
