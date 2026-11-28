import { esc, href } from "../url.js";
import { folio, mediaSlot } from "../components.js";

/**
 * Home — §00.
 * Editorial proof sheet: name, index table (works), sticky featured plate.
 * Every row is one tab stop; hovering a row swaps the plate cross-fade.
 */

export function homePage({ site, projects }) {
  const email = site.identity.email;
  const first = projects[0];

  const rows = projects.map((project, index) => indexRow(project, index)).join("\n      ");
  const panels = projects.map((project, index) => platePanel(project, index)).join("\n          ");

  const body = `<div class="home">
  <div class="container">
    ${folio({ no: "§00", title: "Home", meta: "Selected work · 2026" })}

    <div class="home__grid">
      <header class="home__lead">
        <h1 class="home__name">${esc(site.identity.name.en)}</h1>
        <p class="home__identity">${esc(site.copy.homeIdentity.en)}</p>
        <p class="home__where">Hong Kong · HKIIT (IT114214) · 2026</p>
      </header>

      <aside class="home__plate" data-home-plate data-active="1" aria-label="Featured plates">
        <div class="home-plate">
          <div class="home-plate__stack">
          ${panels}
          </div>
          <p class="home-plate__cap">
            <span class="label">Featured plate</span>
            <span class="home-plate__count" data-plate-count>01 / 03</span>
          </p>
        </div>
      </aside>

      <a class="home__feature" href="${href(0, `/works/${first.slug}/`)}" aria-label="${esc(first.folio)} — ${esc(first.title.en)}">
        <span class="home__feature-media" aria-hidden="true">
          ${mediaSlot(first.featured, { className: "home__feature-slot", depth: 0, loading: "eager" })}
        </span>
        <span class="home__feature-cap">
          <span class="home__feature-no">${esc(first.folio)}</span>
          <span class="home__feature-title">${esc(first.title.en)}</span>
          <span class="home__feature-year">${esc(first.year)}</span>
        </span>
      </a>

      <div class="home__index">
        <table class="index">
          <caption class="visually-hidden">Selected work, in catalogue order</caption>
          <thead>
            <tr>
              <th class="index__no" scope="col">No</th>
              <th class="index__title" scope="col">Work</th>
              <th class="index__medium" scope="col">Medium</th>
              <th class="index__year" scope="col">Year</th>
              <th class="index__thumb" scope="col"><span class="visually-hidden">Thumbnail</span></th>
            </tr>
          </thead>
          <tbody>
      ${rows}
            <tr class="index__row index__row--reserved" aria-disabled="true">
              <td class="index__no">04</td>
              <td class="index__title"><span class="index__link">Reserved</span></td>
              <td class="index__medium">—</td>
              <td class="index__year">—</td>
              <td class="index__thumb" aria-hidden="true"><span class="stamp">Reserved</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="container">
    <a class="home__lab" href="${href(0, "/lab/")}">
      <span class="home__lab-text">${esc(site.copy.homeLabLine.en)}</span>
      <span class="home__lab-meta">
        <span class="label">§02 Lab</span>
        <span class="home__lab-arrow" aria-hidden="true">→</span>
      </span>
    </a>
  </div>

  <div class="container">
    <section class="home__contact" aria-labelledby="home-contact">
      <h2 class="label" id="home-contact">Contact</h2>
      <div class="home__contact-row">
        <a class="home__mail" href="mailto:${esc(email)}">${esc(email)}</a>
        <button class="btn btn--quiet" type="button" data-copy-email data-copy-value="${esc(email)}">Copy</button>
      </div>
    </section>
  </div>
</div>`;

  return {
    url: "/",
    title: site.meta.home.title,
    description: site.meta.home.description,
    active: "home",
    body,
  };
}

function indexRow(project, index) {
  const stack = (project.stack || []).join(" · ");
  const first = index === 0 ? " index__row--first" : "";
  const url = href(0, `/works/${project.slug}/`);

  return `<tr class="index__row${first}" data-plate="${index + 1}" data-href="${url}">
              <td class="index__no">${esc(project.folio)}</td>
              <td class="index__title">
                <a class="index__link" href="${url}">${esc(project.title.en)}</a>
                <span class="index__stack">${esc(stack)}</span>
              </td>
              <td class="index__medium">${esc(project.medium.en)}</td>
              <td class="index__year">${esc(project.year)}</td>
              <td class="index__thumb" aria-hidden="true">${mediaSlot(project.thumb, { className: "thumb-slot", depth: 0 })}</td>
            </tr>`;
}

function platePanel(project, index) {
  return `<a class="home-plate__link" data-panel="${index + 1}" href="${href(0, `/works/${project.slug}/`)}" aria-label="${esc(project.folio)} — ${esc(project.title.en)}">
            <span class="home-plate__media" aria-hidden="true">${mediaSlot(project.featured, { className: "home-plate__panel", depth: 0 })}</span>
          </a>`;
}
