import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { p } from "../src/test/projectFixture.js";
import { checkMedia, checkNoMacPaths, checkPages, checkPageWeight, checkReserved } from "./check-dist.mjs";

function dist(files) {
  const dir = mkdtempSync(join(tmpdir(), "dist-"));
  for (const [path, body] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

const goodPage = (slug, name) =>
  `<title>${name} — Peter Mina</title><meta name="description" content="d">` +
  `<link rel="canonical" href="https://petermina.github.io/projects/${slug}/">` +
  `<meta property="og:image" content="https://petermina.github.io/images/hero.png">`;

test("checkPages passes a complete dist", () => {
  const dir = dist({
    "projects/index.html": "<title>Projects</title>",
    "projects/a/index.html": goodPage("a", "A"),
    "404.html": '<a href="/projects/">All projects</a>',
  });
  expect(checkPages(dir, [p({ slug: "a", name: "A" })])).toEqual([]);
});

test("checkPages reports a missing page, missing tags and a bad 404", () => {
  const dir = dist({
    "projects/index.html": "x",
    "projects/b/index.html": "<title>B</title>",
    "404.html": "<p>nothing</p>",
  });
  const errors = checkPages(dir, [p({ slug: "a", name: "A" }), p({ slug: "b", name: "B" })]);
  expect(errors).toContain("a: no dist/projects/a/index.html");
  expect(errors).toContain("b: no meta description");
  expect(errors).toContain("b: canonical is not https://petermina.github.io/projects/b/");
  expect(errors).toContain("b: og:image is missing or not absolute");
  expect(errors).toContain("404.html does not link to /projects/");
});

test("checkReserved flags another repo's address in any case", () => {
  expect(checkReserved(dist({ "Kando/index.html": "x", "projects/index.html": "x" }))).toEqual([
    "dist/Kando would hide the Kando repo's Pages site",
  ]);
  expect(checkReserved(dist({ "projects/index.html": "x" }))).toEqual([]);
});

test("checkNoMacPaths flags a Mac folder path in built files", () => {
  expect(checkNoMacPaths(dist({ "assets/a.js": 'const x="/Users/me/x"' }))).toEqual([
    "assets/a.js contains a Mac folder path (/Users/)",
  ]);
  expect(checkNoMacPaths(dist({ "assets/a.js": "ok", "images/x.png": "/Users/ in a binary is ignored" }))).toEqual([]);
});

const pageLoading = (...files) =>
  files.map((f, i) => (i === 0 ? `<script type="module" crossorigin src="/${f}"></script>` : `<link rel="modulepreload" crossorigin href="/${f}">`)).join("");

test("checkPageWeight passes a light page", () => {
  const dir = dist({ "projects/a/index.html": pageLoading("assets/main.js", "assets/react.js"), "assets/main.js": "x".repeat(1000), "assets/react.js": "y".repeat(2000) });
  expect(checkPageWeight(dir, [p({ slug: "a" })])).toEqual([]);
});

test("checkPageWeight flags three.js and too much JS", () => {
  const dir = dist({
    "projects/a/index.html": pageLoading("assets/main.js", "assets/index.js"),
    "assets/main.js": "x".repeat(10),
    "assets/index.js": "new WebGLRenderer();" + "z".repeat(300000),
  });
  const errors = checkPageWeight(dir, [p({ slug: "a" })]);
  expect(errors).toContain("a: loads three.js (assets/index.js)");
  expect(errors).toContain("a: 300030 bytes of JS (max 300000)");
});

test("checkMedia flags a clip over 4 MB anywhere in dist", () => {
  const dir = dist({
    "assets/projects/a/clip.mp4": "x".repeat(4194304),
    "assets/projects/b/clip.mp4": "x".repeat(4194305),
  });
  expect(checkMedia(dir)).toEqual(["assets/projects/b/clip.mp4: 4194305 bytes (max 4194304)"]);
});
