// The projects on the home page, in order. Featured projects get a card
// (with a case study that drops open when
// src/content/cases/<id>.mdx exists);
// the rest are one-line rows under "More projects".
// Each featured id needs a matching `.art-<id>` gradient in src/styles/art.css.
// Copy is from the v0.3 prototype; stacks from earlier drafts. Both wait for
// Jonathan's approval in phase 1.
import { facts } from "./facts";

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
  featured: boolean;
}

export const projects: Project[] = [
  {
    id: "jumps",
    kicker: "WoW addon · Forever",
    title: "Jumps",
    blurb: "A jump leaderboard for friends on both factions and the guild, with duels, 100+ challenges and a weekly goal. Syncs between players with no server.",
    stack: ["Lua 5.1", "Python test harness", "GitHub Actions"],
    role: "Solo",
    proof: `${facts.jumps.scenarios} / ${facts.jumps.scenarios} scenarios pass before every release`,
    featured: true,
  },
  {
    id: "jobagent",
    kicker: "Side project · Java 21",
    title: "JobAgent",
    blurb: "Fetches new job ads every morning, scores them against my profile with AI and emails me the best matches.",
    stack: ["Java 21", "Spring AI", "htmx"],
    proof: `${facts.jobagent.tests} tests, ${facts.jobagent.e2eTests} of them Playwright E2E`,
    featured: true,
  },
  {
    id: "hub",
    kicker: "Workflow · Side project",
    title: "The Hub",
    blurb: "A control room for running many projects: one place that plans each phase, hands it to its own session and checks the result before it ships.",
    stack: ["Specs", "Git worktrees", "Shared reviewer"],
    role: "Solo",
    featured: true,
  },
  {
    id: "aitest",
    kicker: "Full-stack app",
    title: "AI-Powered Test Engineer",
    blurb: "Turns user stories into structured test cases and runnable Playwright code. Runs free locally with a built-in mock AI.",
    stack: ["Java", "Spring Boot", "TypeScript", "React", "Playwright"],
    featured: false,
  },
  {
    id: "riffle",
    kicker: "Game · Unity 6",
    title: "Riffle",
    blurb: "A cozy incremental game with a playable Windows build.",
    stack: ["Unity 6", "C#"],
    featured: false,
  },
  {
    id: "idlegame",
    kicker: "Game · React",
    title: "IdleGame",
    blurb: "An incremental RPG in the browser.",
    stack: ["React", "TypeScript", "Vite"],
    featured: false,
  },
  {
    id: "addons",
    kicker: "WoW addons",
    title: "Windfall, SealTracker, NogSkeleton, SmartFavoriteMount",
    blurb: "Small addons for the Forever and Retail clients, tried in game before every release.",
    stack: ["Lua"],
    featured: false,
  },
];

export const featured = projects.filter((p) => p.featured);
export const more = projects.filter((p) => !p.featured);
