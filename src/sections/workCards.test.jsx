import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { TitleCard } from "../pages/TitleCard.jsx";
import { p } from "../test/projectFixture.js";
import { workCards } from "./workCards.js";

test("only featured, in order, linking to project pages", () => {
  const cards = workCards([p({ slug: "a" }), p({ slug: "b", featured: false }), p({ slug: "c" })]);
  expect(cards.map((c) => c.slug)).toEqual(["a", "c"]); // the preview reads cards[i], never the full list
  expect(cards[0].href).toBe("/projects/a/");
});

test("a card carries name, image and tags", () => {
  const [card] = workCards([p({ slug: "a", name: "A", image: "/assets/a.jpg", tags: ["React"] })]);
  expect(card).toEqual({ slug: "a", name: "A", href: "/projects/a/", image: "/assets/a.jpg", tags: ["React"] });
});

test("a missing picture becomes a title card", () => {
  const html = renderToString(<TitleCard name="Kholysthenics" />);
  expect(html).toContain("data-title-card");
  expect(html).toContain("Kholysthenics");
});
