import { Series } from "./Series.jsx";
import { TitleCard } from "./TitleCard.jsx";
import { TryIt } from "./TryIt.jsx";

const linkClass = "underline underline-offset-4 decoration-2 hover:decoration-gold focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black";

export function PageNav() {
  return (
    <nav className="flex justify-between py-6 text-lg">
      <a href="/projects/" className={linkClass}>
        All projects
      </a>
      <a href="/" className={linkClass}>
        Home
      </a>
    </nav>
  );
}

// One project: what it is, then its video series, then a demo, then the details.
export function ProjectPage({ project }) {
  const { name, tagline, description, image, series, demo, repo, links, tags } = project;
  const outLinks = [...(repo ? [{ label: "Code on GitHub", url: repo }] : []), ...links];

  return (
    <main className="max-w-5xl px-6 pb-24 mx-auto md:px-10">
      <PageNav />

      <header className="pt-10">
        <h1 className="text-5xl font-light leading-none md:text-8xl">{name}</h1>
        <p className="max-w-[40ch] mt-6 text-xl leading-snug md:text-3xl">{tagline}</p>
        <div className="mt-10 border-8 border-black aspect-video">
          {image ? (
            <img src={image} alt={name} className="object-cover w-full h-full" />
          ) : (
            <TitleCard name={name} />
          )}
        </div>
        <p className="max-w-[65ch] mt-8 text-lg font-light leading-relaxed">{description}</p>
      </header>

      {series && <Series series={series} />}
      {demo && <TryIt demo={demo} name={name} />}

      <section aria-labelledby="built-heading" className="pt-8 mt-20 border-t-2 border-black">
        <h2 id="built-heading" className="text-2xl">
          Built with
        </h2>
        <ul className="flex flex-wrap mt-4 text-lg font-light gap-x-6 gap-y-2">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        {outLinks.length > 0 && (
          <ul className="flex flex-wrap mt-8 text-lg gap-x-8 gap-y-3">
            {outLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer" className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-16 border-t-2 border-black">
        <PageNav />
      </div>
    </main>
  );
}
