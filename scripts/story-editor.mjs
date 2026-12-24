import { readFileSync, writeFileSync, renameSync } from "node:fs";

const file = new URL("../src/data/opening.ts", import.meta.url);
const keys = ["place","line","small","place","line","small","place","line","small","link","scroll"];

export default {
  name: "local-story-editor",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use("/__story", async (req, res) => {
      const finish = code => { res.statusCode = code; res.end(); };
      const host = req.headers.host;
      if (req.method !== "POST" || !/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(host)
        || req.headers.origin !== "http://" + host || req.headers["content-type"] !== "application/json"
        || !["127.0.0.1","::ffff:127.0.0.1","::1"].includes(req.socket.remoteAddress)) return finish(403);
      try {
        let body = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 32000) return finish(413);
        }
        const {before, after} = JSON.parse(body);
        if (!Array.isArray(after) || after.length !== keys.length ||
            after.some(s => typeof s !== "string" || s.length > 1000) ||
            !after[10].trim() && after[10] !== "" || !after[9].trim()) return finish(400);
        const source = readFileSync(file, "utf8");
        let i = 0;
        const updated = source.replace(/^( +([a-z]+):\s*)("(?:[^"\\\r\n]|\\.)*")/gm,
          (_, prefix, key, literal) => {
            if (keys[i] !== key || JSON.parse(literal) !== before[i]) throw Error("stale");
            return prefix + JSON.stringify(after[i++]);
          });
        if (i !== keys.length) return finish(409);
        if (source !== updated) {
          const temp = new URL("opening.ts.tmp", file);
          writeFileSync(temp, updated, {flag:"wx"});
          renameSync(temp, file);
        }
        finish(204);
      } catch (e) { finish(e.message === "stale" ? 409 : 500); }
    });
  }
};
