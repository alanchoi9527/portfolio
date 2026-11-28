import { esc } from "../url.js";
import { folio } from "../components.js";

const SOCIAL = [
  { key: "github", label: "GitHub" },
  { key: "instagram", label: "Instagram" },
  { key: "behance", label: "Behance" },
];

export function contactPage({ site }) {
  const email = site.identity.email;
  const social = SOCIAL.map((item) => {
    const found = (site.social ?? []).find((entry) => entry.key === item.key);
    const value = found
      ? `<a class="contact__link" href="${esc(found.url)}" rel="me noopener" target="_blank">${esc(found.label ?? found.url)}</a>`
      : `<span class="contact__none">—</span>`;
    return `<div class="contact__row">
      <span class="contact__key">${esc(item.label)}</span>
      ${value}
    </div>`;
  }).join("\n    ");

  const body = `<div class="contact">
  <div class="container">
    ${folio({ no: "§04", title: "Contact", meta: "Email · No form" })}
    <h1 class="contact__lede">${esc(site.contact.lede.en)}</h1>

    <div class="contact__mailblock">
      <p class="label">Email</p>
      <a class="contact__mail" href="mailto:${esc(email)}">${esc(email.split("@")[0])}@<wbr>${esc(email.split("@")[1] || "")}</a>
      <button class="btn btn--quiet contact__copy" type="button" data-copy-email data-copy-value="${esc(email)}">Copy</button>
      <p class="visually-hidden" role="status" aria-live="polite" data-copy-status></p>
    </div>

    ${
      site.contact.availability?.en
        ? `<p class="contact__availability">${esc(site.contact.availability.en)}</p>`
        : ""
    }

    <div class="contact__rows">
    ${social}
    </div>

    <p class="contact__note">No form and no tracking. A mail client opens from the address above; the copy button copies it for webmail.</p>
  </div>
</div>`;

  return {
    url: "/contact/",
    title: site.meta.contact.title,
    description: site.meta.contact.description,
    active: "contact",
    body,
  };
}
