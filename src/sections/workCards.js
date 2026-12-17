import { featuredProjects } from "../data/projects.js";

/** The home page Works cards: featured projects only, each linking to its project page. */
export function workCards(list) {
  return featuredProjects(list).map(({ slug, name, image, tags }) => ({
    slug,
    name,
    href: `/projects/${slug}/`,
    image,
    tags,
  }));
}
