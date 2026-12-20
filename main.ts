// Hand-in program: copies the static game and its screenshots into the
// output directory and writes a dossier describing them. Run with
// `MAKEFUN_OUTPUT_DIR=out node main.ts` outside the grader.
import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function listFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listFiles(path));
    else if (entry.isFile()) found.push(path);
  }
  return found.sort();
}

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const sources = listFiles(join(root, "game"))
  .filter((path) => /\.(html|js|mjs|css|json)$/.test(path))
  .map((path) => {
    const text = readFileSync(path, "utf8");
    return {
      path: relative(root, path),
      bytes: statSync(path).size,
      lines: text.split("\n").length,
      text,
    };
  });
const shots = listFiles(join(root, "screenshots")).map((path) => ({
  path: relative(root, path),
  bytes: statSync(path).size,
}));

const dossier = {
  game: "Lantern Skies — Dusk Courier",
  sourceFiles: sources.length,
  sourceBytes: sources.reduce((sum, s) => sum + s.bytes, 0),
  screenshots: shots,
  sources,
};
writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2));
console.log(
  `Lantern Skies: ${sources.length} source files, ${shots.length} screenshots -> ${out}`,
);
