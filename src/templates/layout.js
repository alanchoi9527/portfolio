import { esc, asset, depthOf } from "./url.js";
import { marks, topbar, menu, footer } from "./chrome.js";

const FONT_PRELOADS = [
  "fonts/fraunces-latin-var.woff2",
  "fonts/newsreader-latin-var.woff2",
  "fonts/plexmono-latin-400.woff2",
];

/**
 * page: { url, title, description, active, body, styles?, noindex?, bodyClass?, ogImage? }
 * ctx:  { site, fonts? }
 */
export function renderPage(page, ctx) {
  const { site, fonts = true } = ctx;
  const depth = depthOf(page.url);

  const styles = [
    asset(depth, "css/site.css"),
    ...(page.styles || []).map((file) => asset(depth, file)),
  ]
    .map((url) => `<link rel="stylesheet" href="${url}">`)
    .join("\n");

  const preloads = fonts
    ? FONT_PRELOADS.map(
        (file) =>
          `<link rel="preload" href="${asset(depth, file)}" as="font" type="font/woff2" crossorigin>`,
      ).join("\n")
    : "";

  const base = String(site.url || "").replace(/\/+$/, "");
  const abs = (url) => (base && !site.urlPlaceholder ? `${base}${url}` : "");

  const og = [
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(site.identity.name.en)}">`,
    `<meta property="og:locale" content="en_GB">`,
    `<meta property="og:title" content="${esc(page.title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    abs(page.url) ? `<meta property="og:url" content="${esc(abs(page.url))}">` : "",
    page.ogImage
      ? `<meta property="og:image" content="${esc(page.ogImage)}">`
      : "",
    `<meta name="twitter:card" content="${page.ogImage ? "summary_large_image" : "summary"}">`,
    abs(page.url) ? `<link rel="canonical" href="${esc(abs(page.url))}">` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index,follow">'}
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#f2efe9">
<link rel="icon" href="${asset(depth, "favicon.svg")}" type="image/svg+xml">
${preloads}
${styles}
<script src="${asset(depth, "js/main.js")}" defer></script>
${og}
<noscript><style>
  /* No JavaScript: keep navigation reachable and hide controls that need it. */
  .topbar__menu { display: none !important; }
  .topbar__nav { display: flex !important; gap: var(--s-3); flex-wrap: wrap; font-size: 10px; }
  .filter, .viewtoggle, [data-copy-email], .topbar__menu-ico { display: none !important; }
  .labfield { background: var(--hatch); }
</style></noscript>
</head>
<body${page.bodyClass ? ` class="${page.bodyClass}"` : ""}>
<a class="skip" href="#main">Skip to content</a>
${marks()}
${topbar({ depth, active: page.active, site })}
<main id="main" tabindex="-1">
${page.body}
</main>
${footer({ depth, site })}
${menu({ depth, active: page.active, site })}
</body>
</html>
`;
}
