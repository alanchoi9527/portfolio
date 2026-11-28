import { esc, href } from "./url.js";

export const NAV = [
  { key: "works", label: "Works", url: "/works/" },
  { key: "lab", label: "Lab", url: "/lab/" },
  { key: "about", label: "About", url: "/about/" },
  { key: "contact", label: "Contact", url: "/contact/" },
];

/** Four registration marks, fixed to the viewport corners. */
export function marks() {
  return `<div class="marks" aria-hidden="true">
  <span class="marks__c marks__c--tl"></span>
  <span class="marks__c marks__c--tr"></span>
  <span class="marks__c marks__c--bl"></span>
  <span class="marks__c marks__c--br"></span>
</div>`;
}

export function topbar({ depth, active, site }) {
  const links = NAV.map((item) => {
    const current = item.key === active ? ' aria-current="page"' : "";
    return `<a class="topbar__link" href="${href(depth, item.url)}"${current}>${esc(item.label)}</a>`;
  }).join("\n        ");

  return `<header class="topbar" data-topbar>
  <div class="container">
    <div class="topbar__inner">
      <a class="topbar__brand" href="${href(depth, "/")}">${esc(site.identity.shortName)}</a>
      <nav class="topbar__nav" aria-label="Primary">
        ${links}
      </nav>
      <button class="topbar__menu" type="button" data-menu-open aria-expanded="false" aria-controls="site-menu">
        Menu<span class="topbar__menu-ico" aria-hidden="true"></span>
      </button>
    </div>
  </div>
</header>`;
}

export function menu({ depth, active, site }) {
  const items = [{ key: "home", label: "Home", url: "/" }, ...NAV]
    .map((item) => {
      const current = item.key === active ? ' aria-current="page"' : "";
      return `<a class="menu__link" href="${href(depth, item.url)}"${current}>${esc(item.label)}</a>`;
    })
    .join("\n      ");

  return `<dialog class="menu" id="site-menu" aria-label="Site menu">
  <div class="menu__bar">
    <span class="label">${esc(site.identity.shortName)}</span>
    <button class="menu__close" type="button" data-menu-close>Close</button>
  </div>
  <nav class="menu__list" aria-label="Site">
    ${items}
  </nav>
  <div class="menu__foot">
    <a class="menu__mail" href="mailto:${esc(site.identity.email)}">${esc(site.identity.email)}</a>
  </div>
</dialog>`;
}

export function footer({ depth, site }) {
  const links = NAV.map(
    (item) => `<a class="footer__link" href="${href(depth, item.url)}">${esc(item.label)}</a>`,
  ).join("\n          ");

  const social = site.social?.length
    ? `<ul class="footer__list">
          ${site.social
            .map(
              (s) =>
                `<li><a class="footer__link" href="${esc(s.url)}" rel="me noopener" target="_blank">${esc(s.label)}</a></li>`,
            )
            .join("\n          ")}
        </ul>`
    : "";

  return `<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div>
        <h2 class="footer__h label">Contact</h2>
        <a class="footer__mail" href="mailto:${esc(site.identity.email)}">${esc(site.identity.email)}</a>
        ${social}
      </div>
      <div>
        <h2 class="footer__h label">Sections</h2>
        <nav class="footer__list" aria-label="Footer">
          ${links}
        </nav>
      </div>
      <div>
        <h2 class="footer__h label">Colophon</h2>
        <p class="footer__note">Set in Fraunces, Newsreader and IBM Plex Mono. Hand-built static HTML, no framework.</p>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© 2026 ${esc(site.identity.name.en)}</span>
      <span>Hong Kong · GMT+8</span>
    </div>
  </div>
</footer>`;
}
