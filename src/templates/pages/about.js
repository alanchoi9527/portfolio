import { esc, href } from "../url.js";
import { folio, mediaSlot } from "../components.js";

const COPY = {
  background: "Background",
  education: "Education",
  skills: "Skills",
  tools: "Tools",
  interests: "Interests",
  method: "Method",
  cv: "CV",
  colophon: "Colophon",
};

/** Definition list of plain label/value strings. */
function rowsList(rows, label) {
  return `<dl class="speclist" aria-label="${esc(label)}">
${rows
  .map(
    (row) => `  <div class="speclist__row">
    <dt class="speclist__label">${esc(row.label)}</dt>
    <dd class="speclist__value">${esc(row.value)}</dd>
  </div>`,
  )
  .join("\n")}
</dl>`;
}

/** Mono list; `tight` renders it as inline chips. */
function tagList(items, { tight = false, label } = {}) {
  const cls = tight ? "taglist taglist--tight" : "taglist";
  return `<ul class="${cls}" aria-label="${esc(label || "List")}">
${items.map((item) => `  <li>${esc(item)}</li>`).join("\n")}
</ul>`;
}

function section(index, id, title, inner) {
  return `<section class="sec" id="${id}" aria-labelledby="h-${id}">
          <div class="sec__head">
            <span class="sec__no">${String(index).padStart(2, "0")}</span>
            <h2 class="sec__title" id="h-${id}">${esc(title)}</h2>
          </div>
          <div class="sec__body">
            ${inner}
          </div>
        </section>`;
}

function cvBlock(cv) {
  const slot = cv.slot;
  const empty = cv.status !== "filled";
  const action = empty
    ? `<button class="btn btn--quiet" type="button" disabled>Download CV</button>`
    : `<a class="btn btn--quiet" href="${href(1, slot.src || "#")}" download="${esc(slot.filename || "")}">Download CV</a>`;

  return `<div class="cv" data-slot="${esc(slot.slotId)}">
  <div class="cv__row">
    <div>
      <p class="cv__title">Curriculum vitae</p>
      <p class="cv__spec">${esc(slot.slotId)} · ${esc(slot.hint || "PDF")}</p>
    </div>
    ${action}
  </div>
  <p class="cv__note">${empty ? "No file yet — the slot is reserved at this size." : "One page, A4, under 2 MB."}</p>
</div>`;
}

export function aboutPage({ site }) {
  const about = site.about;
  const portrait = site.portrait;
  const education = about.education;

  const background = about.background
    .map((paragraph) => `<p>${esc(paragraph.en)}</p>`)
    .join("\n              ");

  const educationRows = [
    { label: "Institution", value: education.institution },
    { label: "Programme", value: education.programme },
    { label: "Dates", value: education.dates },
    {
      label: "Results",
      value: education.results.map((r) => `${r.label} (${r.grade})`).join(" · "),
    },
    { label: "Coursework", value: education.coursework.join(" · ") },
  ];

  const toolRows = about.tools.map((group) => ({
    label: group.group,
    value: group.items.join(" · "),
  }));

  const method = about.method
    .map(
      (step, index) => `<li class="method__item">
          <span class="method__no">${String(index + 1).padStart(2, "0")}</span>
          <div>
            <h3 class="method__title">${esc(step.title.en)}</h3>
            <p class="method__body">${esc(step.body.en)}</p>
          </div>
        </li>`,
    )
    .join("\n        ");

  const body = `<div class="about">
  <div class="container">
    ${folio({ no: "§03", title: "About", meta: "Statement · Education" })}
    <h1 class="about__statement">${esc(about.statement.en)}</h1>

    <div class="about__grid">
      <div class="about__main">
        ${section(
          1,
          "background",
          COPY.background,
          `<div class="prose">
              ${background}
            </div>`,
        )}

        ${section(2, "education", COPY.education, rowsList(educationRows, COPY.education))}

        ${section(3, "skills", COPY.skills, tagList(about.skills, { label: COPY.skills }))}

        ${section(4, "tools", COPY.tools, rowsList(toolRows, COPY.tools))}

        ${section(
          5,
          "interests",
          COPY.interests,
          tagList(about.interests, { tight: true, label: COPY.interests }),
        )}

        ${section(
          6,
          "method",
          COPY.method,
          `<ol class="method">
        ${method}
            </ol>`,
        )}

        ${section(
          7,
          "colophon",
          COPY.colophon,
          `<div class="prose prose--small">
              <p>Set in Fraunces for display, Newsreader for text and IBM Plex Mono for metadata — all self-hosted, all open licensed. The site is hand-built static HTML with one small script; no framework, no analytics, no cookies.</p>
              <p>Every image on the site is a labelled slot until the work exists. Text contrast is at least 4.5:1, the site works without JavaScript except the works filters, and it prints without the navigation.</p>
            </div>`,
        )}
      </div>

      <aside class="about__aside" aria-label="Portrait">
        ${mediaSlot(portrait, { className: "portrait__slot", depth: 1 })}
        <p class="about__caption">Portrait · 3:4 · one frame, natural light.</p>
      </aside>
    </div>
  </div>
</div>`;

  return {
    url: "/about/",
    title: site.meta.about.title,
    description: site.meta.about.description,
    active: "about",
    body,
  };
}
