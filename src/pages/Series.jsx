import { useState } from "react";
import { featuredVideo, isPublished, seriesSummary } from "./series.js";
import { YouTubeFacade } from "./YouTubeFacade.jsx";

// The video series, first thing on a project page: the player (once anything is
// published), then every episode in order, watchable or marked coming soon.
export function Series({ series }) {
  // plays counts Watch presses: each one remounts the player so it starts, even on the same video.
  const [player, setPlayer] = useState(() => ({ video: featuredVideo(series), plays: 0 }));
  const current = player.video;

  const rows = [
    ...(series.trailer ? [{ key: "trailer", number: "", label: "Trailer", ...series.trailer }] : []),
    ...series.episodes.map((ep) => ({ key: `ep-${ep.n}`, number: String(ep.n), label: `Episode ${ep.n}`, ...ep })),
  ];

  const watch = (row) =>
    setPlayer((prev) => ({
      video: { youtubeId: row.youtubeId, title: row.title, label: row.label },
      plays: prev.plays + 1,
    }));

  return (
    <section aria-labelledby="series-heading" className="mt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pb-4">
        <h2 id="series-heading" className="text-3xl md:text-4xl">
          The series
        </h2>
        <p className="text-lg font-light text-DarkLava">{seriesSummary(series)}</p>
      </div>

      {current && (
        <figure className="mb-8">
          <div className="border-8 border-black aspect-video bg-black">
            <YouTubeFacade
              key={`${current.youtubeId}-${player.plays}`}
              youtubeId={current.youtubeId}
              title={current.title}
              autoplay={player.plays > 0}
            />
          </div>
          <figcaption className="mt-3 text-lg font-light">
            {current.label}: {current.title}
          </figcaption>
        </figure>
      )}

      <ol className="border-t-2 border-black">
        {rows.map((row) => (
          <li key={row.key} className="flex items-baseline gap-4 py-4 border-b-2 border-black md:gap-8">
            <span className="w-10 text-3xl font-light text-right shrink-0 md:w-16 md:text-5xl" aria-hidden="true">
              {row.number}
            </span>
            <span className="flex-1 text-lg leading-snug md:text-2xl">
              <span className="sr-only">{row.label}: </span>
              {row.number === "" && <span className="block text-base font-light text-DarkLava">Trailer</span>}
              {row.title}
            </span>
            {isPublished(row) ? (
              <button
                type="button"
                onClick={() => watch(row)}
                className="px-4 py-2 text-base bg-black shrink-0 text-primary hover:bg-gold hover:text-black focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Watch
              </button>
            ) : (
              <span className="text-base font-light shrink-0 text-DarkLava">Coming soon</span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
