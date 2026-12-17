// Checks the built site in dist/ before it is published.
// Run: node scripts/check-dist.mjs  (after `vite build`). Exits 1 on any problem.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(fileURLToPath(import.meta.url), "../..");

/** Every url(/fonts/…) in the built CSS must point at a file that exists in dist/. */
export function checkFonts(distDir) {
  const errors = [];
  const assets = join(distDir, "assets");
  if (!existsSync(assets)) return [`no ${assets} folder: run vite build first`];
  const fontUrl = /url\(\s*["']?(\/fonts\/[^"')\s?#]+)/g;
  for (const file of readdirSync(assets).filter((f) => f.endsWith(".css"))) {
    const css = readFileSync(join(assets, file), "utf8");
    for (const [, url] of css.matchAll(fontUrl)) {
      if (!existsSync(join(distDir, url))) errors.push(`font missing: ${url}`);
    }
  }
  return [...new Set(errors)];
}

function loadProjects() {
  const file = join(root, "src/data/projects.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
}

// Every check* function in this file. Each gets (distDir, projects) and returns error strings.
const CHECKS = [checkFonts];

/** Runs every check against dist/ and returns all errors. */
export function runChecks(distDir = join(root, "dist")) {
  const projects = loadProjects();
  return CHECKS.flatMap((check) => check(distDir, projects));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const errors = runChecks();
  if (errors.length) {
    console.error(`check-dist: ${errors.length} problem(s)`);
    for (const e of errors) console.error(`  ✗ ${e}`);
    process.exit(1);
  }
  console.log("check-dist: all checks passed");
}
