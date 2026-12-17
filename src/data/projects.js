// The one list of public projects. The home page, /projects/ and every project
// page are built from src/data/projects.json; this file checks it.
import data from "./projects.json";

export const projects = data;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const DEMO_KINDS = ["live", "clip", "images"];

function strings(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

function checkYoutubeId(id, what) {
  if (id === null || id === undefined) return [];
  return YOUTUBE_ID.test(id) ? [] : [`${what} youtubeId must be the 11-character video id, not a link`];
}

function checkAsset(path, what) {
  return typeof path === "string" && path.startsWith("/assets/") ? [] : [`${what} must start with /assets/`];
}

function checkSeries(series) {
  if (series === null) return [];
  const problems = [];
  if (!Array.isArray(series.episodes)) return ["series episodes must be a list"];
  const episodes = series.episodes;
  if (series.trailer) problems.push(...checkYoutubeId(series.trailer.youtubeId, "trailer"));
  if (episodes.some((ep, i) => ep.n !== i + 1)) {
    problems.push("episodes must be numbered 1, 2, 3… in order");
  }
  for (const ep of episodes) {
    if (isBlank(ep.title)) problems.push(`episode ${ep.n} title is empty`);
    problems.push(...checkYoutubeId(ep.youtubeId, `episode ${ep.n}`));
  }
  return problems;
}

function checkDemo(demo) {
  if (demo === null) return [];
  if (!DEMO_KINDS.includes(demo.kind)) return ["demo kind must be live, clip or images"];
  if (demo.kind === "live") {
    return typeof demo.url === "string" && demo.url.startsWith("https://")
      ? []
      : ["live demo url must start with https://"];
  }
  if (demo.kind === "clip") {
    return [...checkAsset(demo.src, "demo src"), ...checkAsset(demo.poster, "demo poster")];
  }
  if (!Array.isArray(demo.images) || demo.images.length === 0) return ["demo images must not be empty"];
  return demo.images.flatMap((img) => checkAsset(img, "demo image"));
}

function checkProject(project) {
  const problems = [];
  if (!SLUG.test(project.slug)) problems.push("slug must be lowercase letters, digits and dashes");
  for (const field of ["name", "tagline", "description"]) {
    if (isBlank(project[field])) problems.push(`${field} is empty`);
  }
  if (!Array.isArray(project.tags)) problems.push("tags must be a list");
  if (!Array.isArray(project.links)) problems.push("links must be a list");
  if (project.image !== null) problems.push(...checkAsset(project.image, "image"));
  problems.push(...checkSeries(project.series));
  problems.push(...checkDemo(project.demo));
  if (project.repo !== null && !String(project.repo).startsWith("https://github.com/PeterMina/")) {
    problems.push("repo must be null or a https://github.com/PeterMina/ link");
  }
  if (strings(project).some((s) => s.includes("/Users/") || s.includes("~/"))) {
    problems.push("contains a Mac folder path");
  }
  return problems;
}

/** Returns one "<slug>: <problem>" string per problem; empty when the list is valid. */
export function validateProjects(list) {
  const seen = new Set();
  const errors = [];
  for (const project of list) {
    const slug = project.slug;
    if (seen.has(slug)) errors.push(`${slug}: duplicate slug`);
    seen.add(slug);
    errors.push(...checkProject(project).map((problem) => `${slug}: ${problem}`));
  }
  return errors;
}

/** Throws with every problem listed, so a bad projects.json stops the build instead of going live. */
export function assertValidProjects(list) {
  const errors = validateProjects(list);
  if (errors.length > 0) {
    throw new Error(`src/data/projects.json has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  }
}

/** The projects shown on the home page, in list order. */
export function featuredProjects(list) {
  return list.filter((project) => project.featured);
}
