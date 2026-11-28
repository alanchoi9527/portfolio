/**
 * Client behaviour. Deliberately small.
 * Menu dialog, top-bar hairline on scroll, home plate swapping,
 * works view toggle and filters, whole-row links and the email copy button.
 * Later steps add: canvas isolation, catalogue lookup.
 */

const doc = document.documentElement;
doc.dataset.js = "true";

/* ---------- Top bar hairline ---------- */

const topbar = document.querySelector("[data-topbar]");

if (topbar) {
  let ticking = false;

  const sync = () => {
    topbar.classList.toggle("is-scrolled", window.scrollY > 120);
    ticking = false;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(sync);
  };

  sync();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Home: featured plate + whole-row links ---------- */

const homePlate = document.querySelector("[data-home-plate]");

if (homePlate) {
  const count = homePlate.querySelector("[data-plate-count]");
  const total = String(homePlate.querySelectorAll(".home-plate__link").length).padStart(2, "0");

  const activate = (n) => {
    homePlate.dataset.active = n;
    if (count) count.textContent = `${n.padStart(2, "0")} / ${total}`;
  };

  document.querySelectorAll(".index__row[data-plate]").forEach((row) => {
    const n = row.dataset.plate;
    row.addEventListener("pointerenter", () => activate(n));
    row.addEventListener("focusin", () => activate(n));
  });
}

document.querySelectorAll("[data-href]").forEach((row) => {
  row.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest("a")) return;
    window.location.href = row.dataset.href;
  });
});

/* ---------- Works: INDEX / PLATES toggle + filters ---------- */

const works = document.querySelector("[data-works]");

if (works) {
  const KEY = "works:view";
  const items = Array.from(works.querySelectorAll("[data-filters]"));
  const chips = Array.from(works.querySelectorAll("[data-filter]"));
  const views = Array.from(works.querySelectorAll("[data-view-set]"));

  const setView = (view) => {
    works.dataset.view = view;
    views.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.viewSet === view));
    });
    try {
      sessionStorage.setItem(KEY, view);
    } catch {
      /* private mode — the default view still works */
    }
  };

  const setFilter = (filter) => {
    let shown = 0;

    items.forEach((item) => {
      const tags = (item.dataset.filters || "").split(" ").filter(Boolean);
      const on = filter === "all" || tags.includes(filter);
      item.hidden = !on;
      if (on) shown += 1;
    });

    chips.forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.filter === filter));
    });

    const empty = shown === 0;
    works.dataset.empty = String(empty);
    views.forEach((button) => {
      button.disabled = empty;
    });
  };

  views.forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewSet));
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => setFilter(chip.dataset.filter));
  });

  let stored = "index";
  try {
    stored = sessionStorage.getItem(KEY) || "index";
  } catch {
    /* private mode */
  }
  setView(stored === "plates" ? "plates" : "index");
}

/* ---------- Detail: rail tracks the section in view ---------- */

const detail = document.querySelector("[data-detail]");

if (detail) {
  const rail = detail.querySelector("[data-rail]");
  const links = Array.from(detail.querySelectorAll("[data-rail-link]"));
  const sections = Array.from(detail.querySelectorAll("[data-section]"));
  const nav = detail.querySelector(".rail__nav");

  const setCurrent = (id) => {
    let activeLink = null;

    links.forEach((link) => {
      const on = link.dataset.railLink === id;
      link.classList.toggle("is-current", on);
      if (on) activeLink = link;
    });

    if (activeLink && nav && nav.scrollWidth > nav.clientWidth + 4) {
      // Measure from rects: offsetLeft depends on which ancestor is positioned.
      const navRect = nav.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const left =
        linkRect.left - navRect.left + nav.scrollLeft - nav.clientWidth / 2 + linkRect.width / 2;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      nav.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
    }
  };

  const sync = () => {
    if (!sections.length) return;
    const line = window.scrollY + 160;
    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top + window.scrollY <= line) current = section;
    });
    setCurrent(current.id);
  };

  // Direct geometry read on scroll: nine getBoundingClientRect calls are cheap,
  // and this keeps the rail correct even where rAF is throttled.
  const onScroll = () => sync();

  links.forEach((link) => {
    link.addEventListener("click", () => setCurrent(link.dataset.railLink));
  });

  if (rail) sync();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
}

/* ---------- Lab: hairline field ---------- */

const field = document.querySelector("[data-labfield]");

if (field) {
  const canvas = field.querySelector("[data-lab-canvas]");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const COLS = 24;
  const ROWS = 12;

  if (ctx) {
    field.dataset.canvas = "on";

    let width = 0;
    let height = 0;
    let visible = true;
    let raf = 0;
    let last = 0;

    const measure = () => {
      const rect = field.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const points = (time) => {
      const nodes = [];
      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          const x = (col / (COLS - 1)) * width;
          const y = (row / (ROWS - 1)) * height;
          const drift = Math.sin(time * 0.00035 + row * 0.9 + col * 0.35) * (height / 90);
          nodes.push([x, y + drift]);
        }
      }
      return nodes;
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const nodes = points(time);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(74, 68, 59, 0.20)";

      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          const i = row * COLS + col;
          const [x, y] = nodes[i];
          ctx.beginPath();
          if (col < COLS - 1) {
            ctx.moveTo(x, y);
            ctx.lineTo(nodes[i + 1][0], nodes[i + 1][1]);
          }
          if (row < ROWS - 1) {
            ctx.moveTo(x, y);
            ctx.lineTo(nodes[i + COLS][0], nodes[i + COLS][1]);
          }
          ctx.stroke();

          if ((row * COLS + col) % 47 === 0) {
            ctx.fillStyle = "rgba(176, 58, 38, 0.55)";
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
      }
    };

    const loop = (time) => {
      if (time - last > 33) {
        draw(time);
        last = time;
      }
      raf = window.requestAnimationFrame(loop);
    };

    const start = () => {
      window.cancelAnimationFrame(raf);
      draw(performance.now());
      if (!reduce.matches && visible) raf = window.requestAnimationFrame(loop);
    };

    measure();
    start();

    window.addEventListener(
      "resize",
      () => {
        measure();
        start();
      },
      { passive: true },
    );

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !reduce.matches) start();
        else window.cancelAnimationFrame(raf);
      }).observe(field);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) window.cancelAnimationFrame(raf);
      else start();
    });
  }
}

/* ---------- Contact: copy email ---------- */

const copyButton = document.querySelector("[data-copy-email]");

if (copyButton) {
  const label = copyButton.textContent;
  const status = document.querySelector("[data-copy-status]");
  const say = (text) => {
    if (status) status.textContent = text;
  };

  copyButton.addEventListener("click", async () => {
    const value = copyButton.dataset.copyValue || "";
    const done = (text) => {
      copyButton.textContent = text;
      say(text);
      window.setTimeout(() => {
        copyButton.textContent = label;
        say("");
      }, 2500);
    };
    try {
      await navigator.clipboard.writeText(value);
      done("Copied");
    } catch {
      done("Copy failed");
    }
  });
}

const dialog = document.getElementById("site-menu");
const openButton = document.querySelector("[data-menu-open]");
const closeButton = document.querySelector("[data-menu-close]");

if (dialog && openButton && typeof dialog.showModal === "function") {
  const open = () => {
    dialog.showModal();
    openButton.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  };

  openButton.addEventListener("click", open);

  closeButton?.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    openButton.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    openButton.focus({ preventScroll: true });
  });
}

/* ---------- Media facades: video and embeds load on click ---------- */

document.addEventListener("click", (event) => {
  const play = event.target.closest("[data-media-play]");

  if (play) {
    const figure = play.closest(".slot");
    const src = play.dataset.src;
    if (!figure || !src) return;

    const video = document.createElement("video");
    video.className = "slot__video";
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    if (play.dataset.poster) video.poster = play.dataset.poster;
    video.src = src;
    figure.append(video);
    const poster = figure.querySelector(".slot__img");
    if (poster) poster.remove();
    play.remove();
    video.play().catch(() => {});
    return;
  }

  const load = event.target.closest("[data-embed-load]");

  if (load) {
    const figure = load.closest(".slot");
    const src = load.dataset.src;
    if (!figure || !src) return;

    const frame = document.createElement("iframe");
    frame.className = "slot__frame";
    frame.src = src;
    frame.title = load.dataset.title || "Interactive build";
    frame.loading = "eager";
    frame.allow = "autoplay; fullscreen; gamepad; xr-spatial-tracking";
    frame.setAttribute("allowfullscreen", "");
    figure.append(frame);
    load.remove();

    const poster = figure.querySelector(".slot__img");
    if (poster) poster.remove();

    const timer = window.setTimeout(() => {
      if (!figure.querySelector(".slot__frame")) return;
      const note = document.createElement("p");
      note.className = "facade__error";
      note.textContent = "Still loading — the build may be offline or too large. Open it in a new tab.";
      const link = document.createElement("a");
      link.href = src;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = " Open the file";
      note.append(link);
      figure.append(note);
    }, 8000);

    frame.addEventListener("load", () => window.clearTimeout(timer), { once: true });
  }
});
/* ---------- Broken image fallback ---------- */

document.addEventListener(
  "error",
  (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || !img.closest(".slot")) return;
    const figure = img.closest(".slot");
    figure.classList.add("is-broken");
    img.remove();
    if (!figure.querySelector(".slot__missing")) {
      const note = document.createElement("p");
      note.className = "slot__missing";
      note.textContent = `Missing image — ${img.getAttribute("src") || "no source"}`;
      figure.append(note);
    }
  },
  true,
);