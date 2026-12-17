// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Series } from "./Series.jsx";
import { YouTubeFacade } from "./YouTubeFacade.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const render = (element) => act(() => root.render(element));
const click = (element) => act(() => element.click());
const watchButtons = () => [...container.querySelectorAll("button")].filter((b) => b.textContent === "Watch");

const series = {
  trailer: null,
  episodes: [
    { n: 1, title: "One", youtubeId: "aaaaaaaaaaa" },
    { n: 2, title: "Two", youtubeId: "bbbbbbbbbbb" },
  ],
};

test("Watch on the episode already in the player starts it", () => {
  render(<Series series={series} />);
  click(watchButtons()[1]); // episode 2 is the latest, so it is already in the player
  expect(container.querySelector("iframe")?.src).toContain("bbbbbbbbbbb");
});

test("Watch on another episode starts it, scrolls to it and moves focus to it", () => {
  render(<Series series={series} />);
  click(watchButtons()[0]);
  const frame = container.querySelector("iframe");
  expect(frame?.src).toContain("aaaaaaaaaaa");
  expect(document.activeElement).toBe(frame);
  expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
});

test("pressing play on the thumbnail moves focus to the player", () => {
  render(<YouTubeFacade youtubeId="aaaaaaaaaaa" title="One" />);
  click(container.querySelector("button"));
  expect(document.activeElement).toBe(container.querySelector("iframe"));
});

test("opening a page plays nothing and moves no focus", () => {
  render(<Series series={series} />);
  expect(container.querySelector("iframe")).toBeNull();
  expect(document.activeElement).toBe(document.body);
  expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
});
