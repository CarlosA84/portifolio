/**
 * Integrated accessible Lightbox powered by native <dialog>.
 * Supports keyboard navigation, backdrop dismissal, and touch swipe.
 */
export function createLightbox() {
  const dialog = document.getElementById("lightbox");
  const imgEl = document.getElementById("lightbox-image");
  const captionEl = document.getElementById("lightbox-caption");
  const counterEl = document.getElementById("lightbox-counter");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");
  const closeBtn = document.getElementById("lightbox-close");
  const stageEl = document.getElementById("lightbox-stage");

  if (!dialog || !imgEl || !captionEl || !counterEl) {
    return { open() {} };
  }

  let slides = [];
  let currentIndex = 0;
  let projectTitle = "";
  let onIndexChange = null;
  let lastTrigger = null;
  let touchStartX = null;

  function renderCurrent() {
    const slide = slides[currentIndex];
    if (!slide) return;

    imgEl.src = slide.src;
    imgEl.alt = slide.alt || `${projectTitle} — ${slide.title}`;
    captionEl.textContent = projectTitle ? `${projectTitle} — ${slide.title}` : slide.title;
    counterEl.textContent = `${currentIndex + 1} / ${slides.length}`;

    const hasMultiple = slides.length > 1;
    prevBtn.hidden = !hasMultiple;
    nextBtn.hidden = !hasMultiple;
  }

  function step(delta) {
    if (slides.length <= 1) return;
    currentIndex = (currentIndex + delta + slides.length) % slides.length;
    renderCurrent();
    if (typeof onIndexChange === "function") {
      onIndexChange(currentIndex);
    }
  }

  function close() {
    if (dialog.open) {
      dialog.close();
    }
  }

  function open(options) {
    slides = Array.isArray(options.slides) ? options.slides : [];
    if (!slides.length) return;

    currentIndex = Math.max(0, Math.min(options.index || 0, slides.length - 1));
    projectTitle = options.projectTitle || "";
    onIndexChange = options.onIndexChange || null;
    lastTrigger = options.trigger || document.activeElement;

    renderCurrent();

    if (!dialog.open) {
      dialog.showModal();
    }
    closeBtn?.focus();
  }

  prevBtn?.addEventListener("click", () => step(-1));
  nextBtn?.addEventListener("click", () => step(1));
  closeBtn?.addEventListener("click", close);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      close();
    }
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  });

  dialog.addEventListener("close", () => {
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  });

  stageEl?.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length === 1) {
        touchStartX = event.touches[0].clientX;
      }
    },
    { passive: true }
  );

  stageEl?.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 42) {
        step(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  return { open, close };
}
