// The projects on the home page, in order. Featured projects get a card
// (with the torch, and a case study that drops open when hasCase is true);
// the rest are one-line rows under "More projects".
// Each featured id needs a matching `.art-<id>` gradient in src/styles/art.css.
// Copy is from the v0.3 prototype; stacks from earlier drafts. Both wait for
// Jonathan's approval in phase 1.
export interface Project {
  id: string;
  kicker: string;
  title: string;
  blurb: string;
  /** Two to four technologies, shown as chips. */
  stack: string[];
  /** Your part in it, e.g. "Solo". Shown only when set. */
  role?: string;
  /** The green status line on a featured card. */
  proof?: string;
  /** What the screenshot shows, for screen readers. The image itself is
   *  src/assets/work/<id>.png (see src/data/media.ts). */
  alt?: string;
  /** The large faint figure in a featured card's corner. */
  figure?: string;
  featured: boolean;
  /** True when the card opens into a case study (src/components/cases/). */
  hasCase: boolean;
}

export const projects: Project[] = [
  {
    id: "jumps",
    kicker: "WoW addon · Forever",
    title: "Jumps",
    blurb: "A guild leaderboard for jumping, with duels, 100+ challenges and a weekly goal. Syncs between players with no server.",
    stack: ["Lua 5.1", "Python test harness", "GitHub Actions"],
    role: "Solo",
    proof: "50 / 50 scenarios pass before every release",
    alt: "The Jumps window in game: 72,066 total jumps, sixth of twelve on the leaderboard, jumps per day for the last week, and progress toward the next rank and challenges.",
    figure: "50",
    featured: true,
    hasCase: true,
  },
  {
    id: "aitest",
    kicker: "Full-stack app",
    title: "AI-Powered Test Engineer",
    blurb: "Turns user stories into test cases and runnable Playwright code.",
    stack: ["Spring Boot", "React", "Playwright"],
    proof: "55 backend tests",
    figure: "55",
    featured: true,
    hasCase: false,
  },
  {
    id: "jobagent",
    kicker: "Side project · Java 21",
    title: "JobAgent",
    blurb: "Matches job ads against a profile and drafts letters for me to review.",
    stack: ["Java 21", "Spring AI", "htmx"],
    proof: "Unit and E2E tests in every phase",
    figure: "E2E",
    featured: true,
    hasCase: false,
  },
  {
    id: "riffle",
    kicker: "Game · Unity 6",
    title: "Riffle",
    blurb: "A cozy incremental game with a playable Windows build.",
    stack: ["Unity 6", "C#"],
    featured: false,
    hasCase: false,
  },
  {
    id: "idlegame",
    kicker: "Game · React",
    title: "IdleGame",
    blurb: "An incremental RPG in the browser.",
    stack: ["React", "TypeScript", "Vite"],
    featured: false,
    hasCase: false,
  },
  {
    id: "addons",
    kicker: "WoW addons",
    title: "Windfall, SealTracker, NogSkeleton, SmartFavoriteMount",
    blurb: "Small addons for the Forever and Retail clients, tried in game before every release.",
    stack: ["Lua"],
    featured: false,
    hasCase: false,
  },
];

export const featured = projects.filter((p) => p.featured);
export const more = projects.filter((p) => !p.featured);
