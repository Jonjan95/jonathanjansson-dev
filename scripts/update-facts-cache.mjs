// npm run facts:cache: fetch the GitHub numbers now and save them as the fallback.
import { writeCache } from "./github-facts.mjs";
console.log("src/data/facts.cache.json:", await writeCache());
