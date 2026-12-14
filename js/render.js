import { attachCarousel } from "./carousel.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Validates URLs from portfolio.json to prevent unsafe protocols.
 */
function sanitizeUrl(raw) {
  if (typeof raw !== "string") return "#";
  const value = raw.trim();
  if (!value) return "#";

  if (
    value.startsWith("#") ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:") ||
    value.startsWith("https://") ||
    value.startsWith("http://")
  ) {
    return value;
  }

  // Relative local media/document paths without protocol prefix
  if (/^[a-zA-Z0-9._/-]+$/.test(value) && !value.includes("..")) {
    return value;
  }

  return "#";
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function createIcon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.7");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const paths = {
    expand: [
      { tag: "polyline", attrs: { points: "15 3 21 3 21 9" } },
      { tag: "polyline", attrs: { points: "9 21 3 21 3 15" } },
      { tag: "line", attrs: { x1: "21", y1: "3", x2: "14", y2: "10" } },
      { tag: "line", attrs: { x1: "3", y1: "21", x2: "10", y2: "14" } },
    ],
    phone: [
      {
        tag: "path",
        attrs: {
          d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.68 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.28-1.25a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.68A2 2 0 0 1 22 16.92z",
        },
      },
    ],
    linkedin: [
      {
        tag: "path",
        attrs: {
          d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z",
        },
      },
      { tag: "rect", attrs: { x: "2", y: "9", width: "4", height: "12" } },
      { tag: "circle", attrs: { cx: "4", cy: "4", r: "2" } },
    ],
    github: [
      {
        tag: "path",
        attrs: {
          d: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
        },
      },
    ],
  };

  (paths[name] || []).forEach((item) => {
    const child = document.createElementNS(SVG_NS, item.tag);
    Object.entries(item.attrs).forEach(([k, v]) => child.setAttribute(k, v));
    svg.appendChild(child);
  });

  return svg;
}

function renderHeader(data) {
  const brandEl = document.getElementById("brand-mark");
  const navEl = document.getElementById("site-nav");

  if (brandEl && data.brand) {
    brandEl.replaceChildren();
    brandEl.append(
      document.createTextNode(data.brand.monogram || "ce"),
      el("span", "brand-accent", data.brand.accentChar || ".")
    );
    brandEl.setAttribute("aria-label", `${data.brand.fullName || "Início"} — voltar ao topo`);
  }

  if (navEl && Array.isArray(data.navigation)) {
    navEl.replaceChildren();
    data.navigation.forEach((item) => {
      const link = el("a", null, item.arrow ? `${item.label} ↗` : item.label);
      link.href = sanitizeUrl(item.href);
      navEl.appendChild(link);
    });
  }
}

function renderHero(data) {
  const introEl = document.getElementById("hero-intro");
  const portraitEl = document.getElementById("hero-portrait");
  const hero = data.hero;
  if (!hero) return;

  if (introEl) {
    introEl.replaceChildren();

    introEl.appendChild(el("p", "eyebrow", hero.eyebrow));

    const h1 = el("h1", "hero-title");
    h1.id = "hero-heading";

    const lines = Array.isArray(hero.nameLines) ? hero.nameLines : [];
    lines.forEach((lineText, idx) => {
      const lineWrap = el("span", "hero-title-line");
      const inner = el("span", null, lineText);
      if (hero.accentPeriod && idx === lines.length - 1) {
        inner.appendChild(el("span", "hero-period", "."));
      }
      lineWrap.appendChild(inner);
      h1.appendChild(lineWrap);
    });
    introEl.appendChild(h1);

    introEl.appendChild(el("p", "hero-summary", hero.summary));

    const actions = el("div", "hero-actions");

    if (hero.primaryCta) {
      const primary = el("a", "btn-primary", `${hero.primaryCta.label} ↓`);
      primary.href = sanitizeUrl(hero.primaryCta.href);
      actions.appendChild(primary);
    }

    if (hero.secondaryCta) {
      const secondary = el("a", "link-quiet", `${hero.secondaryCta.label} ↗`);
      secondary.href = sanitizeUrl(hero.secondaryCta.href);
      if (secondary.href.startsWith("http")) {
        secondary.target = "_blank";
        secondary.rel = "noopener noreferrer";
      }
      actions.appendChild(secondary);
    }

    introEl.appendChild(actions);
  }

  if (portraitEl && hero.portrait) {
    portraitEl.replaceChildren();
    const figure = el("figure", "portrait-frame");

    const visual = el("div", "portrait-visual");
    const media = el("div", "portrait-media");
    const img = el("img");
    img.src = sanitizeUrl(hero.portrait.src);
    img.alt = hero.portrait.alt || "";
    img.decoding = "async";
    media.appendChild(img);
    visual.appendChild(media);
    figure.appendChild(visual);

    if (hero.portrait.caption) {
      const caption = el("figcaption", "portrait-caption");
      caption.append(el("span", null, hero.portrait.caption), el("span", "portrait-dot"));
      figure.appendChild(caption);
    }

    portraitEl.appendChild(figure);
  }
}

function buildProjectStage(project, index) {
  const toneClass = project.stageTone === "sage" || index % 2 === 1 ? "stage--sage" : "";
  const stage = el("div", `stage ${toneClass}`.trim());
  const slides = Array.isArray(project.slides) ? project.slides : [];
  const firstSlide = slides[0] || { src: "", title: project.title, alt: project.title };
  const isMobile = project.layout === "mobile";

  const frameWrap = el("div", isMobile ? "stage-handset" : "stage-window");

  if (!isMobile) {
    const chrome = el("div", "stage-chrome");
    const dots = el("span", "stage-dots");
    dots.setAttribute("aria-hidden", "true");
    dots.append(el("i"), el("i"), el("i"));
    const label = el("span", "stage-chrome-label", firstSlide.title);
    label.dataset.chromeLabel = "";
    chrome.append(dots, label);
    frameWrap.appendChild(chrome);
  }

  const viewport = el("div", "stage-viewport");
  viewport.dataset.viewport = "";

  const trigger = el("button", "stage-trigger");
  trigger.type = "button";
  trigger.dataset.openLightbox = "";
  trigger.setAttribute("aria-label", `Ampliar visualização de ${project.title}`);

  const img = el("img", "stage-image");
  img.dataset.slideImg = "";
  img.src = sanitizeUrl(firstSlide.src);
  img.alt = firstSlide.alt || project.title;
  img.loading = "lazy";
  img.decoding = "async";

  const zoomBadge = el("span", "stage-zoom-badge", "Ampliar");
  trigger.append(img, zoomBadge);
  viewport.appendChild(trigger);
  frameWrap.appendChild(viewport);
  stage.appendChild(frameWrap);

  // Controls Row (Carousel pill + Integrated Lightbox button)
  const controls = el("div", "stage-controls");

  if (slides.length > 1) {
    const pill = el("div", "carousel-pill");

    const prev = el("button", "carousel-btn", "←");
    prev.type = "button";
    prev.dataset.step = "-1";
    prev.setAttribute("aria-label", `Slide anterior de ${project.title}`);

    const status = el("span", "carousel-status", `1 / ${slides.length} · ${firstSlide.title}`);
    status.dataset.slideStatus = "";
    status.setAttribute("aria-live", "polite");

    const next = el("button", "carousel-btn", "→");
    next.type = "button";
    next.dataset.step = "1";
    next.setAttribute("aria-label", `Próximo slide de ${project.title}`);

    pill.append(prev, status, next);
    controls.appendChild(pill);
  } else {
    const status = el("span", "carousel-status", firstSlide.title);
    status.dataset.slideStatus = "";
    controls.appendChild(status);
  }

  const expandBtn = el("button", "expand-btn");
  expandBtn.type = "button";
  expandBtn.dataset.openLightbox = "";
  expandBtn.append(createIcon("expand"), el("span", null, "Ampliar"));
  controls.appendChild(expandBtn);

  stage.appendChild(controls);
  return stage;
}

function renderProjects(data, lightbox) {
  const headEl = document.getElementById("projects-head");
  const listEl = document.getElementById("projects-list");

  if (headEl && data.projectsSection) {
    headEl.replaceChildren();
    const sec = data.projectsSection;
    headEl.appendChild(el("p", "section-index", `${sec.index} / ${sec.eyebrow}`));

    const h2 = el("h2", "section-title", sec.heading);
    h2.id = "projects-heading";
    headEl.appendChild(h2);

    if (sec.subtitle) {
      headEl.appendChild(el("p", "section-subtitle", sec.subtitle));
    }
  }

  if (listEl && Array.isArray(data.projects)) {
    listEl.replaceChildren();

    data.projects.forEach((project, idx) => {
      const article = el("article", "project-item reveal");
      if (project.id) article.id = `projeto-${project.id}`;

      const stage = buildProjectStage(project, idx);
      article.appendChild(stage);

      const detailsCol = el("div", "project-details");

      const meta = el("p", "project-meta");
      const metaParts = [project.number, project.year, project.context].filter(Boolean);
      metaParts.forEach((part, partIdx) => {
        if (partIdx > 0) meta.appendChild(el("span", "project-meta-sep", "·"));
        meta.appendChild(el("span", null, part));
      });
      detailsCol.appendChild(meta);

      detailsCol.appendChild(el("h3", "project-title", project.title));
      detailsCol.appendChild(el("p", "project-summary", project.summary));

      if (project.contribution) {
        const accordion = el("details", "contribution");
        const summary = el("summary", null, project.contributionLabel || "Minha contribuição");
        const body = el("p", "contribution-body", project.contribution);
        accordion.append(summary, body);
        detailsCol.appendChild(accordion);
      }

      if (Array.isArray(project.links) && project.links.length) {
        const linksWrap = el("div", "project-links");
        project.links.forEach((item) => {
          const anchor = el("a", "project-link", `${item.label} ↗`);
          anchor.href = sanitizeUrl(item.href);
          if (anchor.href.startsWith("http")) {
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
          }
          linksWrap.appendChild(anchor);
        });
        detailsCol.appendChild(linksWrap);
      }

      article.appendChild(detailsCol);
      listEl.appendChild(article);

      attachCarousel(stage, project, lightbox);
    });
  }
}

function renderAbout(data) {
  const aboutEl = document.getElementById("about-content");
  const about = data.about;
  if (!aboutEl || !about) return;

  aboutEl.replaceChildren();

  const header = el("div", "about-header");
  const headerText = el("div", "about-header-text");
  headerText.appendChild(el("p", "section-index", `${about.index} / ${about.eyebrow}`));

  const h2 = el("h2", "section-title", about.heading);
  h2.id = "about-heading";
  headerText.appendChild(h2);

  const rule = el("div", "about-rule");
  rule.setAttribute("aria-hidden", "true");

  header.append(headerText, rule);
  aboutEl.appendChild(header);

  if (Array.isArray(about.paragraphs)) {
    const copy = el("div", "about-copy");
    about.paragraphs.forEach((text) => copy.appendChild(el("p", null, text)));
    aboutEl.appendChild(copy);
  }

  if (Array.isArray(about.facts) && about.facts.length) {
    const facts = el("dl", "about-facts");
    about.facts.forEach((fact) => {
      const box = el("div", "fact-item");
      box.append(el("dt", "fact-label", fact.label), el("dd", "fact-value", fact.value));
      facts.appendChild(box);
    });
    aboutEl.appendChild(facts);
  }
}

function renderContact(data) {
  const contactEl = document.getElementById("contact-content");
  const contact = data.contact;
  if (!contactEl || !contact) return;

  contactEl.replaceChildren();

  const grid = el("div", "contact-grid");
  const main = el("div", "contact-main");

  main.appendChild(el("p", "section-index", `${contact.index} / ${contact.eyebrow}`));

  const h2 = el("h2", "section-title", contact.heading);
  h2.id = "contact-heading";
  main.appendChild(h2);

  if (contact.note) {
    main.appendChild(el("p", "contact-note", contact.note));
  }

  if (contact.email) {
    const emailRow = el("div", "email-row");

    const emailLink = el("a", "email-link");
    emailLink.href = sanitizeUrl(`mailto:${contact.email}`);
    emailLink.append(el("span", null, contact.email), el("span", "email-arrow", "↗"));

    const copyBtn = el("button", "copy-email-btn", "Copiar e-mail");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(contact.email);
        copyBtn.textContent = "Copiado ✓";
      } catch {
        copyBtn.textContent = contact.email;
      }
      window.setTimeout(() => {
        copyBtn.textContent = "Copiar e-mail";
      }, 2200);
    });

    emailRow.append(emailLink, copyBtn);
    main.appendChild(emailRow);
  }

  const routes = el("div", "contact-routes");
  if (Array.isArray(contact.routes)) {
    contact.routes.forEach((route) => {
      const link = el("a", "contact-route");
      link.href = sanitizeUrl(route.href);
      if (route.external) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      const left = el("span", "contact-route-left");
      left.append(createIcon(route.icon), el("span", null, route.label));

      const arrow = el("span", "contact-route-arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");

      link.append(left, arrow);
      routes.appendChild(link);
    });
  }

  grid.append(main, routes);
  contactEl.appendChild(grid);

  const bottom = el("div", "footer-bottom");
  const year = new Date().getFullYear();
  bottom.appendChild(el("span", null, `© ${year} · ${contact.copyright || ""}`));

  const topLink = el("a", "back-to-top", "Voltar ao topo ↑");
  topLink.href = "#topo";
  bottom.appendChild(topLink);

  contactEl.appendChild(bottom);
}

export function renderPortfolio(data, lightbox) {
  if (data.meta?.title) {
    document.title = data.meta.title;
  }

  renderHeader(data);
  renderHero(data);
  renderProjects(data, lightbox);
  renderAbout(data);
  renderContact(data);
}
