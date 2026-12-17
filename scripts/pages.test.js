import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { p } from "../src/test/projectFixture.js";
import { escapeHtml, pageHtml, writePages } from "./pages.mjs";

const stepup = {
  title: "StepUp to ChessUp — Peter Mina",
  description: "d",
  imagePath: "/assets/projects/stepup/hero.jpg",
  path: "/projects/stepup/",
  page: "project",
  slug: "stepup",
};

test("escapes &, quotes and angle brackets", () => {
  expect(escapeHtml(`Tom & "J" <x>`)).toBe("Tom &amp; &quot;J&quot; &lt;x&gt;");
});

test("project page head", () => {
  const h = pageHtml(stepup);
  expect(h).toContain("<title>StepUp to ChessUp — Peter Mina</title>");
  expect(h).toContain('<meta name="description" content="d">');
  expect(h).toContain('<meta property="og:image" content="https://petermina.github.io/assets/projects/stepup/hero.jpg">');
  expect(h).toContain('<meta property="og:url" content="https://petermina.github.io/projects/stepup/">');
  expect(h).toContain('<link rel="canonical" href="https://petermina.github.io/projects/stepup/">');
  expect(h).toContain('<meta name="twitter:card" content="summary_large_image">');
  expect(h).toContain('data-page="project" data-slug="stepup"');
  expect(h).toContain('<script type="module" src="/src/pages/main.jsx"></script>');
});

test("no image falls back to /images/hero.png", () => {
  expect(pageHtml({ ...stepup, imagePath: null })).toContain(
    '<meta property="og:image" content="https://petermina.github.io/images/hero.png">',
  );
});

test("Arabic and quotes stay intact and escaped", () => {
  const h = pageHtml({ ...stepup, title: 'خدمة "x"', description: "a < b & c" });
  expect(h).toContain("<title>خدمة &quot;x&quot;</title>");
  expect(h).toContain('<meta property="og:description" content="a &lt; b &amp; c">');
});

test("the index page has no slug", () => {
  const h = pageHtml({ ...stepup, page: "index", slug: undefined, path: "/projects/" });
  expect(h).toContain('<div id="root" data-page="index"></div>');
});

test("writePages writes one file per project plus the index", () => {
  const dir = mkdtempSync(join(tmpdir(), "pages-"));
  const input = writePages([p({ slug: "a", name: "A & B", tagline: "Tag" }), p({ slug: "b" })], dir);
  expect(Object.keys(input).sort()).toEqual(["project-a", "project-b", "projects-index"]);
  expect(input["project-a"]).toBe(join(dir, "projects/a/index.html"));
  expect(existsSync(join(dir, "projects/index.html"))).toBe(true);
  const a = readFileSync(join(dir, "projects/a/index.html"), "utf8");
  expect(a).toContain("<title>A &amp; B — Peter Mina</title>");
  expect(a).toContain('<meta name="description" content="Tag">');
  expect(readFileSync(join(dir, "projects/index.html"), "utf8")).toContain("<title>Projects — Peter Mina</title>");
});
