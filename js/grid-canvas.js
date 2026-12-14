/**
 * Architectural drafting grid for the Hero section.
 * Draws hairline intersections that react subtly to pointer movement.
 */
export function initHeroGrid(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const spacing = 40;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let pointer = { x: -9999, y: -9999, active: false };
  let rafId = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    const cols = Math.ceil(width / spacing);
    const rows = Math.ceil(height / spacing);

    for (let r = 1; r < rows; r += 1) {
      const y = r * spacing;
      for (let c = 1; c < cols; c += 1) {
        const x = c * spacing;

        // Horizontal mask fade so intersections breathe around content
        const edgeFade = Math.min(1, x / 90, (width - x) / 90, y / 70, (height - y) / 70);
        if (edgeFade <= 0.05) continue;

        let alpha = 0.14 * edgeFade;
        let isNear = false;

        if (!reducedMotion && pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150) {
            const boost = (1 - dist / 150) * 0.55;
            alpha = Math.min(0.8, alpha + boost);
            isNear = dist < 110;
          }
        }

        // Draw small crosshair every 2 cells, or when highlighted
        if ((r % 2 === 0 && c % 2 === 0) || isNear) {
          const arm = isNear ? 4.5 : 3;
          ctx.strokeStyle = isNear
            ? `rgba(184, 93, 25, ${alpha.toFixed(3)})`
            : `rgba(18, 38, 32, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isNear ? 1.25 : 1;
          ctx.beginPath();
          ctx.moveTo(x - arm, y);
          ctx.lineTo(x + arm, y);
          ctx.moveTo(x, y - arm);
          ctx.lineTo(x, y + arm);
          ctx.stroke();
        }
      }
    }
  }

  function scheduleDraw() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = null;
      draw();
    });
  }

  const hero = canvas.closest(".hero");
  if (hero && !reducedMotion) {
    hero.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active: true,
      };
      scheduleDraw();
    });

    hero.addEventListener("pointerleave", () => {
      pointer.active = false;
      scheduleDraw();
    });
  }

  window.addEventListener("resize", resize, { passive: true });
  resize();
}
