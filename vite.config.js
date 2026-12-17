import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { writePages } from "./scripts/pages.mjs";
import { assertValidProjects } from "./src/data/projects.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const projects = JSON.parse(readFileSync(new URL("./src/data/projects.json", import.meta.url), "utf8"));
assertValidProjects(projects); // a pasted YouTube link or a missing field stops the build here

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  server: {
    port: 3000,
    allowedHosts: ["kary-chunkier-welly.ngrok-free.dev"]
  },
  build: {
    rollupOptions: {
      // The home page, the 404 page, and one generated HTML file per project page.
      input: { main: "index.html", notFound: "404.html", ...writePages(projects, root) },
    },
  },
});
