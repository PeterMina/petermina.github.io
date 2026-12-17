// Pure helpers for a project's video series.

export function isPublished(item) {
  return Boolean(item?.youtubeId);
}

/** The video to show in the player: the latest published episode, else a published trailer. */
export function featuredVideo(series) {
  const latest = [...(series?.episodes ?? [])].filter(isPublished).sort((a, b) => b.n - a.n)[0];
  if (latest) return { youtubeId: latest.youtubeId, title: latest.title, label: `Episode ${latest.n}` };
  if (isPublished(series?.trailer)) {
    return { youtubeId: series.trailer.youtubeId, title: series.trailer.title, label: "Trailer" };
  }
  return null;
}

export function seriesSummary(series) {
  const total = series.episodes.length;
  const out = series.episodes.filter(isPublished).length;
  if (out === 0) return `${total} episodes · coming soon`;
  if (out < total) return `${out} of ${total} episodes out`;
  return `${total} episodes`;
}
