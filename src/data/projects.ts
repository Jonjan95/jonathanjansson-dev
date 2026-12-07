// The project cards on the home page, in order.
// Each id needs a matching `.art-<id>` gradient in src/styles/home.css.
export type CardSize = "wide" | "half" | "small";

export interface Project {
  id: string;
  kicker: string;
  title: string;
  blurb: string;
  /** The green status line at the bottom of the card. */
  proof: string;
  /** The large faint figure in the card's corner. */
  figure: string;
  size: CardSize;
  /** Path of the case page, or null when the card has none yet. */
  href: string | null;
}

export const projects: Project[] = [
  {
    id: "jumps",
    kicker: "WoW addon · Forever",
    title: "Jumps",
    blurb: "A guild leaderboard for jumping, with duels, 100+ challenges and a weekly goal. Syncs between players with no server.",
    proof: "50 / 50 scenarios pass before every release",
    figure: "50",
    size: "wide",
    href: "/work/jumps/",
  },
  {
    id: "aitest",
    kicker: "Full-stack app",
    title: "AI-Powered Test Engineer",
    blurb: "Turns user stories into test cases and runnable Playwright code.",
    proof: "55 backend tests",
    figure: "55",
    size: "half",
    href: null,
  },
  {
    id: "jobagent",
    kicker: "Side project · Java 21",
    title: "JobAgent",
    blurb: "Matches job ads against a profile and drafts letters for me to review.",
    proof: "Unit and E2E tests in every phase",
    figure: "E2E",
    size: "half",
    href: null,
  },
  {
    id: "riffle",
    kicker: "Game · Unity 6",
    title: "Riffle",
    blurb: "A cozy incremental game with a playable Windows build.",
    proof: "Played through as a real build",
    figure: "v0",
    size: "small",
    href: null,
  },
  {
    id: "addons",
    kicker: "WoW addons",
    title: "Windfall, SealTracker, NogSkeleton, SmartFavoriteMount",
    blurb: "Small addons for the Forever and Retail clients.",
    proof: "Tried in game before every release",
    figure: "4",
    size: "small",
    href: null,
  },
  {
    id: "idlegame",
    kicker: "Game · React",
    title: "IdleGame",
    blurb: "An incremental RPG in the browser, in React, TypeScript and Vite.",
    proof: "Typed end to end",
    figure: "TS",
    size: "small",
    href: null,
  },
];
