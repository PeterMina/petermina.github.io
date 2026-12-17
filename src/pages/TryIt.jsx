// "Try it": a live demo to open, a short clip to play, or a few pictures.
export function TryIt({ demo, name }) {
  return (
    <section aria-labelledby="try-heading" className="mt-20">
      <h2 id="try-heading" className="pb-6 text-3xl md:text-4xl">
        Try it
      </h2>

      {demo.kind === "live" && (
        <a
          href={demo.url}
          target="_blank"
          rel="noreferrer"
          className="inline-block px-8 py-4 text-xl bg-black text-primary hover:bg-gold hover:text-black focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          Open the demo
        </a>
      )}

      {demo.kind === "clip" && (
        <div className="border-8 border-black bg-black">
          <video
            className="block w-full max-h-[80vh] object-contain"
            src={demo.src}
            poster={demo.poster}
            muted
            loop
            playsInline
            controls
            preload="none"
            aria-label={`${name}: short demo clip`}
          />
        </div>
      )}

      {demo.kind === "images" && (
        <div className={demo.images.length > 1 ? "grid gap-6 md:grid-cols-2" : "grid gap-6"}>
          {demo.images.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={`${name}, screenshot ${i + 1}`}
              loading="lazy"
              className="w-full border-8 border-black"
            />
          ))}
        </div>
      )}
    </section>
  );
}
