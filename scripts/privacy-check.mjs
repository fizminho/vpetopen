// Fails the build if dist/ references banned sprite hosts or IP names.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BANNED = ["digi-api", "pokeapi", "digimon", "pokemon", "raw.githubusercontent"];

let fail = false;
const walk = (dir) => {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else {
      const text = readFileSync(p, "utf8").toLowerCase();
      for (const b of BANNED) {
        if (text.includes(b)) { console.error(`BANNED "${b}" in ${p}`); fail = true; }
      }
    }
  }
};
walk("dist");
if (fail) process.exit(1);
console.log("privacy check: dist/ clean");
