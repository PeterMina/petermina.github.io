import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

// GitHub Actions deploys whatever `pnpm build` produces, so the checks must be part of it.
test("the deploy build checks the data and the built site", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  expect(pkg.scripts.build).toBe("vite build && node scripts/check-dist.mjs");
  expect(readFileSync("vite.config.js", "utf8")).toContain("assertValidProjects(projects)");
});
