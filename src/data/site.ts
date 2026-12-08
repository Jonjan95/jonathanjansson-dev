// Site-wide facts. A link that is null is not rendered anywhere,
// so the site never shows a dead "#" link.
export interface Site {
  name: string;
  /** Absolute address of the live site; link previews and the sitemap need it. */
  url: string;
  /** Stand-in wording until the copy round: the home page's tab title and description. */
  title: string;
  description: string;
  email: string;
  /** The badge at the top of the page and on the link preview image. */
  status: string;
  links: {
    github: string;
    linkedin: string | null;
    curseforge: string | null;
    cv: string | null;
  };
}

export const site: Site = {
  name: "Jonathan Jansson",
  url: "https://jonathanjansson.dev",
  title: "Jonathan Jansson · Systems developer student in Malmö",
  description:
    "A job agent for my own job search, WoW addons my friends asked for, a game or two. Each one tested before it ships.",
  email: "hello@jonathanjansson.dev",
  status: "Open to junior developer roles",
  links: {
    github: "https://github.com/Jonjan95",
    linkedin: "https://www.linkedin.com/in/jonjan123/",
    curseforge: "https://www.curseforge.com/wow/addons/jumps",
    cv: "/cv/jonathan-jansson-cv.pdf",
  },
};
