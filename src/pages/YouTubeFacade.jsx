import { useState } from "react";

// Shows the video's thumbnail and loads YouTube's player only when tapped,
// so a project page stays light until someone actually wants to watch.
export function YouTubeFacade({ youtubeId, title, autoplay = false }) {
  const [playing, setPlaying] = useState(autoplay);

  if (playing) {
    return (
      <iframe
        className="block w-full h-full"
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="relative block w-full h-full group focus-visible:outline-4 focus-visible:outline-gold"
      aria-label={`Play: ${title}`}
    >
      <img
        src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
        alt=""
        className="object-cover w-full h-full"
        loading="lazy"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex items-center justify-center bg-black size-20 text-primary transition-colors group-hover:bg-gold group-hover:text-black">
          <svg viewBox="0 0 24 24" className="size-8" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </span>
      </span>
    </button>
  );
}
