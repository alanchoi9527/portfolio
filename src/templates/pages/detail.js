import { esc, href } from "../url.js";
import { emptySlot, mediaSlot, slotSpec } from "../components.js";

/**
 * Project detail — §0{folio}.1.
 * One template for all works: sticky rail (9 anchors) + an 8-column archive.
 * Every media block is an empty slot until the work exists — no fake frames.
 */

export const SECTION_ORDER = ["concept", "research", "process", "build", "challenges", "outcome", "reflection"];

const pad = (n) => String(n).padStart(2, "0");

/** Sections this project actually shows, in reading order. */
function visibleSections(project) {
  return SECTION_ORDER.filter((key) => {
    const section = findSection(project, key);
    return section && !section.hidden;
  });
}

/** Section numbers are assigned per project, so a hidden section leaves no gap. */
function numbersFor(project) {
  const map = {};
  visibleSections(project).forEach((key, index) => {
    map[key] = pad(index + 1);
  });
  map.files = pad(visibleSections(project).length + 1);
  return map;
}

const STATUS_LABEL = {
  "in-progress": "In progress",
  complete: "Complete",
  archived: "Archived",
};

const findSection = (project, key) => project.sections.find((s) => s.key === key);

export function projectPage({ site, project, projects }) {
  const total = String(projects.length).padStart(2, "0");
  const index = projects.indexOf(project) + 1;

  const numbers = numbersFor(project);

  const body = `<article class="detail" data-detail data-slug="${esc(project.slug)}">
  <div class="detail__layout container">
    ${rail(project, index, total, numbers)}

    <div class="detail__main">
      ${frameSection(project, index, total)}
      ${visibleSections(project)
        .map((key) => sectionBlock(project, key, numbers))
        .join("\n      ")}
      ${filesSection(project, numbers)}
    </div>
  </div>

  ${nextBlock(project, projects)}
</article>`;

  return {
    url: `/works/${project.slug}/`,
    title: `${project.title.en} — ${site.identity.name.en}`,
    description: project.summary.en,
    active: "works",
    body,
  };
}

/* ---------- Rail ---------- */

function rail(project, index, total, numbers) {
  const entries = [
    { id: "frame", no: "", label: "Frame" },
    ...visibleSections(project).map((key) => {
      const section = findSection(project, key);
      return { id: key, no: numbers[key], label: section?.label?.en ?? key.toUpperCase() };
    }),
    ...((project.files ?? []).length
      ? [{ id: "files", no: numbers.files, label: "Files" }]
      : []),
  ];

  const links = entries
    .map(
      (entry, i) => `<a class="rail__link${i === 0 ? " is-current" : ""}" href="#${entry.id}" data-rail-link="${
        entry.id
      }"><span class="rail__dot" aria-hidden="true"></span>${
        entry.no ? `<span class="rail__num">${entry.no}</span>` : ""
      }<span class="rail__label">${esc(entry.label)}</span></a>`,
    )
    .join("\n        ");

  return `<aside class="rail" data-rail aria-label="Sections in this work">
      <div class="rail__top">
        <span class="rail__folio">§${esc(project.folio)}.1</span>
        <span class="rail__count">${esc(project.folio)} / ${total}</span>
      </div>
      <nav class="rail__nav">
        ${links}
      </nav>
    </aside>`;
}

/* ---------- Frame ---------- */

function frameSection(project, index, total) {
  const rows = [
    ["Role", project.role?.en],
    ["Year", project.year],
    ["Medium", project.medium?.en],
    ["Duration", project.duration?.en],
    ["Stack", (project.stack ?? []).join(" · ")],
    ["Tools", (project.tools ?? []).join(" · ")],
    ["Status", STATUS_LABEL[project.status] ?? project.status],
  ]
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<div class="meta__row"><dt class="meta__key">${esc(label)}</dt><dd class="meta__val">${esc(value)}</dd></div>`,
    )
    .join("\n          ");

  return `<section class="frame" id="frame" data-section="frame">
        <p class="frame__kicker">§${esc(project.folio)}.1 · Work ${String(index).padStart(2, "0")} of ${total}</p>
        <h1 class="frame__title">${esc(project.title.en)}</h1>
        <p class="frame__summary">${esc(project.summary.en)}</p>
        <div class="frame__media">${mediaSlot(project.featured, {
            className: "frame__slot",
            depth: 2,
            loading: "eager",
          })}</div>
        <dl class="meta">
          ${rows}
        </dl>
      </section>`;
}

/* ---------- Sections ---------- */

/** Paragraphs, with "- " lines collected into a list. */
function bodyHtml(text) {
  const blocks = [];
  let list = null;
  const flush = () => {
    if (!list) return;
    blocks.push(`<ul>${list.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`);
    list = null;
  };

  for (const rawLine of String(text).split(/\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith("- ")) {
      (list ??= []).push(line.slice(2).trim());
    } else {
      flush();
      blocks.push(`<p>${esc(line)}</p>`);
    }
  }
  flush();
  return blocks.join("");
}

function sectionBlock(project, key, numbers) {
  const section = findSection(project, key);
  if (!section) return "";

  const no = numbers[key];
  const parts = [];

  if (section.body?.en) {
    parts.push(`<div class="prose">${bodyHtml(section.body.en)}</div>`);
  }

  if (key === "build" && (project.stack ?? []).length) {
    parts.push(
      `<ul class="build__stack">${project.stack
        .map((item) => `<li>${esc(item)}</li>`)
        .join("")}</ul>`,
    );
  }

  for (const media of section.media ?? []) {
    parts.push(mediaBlock(media, key));
  }

  if (key === "challenges" && (section.challenges ?? []).length) {
    parts.push(challengeList(section.challenges));
  }

  return `<section class="sec" id="${key}" data-section="${key}">
        <header class="sec__head">
          <span class="sec__no">${no}</span>
          <h2 class="sec__title">${esc(section.label?.en ?? key)}</h2>
        </header>
        <div class="sec__body">
          ${parts.join("\n          ")}
        </div>
      </section>`;
}

function mediaBlock(media, key) {
  const slot = media.slot;

  if (slot.kind === "text") return textSlot(media);

  const filled = media.status === "filled";
  const wrap = slot.kind === "imageSet" ? "gallery" : "figure";
  const emptyClass = slot.kind === "imageSet" ? "gallery__slot" : "figure__slot";
  const caption =
    !filled && slot.kind === "imageSet"
      ? `<p class="gallery__note">${esc(slotSpec(slot))} — each frame keeps its own caption.</p>`
      : "";

  return `<div class="${wrap}">
            ${mediaSlot(media, { className: filled ? "" : emptyClass, depth: 2 })}
            ${caption}
          </div>`;
}

function challengeList(challenges) {
  const items = challenges
    .map(
      (challenge, i) => `<li class="challenge">
            <span class="challenge__no">${String(i + 1).padStart(2, "0")}</span>
            <div class="challenge__cols">
              <div class="challenge__part">
                <span class="label">Problem</span>
                <p>${esc(challenge.problem?.en)}</p>
              </div>
              <div class="challenge__part">
                <span class="label">Approach</span>
                <p>${esc(challenge.approach?.en)}</p>
              </div>
            </div>
          </li>`,
    )
    .join("\n          ");

  return `<ol class="challenges">
          ${items}
          </ol>`;
}

function textSlot(media) {
  const slot = media.slot;

  if (media.status === "filled" && media.body?.en) {
    return `<div class="textslot textslot--filled" data-slot="${esc(slot.slotId)}"><div class="prose">${bodyHtml(
      media.body.en,
    )}</div></div>`;
  }

  return `<div class="textslot" data-slot="${esc(slot.slotId)}">
            <div class="textslot__head">
              <span class="textslot__tag">[PLACEHOLDER]</span>
              <span class="textslot__id">${esc(slot.slotId)}</span>
            </div>
            <p class="textslot__spec">${esc(slotSpec(slot))}</p>
            <p class="textslot__note">Not written yet.</p>
          </div>`;
}

/* ---------- Files ---------- */

function filesSection(project, numbers) {
  const files = project.files ?? [];
  if (!files.length) return "";

  const blocks = files
    .map((file, i) => {
      const slot = file.slot;
      const tag = `${numbers.files}.${i + 1}`;

      if (slot.kind === "text") {
        return `<div class="file">
            <p class="file__label">${tag} · Prompt archive</p>
            ${textSlot(file)}
          </div>`;
      }

      if (slot.kind === "file") {
        return `<div class="file">
            <p class="file__label">${tag} · ${esc(file.label?.en ?? "Link")}</p>
            ${mediaSlot(file, { depth: 2 })}
          </div>`;
      }

      const filled = file.status === "filled";
      const action = slot.kind === "video" ? "Play film" : "Load build";
      const label = file.caption?.en ?? (slot.kind === "video" ? "Film" : "Interactivity");
      const note =
        slot.kind === "video"
          ? "Poster first, sound off; the file plays only when asked."
          : "Loads on click. The build must stay under 30 MB.";

      return `<div class="file">
            <div class="file__media">${mediaSlot(file, {
              className: filled ? "" : "facade__slot",
              depth: 2,
            })}</div>
            <div class="file__bar">
              <p class="file__label">${tag} · ${label}</p>
              ${filled ? "" : `<button class="btn btn--quiet" type="button" disabled>${esc(action)}</button>`}
            </div>
            ${filled ? "" : `<p class="file__note">${esc(note)}</p>`}
          </div>`;
    })
    .join("\n          ");

  return `<section class="sec sec--files" id="files" data-section="files">
        <header class="sec__head">
          <span class="sec__no">${numbers.files}</span>
          <h2 class="sec__title">FILES</h2>
        </header>
        <div class="sec__body files">
          ${blocks}
        </div>
      </section>`;
}

/* ---------- Next ---------- */

function nextBlock(project, projects) {
  const next =
    projects.find((item) => item.id === project.next) ??
    projects[(projects.indexOf(project) + 1) % projects.length];

  const url = href(2, `/works/${next.slug}/`);

  return `<div class="next">
    <div class="next__inner">
      <a class="next__link" href="${url}" data-next>
        <span class="next__kicker">Next work</span>
        <span class="next__row">
          <span class="next__no">${esc(next.folio)}</span>
          <span class="next__title">${esc(next.title.en)}</span>
        </span>
        <span class="next__meta">${esc(next.medium?.en ?? "")} · ${esc(next.year)}</span>
        <span class="next__plate" aria-hidden="true">${mediaSlot(next.thumb, {
          className: "next__slot",
          depth: 2,
        })}</span>
      </a>
    </div>
  </div>`;
}
