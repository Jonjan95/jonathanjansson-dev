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
  /** True when the card opens into a case study (src/components/cases/). */
  hasCase: boolean;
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
    hasCase: true,
  },
  {
    id: "aitest",
    kicker: "Full-stack app",
    title: "AI-Powered Test Engineer",
    blurb: "Turns user stories into test cases and runnable Playwright code.",
    proof: "55 backend tests",
    figure: "55",
    size: "half",
    hasCase: false,
  },
  {
    id: "jobagent",
    kicker: "Side project · Java 21",
    title: "JobAgent",
    blurb: "Matches job ads against a profile and drafts letters for me to review.",
    proof: "Unit and E2E tests in every phase",
    figure: "E2E",
    size: "half",
    hasCase: false,
  },
  {
    id: "riffle",
    kicker: "Game · Unity 6",
    title: "Riffle",
    blurb: "A cozy incremental game with a playable Windows build.",
    proof: "Played through as a real build",
    figure: "v0",
    size: "small",
    hasCase: false,
  },
  {
    id: "addons",
    kicker: "WoW addons",
    title: "Windfall, SealTracker, NogSkeleton, SmartFavoriteMount",
    blurb: "Small addons for the Forever and Retail clients.",
    proof: "Tried in game before every release",
    figure: "4",
    size: "small",
    hasCase: false,
  },
  {
    id: "idlegame",
    kicker: "Game · React",
    title: "IdleGame",
    blurb: "An incremental RPG in the browser, in React, TypeScript and Vite.",
    proof: "Typed end to end",
    figure: "TS",
    size: "small",
    hasCase: false,
  },
];
