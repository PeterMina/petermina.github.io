// Entry for /projects/ and every project page. Loads no 3D, GSAP or Lenis code.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { projects } from "../data/projects.js";
import { PageRoot } from "./PageRoot.jsx";
import "./pages.css";

const root = document.getElementById("root");
const { page, slug } = root.dataset;

createRoot(root).render(
  <StrictMode>
    <PageRoot page={page} slug={slug} projects={projects} />
  </StrictMode>,
);
