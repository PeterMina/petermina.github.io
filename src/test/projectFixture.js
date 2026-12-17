// Test helper: a minimal valid project, slug "x", with any fields overridden.
export function p(overrides = {}) {
  return {
    slug: "x",
    name: "X",
    tagline: "A test project.",
    description: "A test project used in unit tests.",
    tags: ["Test"],
    image: null,
    featured: true,
    series: null,
    demo: null,
    repo: null,
    links: [],
    ...overrides,
  };
}
