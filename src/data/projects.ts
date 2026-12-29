// The projects on the home page, in order. Featured projects get a card
// (with a case study that drops open when
// src/content/cases/<id>.mdx exists);
// the rest are one-line rows under "More projects".
// Each featured id needs a matching `.art-<id>` gradient in src/styles/art.css.
export interface Project {
  id: string;
  kicker: string;
  title: string;
  blurb: string;
  addons?: string[];
  stack: string[];
  featured: boolean;
}

export const projects: Project[] = [
  {
    id: "jumps",
    kicker: "WoW addon",
    title: "Jumps",
    blurb: "I turned jumping in World of Warcraft into a competition with friends, live duels and a shared guild leaderboard.",
    stack: ["Lua", "Python", "GitHub Actions"],
    featured: true,
  },
  {
    id: "jobagent",
    kicker: "Job search",
    title: "JobAgent",
    blurb: "I compare job listings against my skills and check which roles are still open and which have expired.",
    stack: ["Java 21", "Spring AI", "React"],
    featured: true,
  },
  {
    id: "hub",
    kicker: "Dev workflow",
    title: "The Hub",
    blurb: "I use one place to check my projects, start a task in the right folder and verify that a release is live.",
    stack: ["PowerShell", "Git", "GitHub CLI"],
    featured: true,
  },
  {
    id: "aitest",
    kicker: "Full-stack app",
    title: "AI-Powered Test Engineer",
    blurb: "Turns user stories into test cases and runnable Playwright tests.",
    stack: ["Java", "Spring Boot", "React"],
    featured: false,
  },
  {
    id: "wander",
    kicker: "Web app",
    title: "Wander",
    blurb: "A training and meal planner I made for myself. It keeps working offline once the week is planned.",
    stack: ["React", "TypeScript", "Cloudflare Workers"],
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
    title: "Other WoW addons",
    blurb: "Four smaller addons for Forever and Retail.",
    addons: ["Windfall", "SealTracker", "SmartFavoriteMount", "NogSkeleton"],
    stack: ["Lua"],
    featured: false,
  },
];

export const featured = projects.filter((p) => p.featured);
export const more = projects.filter((p) => !p.featured);
