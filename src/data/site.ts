// Site-wide facts. A link that is null is not rendered anywhere,
// so the site never shows a dead "#" link.
export interface Site {
  name: string;
  /** Placeholder until the Cloudflare email alias exists (phase 6). */
  email: string;
  lia: { short: string; long: string };
  links: {
    github: string;
    linkedin: string | null;
    curseforge: string | null;
    cv: string | null;
  };
}

export const site: Site = {
  name: "Jonathan Jansson",
  email: "email@jonathanjansson.dev",
  lia: {
    short: "25 Jan – 16 Apr 2027",
    long: "25 January to 16 April 2027",
  },
  links: {
    github: "https://github.com/Jonjan95",
    linkedin: null,
    curseforge: null,
    cv: null,
  },
};
