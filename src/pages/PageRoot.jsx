import { PageNav, ProjectPage } from "./ProjectPage.jsx";
import { ProjectsIndex } from "./ProjectsIndex.jsx";

// Chooses what to render from the root element's data-page / data-slug.
export function PageRoot({ page, slug, projects }) {
  if (page === "index") return <ProjectsIndex projects={projects} />;

  const project = projects.find((x) => x.slug === slug);
  if (project) return <ProjectPage project={project} />;

  return (
    <main className="max-w-5xl px-6 pb-24 mx-auto md:px-10">
      <PageNav />
      <h1 className="pt-10 text-5xl font-light md:text-7xl">Project not found</h1>
      <p className="mt-6 text-xl">
        This address doesn&apos;t match a project. <a href="/projects/" className="underline underline-offset-4">See all projects</a>.
      </p>
    </main>
  );
}
