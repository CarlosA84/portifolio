import { initHeroGrid } from "./grid-canvas.js";
import { createLightbox } from "./lightbox.js";
import { renderPortfolio } from "./render.js";

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal, .about-band");
  if (!targets.length) return;

  if (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !("IntersectionObserver" in window)
  ) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -32px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function showLoadError() {
  const main = document.getElementById("main-content");
  if (!main) return;

  const box = document.createElement("div");
  box.className = "wrap load-error";
  box.textContent =
    "Não foi possível carregar os dados do portfólio (data/portfolio.json). Se estiver abrindo localmente, sirva a pasta via HTTP local (ex.: python -m http.server).";
  main.replaceChildren(box);
}

async function bootstrap() {
  initHeroGrid(document.getElementById("hero-canvas"));
  const lightbox = createLightbox();

  try {
    const response = await fetch("data/portfolio.json", { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    renderPortfolio(data, lightbox);
    initScrollReveal();
  } catch {
    showLoadError();
  }
}

bootstrap();
