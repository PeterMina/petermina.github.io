// Checks the built site in dist/ before it is published.
// Run: node scripts/check-dist.mjs  (after `vite build`). Exits 1 on any problem.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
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

/** Every project has its own built page with its own title, description, canonical and preview image. */
export function checkPages(distDir, projects) {
  const errors = [];
  if (!existsSync(join(distDir, "projects/index.html"))) errors.push("no dist/projects/index.html");
  for (const { slug, name } of projects) {
    const file = join(distDir, "projects", slug, "index.html");
    if (!existsSync(file)) {
      errors.push(`${slug}: no dist/projects/${slug}/index.html`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    if (!title.includes(escape(name))) errors.push(`${slug}: <title> does not contain the name`);
    if (!/<meta name="description" content="[^"]+">/.test(html)) errors.push(`${slug}: no meta description`);
    if (!html.includes(`<link rel="canonical" href="https://petermina.github.io/projects/${slug}/">`)) {
      errors.push(`${slug}: canonical is not https://petermina.github.io/projects/${slug}/`);
    }
    if (!/<meta property="og:image" content="https:\/\/petermina\.github\.io\/[^"]+">/.test(html)) {
      errors.push(`${slug}: og:image is missing or not absolute`);
    }
  }
  const notFound = join(distDir, "404.html");
  if (!existsSync(notFound) || !readFileSync(notFound, "utf8").includes('href="/projects/"')) {
    errors.push("404.html does not link to /projects/");
  }
  return errors;
}

function escape(s) {
  return s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// Other repos' GitHub Pages sites live at these addresses; dist/ must never shadow them.
const RESERVED = ["kando", "kholysthenics-app", "snake-ai-trainer", "3dportfolio"];

export function checkReserved(distDir) {
  return readdirSync(distDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && RESERVED.includes(entry.name.toLowerCase()))
    .map((entry) => `dist/${entry.name} would hide the ${entry.name} repo's Pages site`);
}

function filesMatching(pattern, dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return filesMatching(pattern, full, base);
    return pattern.test(entry.name) ? [relative(base, full)] : [];
  });
}

const textFiles = (dir) => filesMatching(/\.(html|js|css|json)$/, dir);

const MAX_CLIP_BYTES = 4194304;

/** Every clip stays small enough for a phone on a slow connection. */
export function checkMedia(distDir) {
  return filesMatching(/\.mp4$/, distDir)
    .map((file) => [file, statSync(join(distDir, file)).size])
    .filter(([, bytes]) => bytes > MAX_CLIP_BYTES)
    .map(([file, bytes]) => `${file}: ${bytes} bytes (max ${MAX_CLIP_BYTES})`);
}

/** No built text file may contain a Mac folder path. */
export function checkNoMacPaths(distDir) {
  return textFiles(distDir)
    .filter((file) => readFileSync(join(distDir, file), "utf8").includes("/Users/"))
    .map((file) => `${file} contains a Mac folder path (/Users/)`);
}

const MAX_PAGE_JS = 300000;

/** A project page loads no three.js and at most MAX_PAGE_JS bytes of JavaScript. */
export function checkPageWeight(distDir, projects) {
  const errors = [];
  for (const { slug } of projects) {
    const file = join(distDir, "projects", slug, "index.html");
    if (!existsSync(file)) continue; // checkPages reports it
    const html = readFileSync(file, "utf8");
    const scripts = [
      ...html.matchAll(/<script[^>]*\ssrc="\/([^"]+\.js)"/g),
      ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*\shref="\/([^"]+\.js)"/g),
    ].map((m) => m[1]);
    let bytes = 0;
    for (const script of new Set(scripts)) {
      const body = readFileSync(join(distDir, script), "utf8");
      bytes += Buffer.byteLength(body);
      if (body.includes("WebGLRenderer")) errors.push(`${slug}: loads three.js (${script})`);
    }
    if (bytes > MAX_PAGE_JS) errors.push(`${slug}: ${bytes} bytes of JS (max ${MAX_PAGE_JS})`);
  }
  return errors;
}

function loadProjects() {
  const file = join(root, "src/data/projects.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
}

// Every check* function in this file. Each gets (distDir, projects) and returns error strings.
const CHECKS = [checkFonts, checkPages, checkReserved, checkNoMacPaths, checkPageWeight, checkMedia];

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
