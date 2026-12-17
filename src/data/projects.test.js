import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { assertValidProjects, featuredProjects, projects, validateProjects } from "./projects.js";
import { p } from "../test/projectFixture.js";

const episodes = (...ns) => ns.map((n) => ({ n, title: `Ep ${n}`, youtubeId: null }));

test("the real data is valid", () => {
  expect(validateProjects(projects)).toEqual([]);
});

test("every image and media file exists under public/", () => {
  const files = projects.flatMap((x) => [
    x.image,
    x.demo?.src,
    x.demo?.poster,
    ...(x.demo?.images ?? []),
  ]).filter(Boolean);
  const missing = files.filter((f) => !existsSync(`public${f}`));
  expect(missing).toEqual([]);
});

test("a valid project has no errors", () => {
  expect(validateProjects([p()])).toEqual([]);
});

test("rejects a bad slug", () => {
  expect(validateProjects([p({ slug: "Step Up" })])).toContain(
    "Step Up: slug must be lowercase letters, digits and dashes",
  );
});

test("rejects a duplicate slug", () => {
  expect(validateProjects([p(), p()])).toContain("x: duplicate slug");
});

test("rejects a pasted YouTube link", () => {
  const series = {
    trailer: null,
    episodes: [{ n: 1, title: "A", youtubeId: "https://youtu.be/abcdefghijk" }],
  };
  expect(validateProjects([p({ series })])).toContain(
    "x: episode 1 youtubeId must be the 11-character video id, not a link",
  );
});

test("accepts an 11-character YouTube id", () => {
  const series = { trailer: null, episodes: [{ n: 1, title: "A", youtubeId: "dQw4w9WgXcQ" }] };
  expect(validateProjects([p({ series })])).toEqual([]);
});

test("rejects a pasted link as the trailer id", () => {
  const series = {
    trailer: { title: "T", youtubeId: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    episodes: episodes(1),
  };
  expect(validateProjects([p({ series })])).toContain(
    "x: trailer youtubeId must be the 11-character video id, not a link",
  );
});

test("episodes are numbered 1..k in order", () => {
  const series = { trailer: null, episodes: episodes(1, 3) };
  expect(validateProjects([p({ series })])).toContain(
    "x: episodes must be numbered 1, 2, 3… in order",
  );
});

test("rejects Mac paths anywhere", () => {
  expect(validateProjects([p({ description: "see /Users/me/x" })])).toContain(
    "x: contains a Mac folder path",
  );
  expect(validateProjects([p({ links: [{ label: "a", url: "~/code/x" }] })])).toContain(
    "x: contains a Mac folder path",
  );
});

test("rejects empty text fields", () => {
  expect(validateProjects([p({ tagline: " " })])).toContain("x: tagline is empty");
});

test("rejects media paths outside /assets/", () => {
  expect(validateProjects([p({ image: "/images/me.jpeg" })])).toContain(
    "x: image must start with /assets/",
  );
  const demo = { kind: "clip", src: "clip.mp4", poster: "/assets/p.jpg" };
  expect(validateProjects([p({ demo })])).toContain("x: demo src must start with /assets/");
});

test("rejects a live demo that is not https", () => {
  const demo = { kind: "live", url: "http://example.com" };
  expect(validateProjects([p({ demo })])).toContain("x: live demo url must start with https://");
});

test("rejects an unknown demo kind", () => {
  expect(validateProjects([p({ demo: { kind: "game" } })])).toContain(
    "x: demo kind must be live, clip or images",
  );
});

test("rejects a repo that is not one of Peter's GitHub repos", () => {
  expect(validateProjects([p({ repo: "https://gitlab.com/x/y" })])).toContain(
    "x: repo must be null or a https://github.com/PeterMina/ link",
  );
});

test("featuredProjects keeps order and only featured", () => {
  const list = [p({ slug: "a" }), p({ slug: "b", featured: false }), p({ slug: "c" })];
  expect(featuredProjects(list).map((x) => x.slug)).toEqual(["a", "c"]);
});

test("the public projects, newest work first", () => {
  expect(projects.map((x) => x.slug)).toEqual([
    "stepup",
    "kholysthenics",
    "volleyball-ai",
    "volleyball-button",
    "volleyball-reels",
    "khemical",
    "kando",
    "snake-ai",
    "alex-eagles",
    "space-apps-2024",
  ]);
});

test("each series has every planned episode", () => {
  const bySlug = Object.fromEntries(projects.map((x) => [x.slug, x]));
  expect(bySlug.stepup.series.episodes).toHaveLength(11);
  expect(bySlug.kholysthenics.series.episodes).toHaveLength(9);
  expect(bySlug["volleyball-ai"].series.episodes).toHaveLength(10);
  expect(bySlug["volleyball-ai"].series.trailer).toEqual({ title: "Start with the ending", youtubeId: null });
  expect(bySlug.stepup.series.episodes[0].title).toBe("Why I am copying a $400 chess board");
  expect(bySlug.kholysthenics.series.episodes[4].title).toBe('The page that said "Loading…" forever');
});

test("the approved pictures and clips are on their projects", () => {
  const bySlug = Object.fromEntries(projects.map((x) => [x.slug, x]));
  const dir = (slug) => `/assets/projects/${slug}`;
  expect(bySlug.stepup.image).toBe(`${dir("stepup")}/hero.jpg`);
  expect(bySlug.stepup.demo).toEqual({ kind: "images", images: [`${dir("stepup")}/demo-1.jpg`] });
  for (const slug of ["volleyball-ai", "volleyball-reels"]) {
    expect(bySlug[slug].image).toBe(`${dir(slug)}/hero.jpg`);
    expect(bySlug[slug].demo).toEqual({ kind: "clip", src: `${dir(slug)}/clip.mp4`, poster: `${dir(slug)}/poster.jpg` });
  }
  expect(bySlug.kholysthenics.image).toBeNull();
  expect(bySlug["volleyball-button"].image).toBeNull();
});

test("rejects a project whose tags, links or episodes are not lists", () => {
  const errors = validateProjects([
    p({ slug: "a", tags: undefined }),
    p({ slug: "b", links: "https://example.com" }),
    p({ slug: "c", series: { trailer: null, episodes: undefined } }),
  ]);
  expect(errors).toContain("a: tags must be a list");
  expect(errors).toContain("b: links must be a list");
  expect(errors).toContain("c: series episodes must be a list");
});

test("assertValidProjects stops the build and names every problem", () => {
  const pasted = { trailer: null, episodes: [{ n: 1, title: "A", youtubeId: "https://youtu.be/abcdefghijk" }] };
  expect(() => assertValidProjects([p({ slug: "a", series: pasted })])).toThrow(
    /a: episode 1 youtubeId must be the 11-character video id, not a link/,
  );
  expect(() => assertValidProjects([p()])).not.toThrow();
});
