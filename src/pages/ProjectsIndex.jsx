import { PageNav } from "./ProjectPage.jsx";
import { seriesSummary } from "./series.js";
import { TitleCard } from "./TitleCard.jsx";

// Every public project, each linking to its own page.
export function ProjectsIndex({ projects }) {
  return (
    <main className="max-w-6xl px-6 pb-24 mx-auto md:px-10">
      <PageNav />
      <h1 className="pt-10 text-5xl font-light leading-none md:text-8xl">Projects</h1>
      <p className="max-w-[45ch] mt-6 text-xl leading-snug md:text-2xl">
        Everything I have built, and the videos about how.
      </p>

      <ul className="grid gap-x-10 gap-y-16 mt-16 md:grid-cols-2">
        {projects.map((project) => (
          <li key={project.slug}>
            <a href={`/projects/${project.slug}/`} className="block group focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black">
              <div className="border-8 border-black aspect-video">
                {project.image ? (
                  <img src={project.image} alt="" loading="lazy" className="object-cover w-full h-full" />
                ) : (
                  <TitleCard name={project.name} />
                )}
              </div>
              <h2 className="mt-5 text-2xl leading-tight md:text-3xl group-hover:underline underline-offset-4 decoration-2">
                {project.name}
              </h2>
              <p className="mt-2 text-lg font-light leading-snug">{project.tagline}</p>
              {project.series && <p className="mt-2 text-base text-DarkLava">{seriesSummary(project.series)}</p>}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
