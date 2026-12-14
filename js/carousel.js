/**
 * Wires interactive slide navigation, touch swipe, and lightbox opening
 * for a single project media stage.
 */
export function attachCarousel(stageEl, project, lightbox) {
  const slides = Array.isArray(project.slides) ? project.slides : [];
  if (!stageEl || !slides.length) return;

  const imgEl = stageEl.querySelector("[data-slide-img]");
  const chromeLabelEl = stageEl.querySelector("[data-chrome-label]");
  const statusEl = stageEl.querySelector("[data-slide-status]");
  const prevBtn = stageEl.querySelector('[data-step="-1"]');
  const nextBtn = stageEl.querySelector('[data-step="1"]');
  const viewportEl = stageEl.querySelector("[data-viewport]");
  const expandTriggers = stageEl.querySelectorAll("[data-open-lightbox]");

  let activeIndex = 0;
  let touchStartX = null;

  function render(index) {
    activeIndex = (index + slides.length) % slides.length;
    const slide = slides[activeIndex];
    if (!slide) return;

    if (imgEl) {
      imgEl.src = slide.src;
      imgEl.alt = slide.alt || `${project.title} — ${slide.title}`;
    }

    if (chromeLabelEl) {
      chromeLabelEl.textContent = slide.title;
    }

    if (statusEl) {
      statusEl.textContent =
        slides.length > 1
          ? `${activeIndex + 1} / ${slides.length} · ${slide.title}`
          : slide.title;
    }
  }

  prevBtn?.addEventListener("click", () => render(activeIndex - 1));
  nextBtn?.addEventListener("click", () => render(activeIndex + 1));

  expandTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      lightbox.open({
        slides,
        index: activeIndex,
        projectTitle: project.title,
        trigger,
        onIndexChange: (newIndex) => render(newIndex),
      });
    });
  });

  if (viewportEl && slides.length > 1) {
    viewportEl.addEventListener(
      "touchstart",
      (event) => {
        if (event.touches.length === 1) {
          touchStartX = event.touches[0].clientX;
        }
      },
      { passive: true }
    );

    viewportEl.addEventListener(
      "touchend",
      (event) => {
        if (touchStartX === null || event.changedTouches.length !== 1) return;
        const dx = event.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 40) {
          render(activeIndex + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );
  }

  render(0);
}
