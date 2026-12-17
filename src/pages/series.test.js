import { expect, test } from "vitest";
import { featuredVideo, isPublished, seriesSummary } from "./series.js";

const ep = (n, youtubeId = null) => ({ n, title: `Ep ${n}`, youtubeId });
const eleven = (ids = {}) => Array.from({ length: 11 }, (_, i) => ep(i + 1, ids[i + 1] ?? null));

test("isPublished is true only with a video id", () => {
  expect(isPublished(ep(1))).toBe(false);
  expect(isPublished(ep(1, "abcdefghijk"))).toBe(true);
});

test("featuredVideo picks the highest-numbered published episode, even out of order", () => {
  const series = { trailer: null, episodes: [ep(1), ep(2), ep(3, "ccccccccccc")] };
  expect(featuredVideo(series)).toEqual({ youtubeId: "ccccccccccc", title: "Ep 3", label: "Episode 3" });
  expect(isPublished(series.episodes[0])).toBe(false);
});

test("featuredVideo prefers the latest episode over the trailer", () => {
  const series = { trailer: { title: "T", youtubeId: "ttttttttttt" }, episodes: [ep(1, "aaaaaaaaaaa"), ep(2, "bbbbbbbbbbb")] };
  expect(featuredVideo(series).label).toBe("Episode 2");
});

test("featuredVideo falls back to a published trailer, else null", () => {
  expect(featuredVideo({ trailer: { title: "T", youtubeId: "ttttttttttt" }, episodes: [ep(1)] })).toEqual({
    youtubeId: "ttttttttttt",
    title: "T",
    label: "Trailer",
  });
  expect(featuredVideo({ trailer: { title: "T", youtubeId: null }, episodes: [ep(1)] })).toBeNull();
});

test("seriesSummary counts what is out", () => {
  expect(seriesSummary({ trailer: null, episodes: eleven() })).toBe("11 episodes · coming soon");
  expect(seriesSummary({ trailer: null, episodes: eleven({ 1: "aaaaaaaaaaa" }) })).toBe("1 of 11 episodes out");
  const all = Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i + 1, "aaaaaaaaaaa"]));
  expect(seriesSummary({ trailer: null, episodes: eleven(all) })).toBe("11 episodes");
});
