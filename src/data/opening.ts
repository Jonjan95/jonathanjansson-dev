// Every word at the top of the home page, and when it shows.
// Change the text between the quotes and save: the page updates by itself.
// Longer lines wrap on their own. An empty text ("") shows nothing.
//
// "from" and "to" are places in the scroll flight, from 0 to 100:
//     0 = the top of the page, over the forest
//    50 = over the lakes
//   100 = the bridge, where the flight ends
// Leave a gap between chapters for the clouds.
import { site } from "./site";

export const opening = {
  // Stays in place the whole way. (The name itself is in site.ts.)
  name: site.name,

  // The first words you see.
  forest: {
    place: "Kopparberg", // small label above the name
    line: "", // big line under the name
    small: "I grew up in Kopparberg, a small town in Sweden surrounded by forests.", // smaller line under the big one
    from: 0, // there from the start
    to: 26, // gone here
  },

  lakes: {
    place: "",
    line: "",
    small: "I've always been curious about how things work, especially what happens behind the scenes.",
    from: 36,
    to: 65,
  },

  // The last words. They stay when the flight is over.
  bridge: {
    place: "Malmö",
    line: "",
    small:
      "Today, I study systems development in Malmö. Most of what I build starts with something I need myself.",
    from: 76, // appears here
    to: 100, // 100 = stays
  },

  // The link under the words. It is there from the start and never moves.
  link: "Explore my projects",

  // The button-like hint at the bottom of the first screen.
  scroll: "Scroll",
};
