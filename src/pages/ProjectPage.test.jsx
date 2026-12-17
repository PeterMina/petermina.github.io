import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { p } from "../test/projectFixture.js";
import { PageRoot } from "./PageRoot.jsx";
import { ProjectPage } from "./ProjectPage.jsx";
import { ProjectsIndex } from "./ProjectsIndex.jsx";

const html = (project) => renderToString(<ProjectPage project={project} />);
const base = p({ slug: "stepup", name: "StepUp", image: "/assets/projects/x.jpg", repo: "https://github.com/PeterMina/x" });
const episodes = [
  { n: 1, title: "Why I am copying a $400 chess board", youtubeId: null },
  { n: 2, title: "The plan on paper", youtubeId: null },
];
const withSeries = { ...base, series: { trailer: null, episodes } };
const withSeriesAndDemo = { ...withSeries, demo: { kind: "live", url: "https://petermina.github.io/Kando/" } };
const withPublished = {
  ...base,
  series: { trailer: null, episodes: [{ n: 1, title: "A", youtubeId: "abcdefghijk" }] },
};

test("series comes before Try it", () => {
  const h = html(withSeriesAndDemo);
  expect(h).toContain("The series");
  expect(h.indexOf("The series")).toBeLessThan(h.indexOf("Try it"));
});

test("no series → no series section", () => {
  expect(html(base)).not.toContain("The series");
});

test("no demo → no Try it section", () => {
  expect(html({ ...withSeries, demo: null })).not.toContain("Try it");
});

test("episodes are listed in order with their titles", () => {
  const h = html(withSeries);
  expect(h.indexOf("Why I am copying a $400 chess board")).toBeLessThan(h.indexOf("The plan on paper"));
});

test("unpublished episodes say Coming soon, with the summary", () => {
  const h = html(withSeries);
  expect(h).toContain("Coming soon");
  expect(h).toContain("2 episodes · coming soon");
});

test("published episode shows a thumbnail, not an iframe, until clicked", () => {
  const h = html(withPublished);
  expect(h).toContain("https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg");
  expect(h).not.toContain("<iframe");
  expect(h).toContain(">Watch<");
});

test("a live demo opens in a new tab", () => {
  const h = html(withSeriesAndDemo);
  expect(h).toContain('href="https://petermina.github.io/Kando/"');
  expect(h).toContain('target="_blank"');
  expect(h).toContain("Open the demo");
});

test("a clip shows its poster and loads nothing until tapped", () => {
  const h = html({ ...base, demo: { kind: "clip", src: "/assets/c.mp4", poster: "/assets/c.jpg" } });
  expect(h).toContain('preload="none"');
  expect(h).toContain('poster="/assets/c.jpg"');
  expect(h).not.toContain("autoPlay");
  expect(h).not.toContain("autoplay");
});

test("an images demo shows every image", () => {
  const h = html({ ...base, demo: { kind: "images", images: ["/assets/a.jpg", "/assets/b.jpg"] } });
  expect(h).toContain('src="/assets/a.jpg"');
  expect(h).toContain('src="/assets/b.jpg"');
});

test("no image → title card", () => {
  expect(html({ ...base, image: null })).toContain("data-title-card");
});

test("private repo → no Code link", () => {
  expect(html(base)).toContain(">Code on GitHub<");
  expect(html({ ...base, repo: null })).not.toContain(">Code on GitHub<");
});

test("extra links and tags are shown, with a way back", () => {
  const h = html({ ...base, tags: ["YOLOv8"], links: [{ label: "Team site", url: "https://alex-eagles.com/" }] });
  expect(h).toContain('href="https://alex-eagles.com/"');
  expect(h).toContain("YOLOv8");
  expect(h).toContain('href="/projects/"');
});

test("the projects list links every project and shows series progress", () => {
  const h = renderToString(<ProjectsIndex projects={[withSeries, p({ slug: "kando", name: "Kando" })]} />);
  expect(h).toContain('href="/projects/stepup/"');
  expect(h).toContain('href="/projects/kando/"');
  expect(h).toContain("2 episodes · coming soon");
});

test("an unknown slug shows Project not found with a way out", () => {
  const h = renderToString(<PageRoot page="project" slug="nope" projects={[base]} />);
  expect(h).toContain("Project not found");
  expect(h).toContain('href="/projects/"');
});

test("PageRoot renders the matching project or the index", () => {
  expect(renderToString(<PageRoot page="project" slug="stepup" projects={[base]} />)).toContain("StepUp");
  expect(renderToString(<PageRoot page="index" projects={[base]} />)).toContain('href="/projects/stepup/"');
});

test("a tall clip fits on the screen with its controls", () => {
  const h = html({ ...base, demo: { kind: "clip", src: "/assets/c.mp4", poster: "/assets/c.jpg" } });
  const video = h.match(/<video[^>]*>/)[0];
  expect(video).toContain("max-h-[80vh]");
  expect(video).toContain("object-contain");
});

test("the end of a page links back to all projects and home", () => {
  const h = html(withSeriesAndDemo);
  const end = h.slice(h.indexOf("Built with"));
  expect(end).toContain('href="/projects/"');
  expect(end).toContain('href="/"');
});

test("status text and focus rings are readable on the light page", () => {
  const h = html({ ...withSeriesAndDemo, links: [{ label: "Site", url: "https://example.com" }] });
  expect(h).toMatch(/class="[^"]*text-DarkLava[^"]*">Coming soon</);
  expect(h).not.toMatch(/outline-gold|hover:text-gold|text-SageGray/);
  expect(h).toContain("focus-visible:outline-black");
  expect(renderToString(<ProjectsIndex projects={[withSeries]} />)).not.toMatch(/outline-gold/);
});

test("a single screenshot uses the full width", () => {
  const one = html({ ...base, demo: { kind: "images", images: ["/assets/a.jpg"] } });
  const two = html({ ...base, demo: { kind: "images", images: ["/assets/a.jpg", "/assets/b.jpg"] } });
  expect(one).not.toContain("md:grid-cols-2");
  expect(two).toContain("md:grid-cols-2");
});
