import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

// GitHub Actions deploys whatever `pnpm build` produces, so the checks must be part of it.
test("the deploy build checks the data and the built site", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  expect(pkg.scripts.build).toBe("vite build && node scripts/check-dist.mjs");
  expect(readFileSync("vite.config.js", "utf8")).toContain("assertValidProjects(projects)");
});

// pnpm 12 stops the install on esbuild's unapproved build script; the lockfile is made with pnpm 10.
test("the deploy pins pnpm 10, the version the lockfile is made with", () => {
  const workflow = readFileSync(".github/workflows/deploy.yml", "utf8");
  expect(workflow).toMatch(/uses: pnpm\/action-setup@v4\s+with:\s+version: 10\s/);
  expect(workflow).not.toMatch(/version: latest/);
});
