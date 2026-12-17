// Writes one real HTML file per project page (plus /projects/), each with its own
// title and preview tags, so GitHub Pages can serve them without a router and a
// link pasted under a video shows a proper card. vite.config.js calls writePages.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const SITE_URL = "https://petermina.github.io";
const DEFAULT_IMAGE = "/images/hero.png";

export function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function pageHtml({ title, description, imagePath, path, page, slug }) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const url = escapeHtml(SITE_URL + path);
  const image = escapeHtml(SITE_URL + (imagePath ?? DEFAULT_IMAGE));
  const root = slug
    ? `<div id="root" data-page="${page}" data-slug="${escapeHtml(slug)}"></div>`
    : `<div id="root" data-page="${page}"></div>`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${t}</title>
    <meta name="description" content="${d}">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${t}">
    <meta property="og:description" content="${d}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" type="image/png" href="/images/spiderlogo.png" />
  </head>
  <body>
    ${root}
    <script type="module" src="/src/pages/main.jsx"></script>
  </body>
</html>
`;
}

function write(file, html) {
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, html);
  return file;
}

/** Writes projects/index.html and projects/<slug>/index.html; returns a Rollup input map. */
export function writePages(projects, rootDir) {
  const input = {
    "projects-index": write(
      join(rootDir, "projects/index.html"),
      pageHtml({
        title: "Projects — Peter Mina",
        description: "Everything Peter Mina has built, and the videos about how.",
        imagePath: null,
        path: "/projects/",
        page: "index",
      }),
    ),
  };
  for (const project of projects) {
    input[`project-${project.slug}`] = write(
      join(rootDir, "projects", project.slug, "index.html"),
      pageHtml({
        title: `${project.name} — Peter Mina`,
        description: project.tagline,
        imagePath: project.image,
        path: `/projects/${project.slug}/`,
        page: "project",
        slug: project.slug,
      }),
    );
  }
  return input;
}
