import { esc, href } from "../url.js";
import { folio, mediaSlot } from "../components.js";

/**
 * Works — §01.
 * One catalogue, two layouts: INDEX (table) and PLATES (asymmetric stack).
 * Filtering is client-side on data-filters; the empty state is real, not an error.
 */

export const FILTERS = [
  { id: "all", label: "All" },
  { id: "3d", label: "3D & Unity" },
  { id: "vtuber", label: "AI VTuber" },
  { id: "aiart", label: "AI Art" },
  { id: "experimental", label: "Experimental" },
];

const countFor = (projects, id) =>
  id === "all"
    ? projects.length
    : projects.filter((project) => (project.filters ?? []).includes(id)).length;

export function worksPage({ site, projects }) {
  const chips = FILTERS.map((filter) => {
    const n = countFor(projects, filter.id);
    const pressed = filter.id === "all" ? "true" : "false";
    return `<button class="filter" type="button" data-filter="${filter.id}" aria-pressed="${pressed}">${esc(
      filter.label,
    )}<span class="filter__n" aria-hidden="true">${String(n).padStart(2, "0")}</span></button>`;
  }).join("\n          ");

  const rows = projects.map((project) => indexRow(project)).join("\n          ");
  const plates = projects.map((project, index) => plateItem(project, index)).join("\n          ");

  const body = `<div class="works" data-works data-view="index">
  <div class="container">
    <h1 class="visually-hidden">Works</h1>
    ${folio({ no: "§01", title: "Works / Catalogue", meta: "Four positions · 2026" })}
    <p class="works__lede">${esc(site.copy.worksLede.en)}</p>

    <div class="works__bar">
      <div class="works__chips" role="group" aria-label="Filter by discipline">
          ${chips}
      </div>
      <div class="viewtoggle" role="group" aria-label="Layout">
        <button class="viewtoggle__btn" type="button" data-view-set="index" aria-pressed="true">Index</button>
        <button class="viewtoggle__btn" type="button" data-view-set="plates" aria-pressed="false">Plates</button>
      </div>
    </div>
  </div>

  <div class="container">
    <div class="works__pane" data-pane="index">
      <table class="index index--works">
        <caption class="visually-hidden">Works catalogue, index view</caption>
        <thead>
          <tr>
            <th class="index__no" scope="col">No</th>
            <th class="index__title" scope="col">Title</th>
            <th class="works__role" scope="col">Role</th>
            <th class="works__medium" scope="col">Medium</th>
            <th class="works__year" scope="col">Year</th>
            <th class="works__stack" scope="col">Stack</th>
            <th class="works__state" scope="col"><span class="visually-hidden">State</span></th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          <tr class="index__row works__row--reserved" data-filters="" aria-disabled="true">
            <td class="index__no">04</td>
            <td class="index__title"><span class="index__link">Reserved</span></td>
            <td class="works__role">—</td>
            <td class="works__medium">—</td>
            <td class="works__year">—</td>
            <td class="works__stack">—</td>
            <td class="works__state"><span class="stamp">Reserved</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="works__pane" data-pane="plates">
      <ul class="plates">
          ${plates}
          <li class="plates__item plates__item--4" data-filters="">
            <div class="plate plate--reserved" aria-disabled="true">
              <span class="stamp">Reserved</span>
              <span class="plate__reserved-note">Fourth position, held open.</span>
            </div>
          </li>
      </ul>
    </div>

    <div class="works__empty">
      <p class="works__empty-line">Nothing here yet — this filter is held open.</p>
      <p class="works__empty-sub">The fourth position stays empty until there is real work to put in it.</p>
      <button class="btn btn--quiet" type="button" data-filter="all">Show all work</button>
    </div>
  </div>
</div>`;

  return {
    url: "/works/",
    title: site.meta.works.title,
    description: site.meta.works.description,
    active: "works",
    body,
  };
}

function indexRow(project) {
  const url = href(1, `/works/${project.slug}/`);
  const filters = (project.filters ?? []).join(" ");

  return `<tr class="index__row works__row" data-filters="${esc(filters)}" data-href="${url}">
            <td class="index__no">${esc(project.folio)}</td>
            <td class="index__title"><a class="index__link" href="${url}">${esc(project.title.en)}</a></td>
            <td class="works__role">${esc(project.role.en)}</td>
            <td class="works__medium">${esc(project.medium.en)}</td>
            <td class="works__year">${esc(project.year)}</td>
            <td class="works__stack">${esc((project.stack ?? []).join(" · "))}</td>
            <td class="works__state">${mediaSlot(project.thumb, {
              className: "thumb-slot thumb-slot--state",
              depth: 1,
            })}</td>
          </tr>`;
}

function plateItem(project, index) {
  const n = index + 1;
  const url = href(1, `/works/${project.slug}/`);
  const filters = (project.filters ?? []).join(" ");

  return `<li class="plates__item plates__item--${n}" data-filters="${esc(filters)}">
            <a class="plate" href="${url}" aria-label="${esc(project.folio)} — ${esc(project.title.en)}">
              <span class="plate__media" aria-hidden="true">${mediaSlot(project.featured, {
                className: "plate__slot",
                depth: 1,
              })}</span>
              <span class="plate__cap">
                <span class="plate__row">
                  <span class="plate__no">${esc(project.folio)}</span>
                  <span class="plate__title">${esc(project.title.en)}</span>
                </span>
                <span class="plate__meta">${esc(project.medium.en)} · ${esc(project.year)}</span>
                <span class="plate__sum">${esc(project.summary.en)}</span>
              </span>
            </a>
          </li>`;
}
