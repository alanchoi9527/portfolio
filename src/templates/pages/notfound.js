import { esc, href } from "../url.js";
import { folio } from "../components.js";

function row(project, index) {
  return `<li class="notfound__row">
    <span class="notfound__no">${String(index + 1).padStart(2, "0")}</span>
    <a class="notfound__link" href="${href(0, `/works/${project.slug}/`)}">${esc(project.title.en)}</a>
    <span class="notfound__meta">${esc(project.medium.en)} · ${esc(project.year)}</span>
  </li>`;
}

export function notFoundPage({ site, projects }) {
  const rows = projects.map(row).join("\n      ");

  const body = `<div class="notfound">
  <div class="container">
    ${folio({ no: "§404", title: "Not in the catalogue", meta: "Error" })}
    <h1 class="notfound__title">This plate is not in the catalogue.</h1>
    <p class="notfound__text">The address you asked for is not on this site. It may have moved, or it may not exist yet. What does exist:</p>

    <ol class="notfound__list">
      ${rows}
      <li class="notfound__row notfound__row--reserved">
        <span class="notfound__no">04</span>
        <span class="notfound__link notfound__link--reserved">Reserved</span>
        <span class="notfound__meta">Held open</span>
      </li>
    </ol>

    <p class="notfound__actions">
      <a class="btn btn--quiet" href="${href(0, "/")}">Back to the index</a>
      <a class="btn btn--quiet" href="${href(0, "/works/")}">See the catalogue</a>
    </p>
  </div>
</div>`;

  return {
    url: "/404.html",
    title: site.meta.notfound.title,
    description: site.meta.notfound.description,
    active: "",
    noindex: true,
    body,
  };
}
