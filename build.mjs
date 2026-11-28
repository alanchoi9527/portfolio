#!/usr/bin/env node
/**
 * Zero-dependency static build.
 *
 *   node build.mjs           validate, then write dist/
 *   node build.mjs --check   validate only, write nothing
 *
 * Reads data/site.json + data/projects.json, renders src/templates/pages/*,
 * concatenates src/styles/*.css, copies src/js + src/fonts + src/assets.
 * Internal links are relative, so dist/ works at a domain root or in a
 * GitHub Pages project subpath.
 */

import { readFile, writeFile, mkdir, rm, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { renderPage } from "./src/templates/layout.js";
import { homePage } from "./src/templates/pages/home.js";
import { worksPage } from "./src/templates/pages/works.js";
import { projectPage } from "./src/templates/pages/detail.js";
import { aboutPage } from "./src/templates/pages/about.js";
import { labPage } from "./src/templates/pages/lab.js";
import { contactPage } from "./src/templates/pages/contact.js";
import { notFoundPage } from "./src/templates/pages/notfound.js";
import { styleguidePage } from "./src/templates/pages/styleguide.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const CHECK_ONLY = process.argv.includes("--check");

const KINDS = new Set(["image", "imageSet", "video", "webgl", "iframe", "file", "text"]);
const STATUSES = new Set(["empty", "filled"]);
const FILTER_IDS = new Set(["3d", "vtuber", "aiart", "experimental"]);
const RATIO_RE = /^\d{1,2}:\d{1,2}$/;
const ID_RE = /^[A-Z][A-Z0-9_]{2,}$/;

const REQUIRED_SECTIONS = [
  "concept",
  "research",
  "process",
  "build",
  "challenges",
  "outcome",
  "reflection",
];

const REQUIRED_SLOTS = [
  "PROJECT_SLOT_01_UNITY_ROOM",
  "PROJECT_SLOT_02_VTUBER",
  "PROJECT_SLOT_03_AI_ART",
  "PROJECT_SLOT_04_RESERVED",
  "FEATURED_SLOT_01_UNITY_ROOM",
  "FEATURED_SLOT_02_VTUBER",
  "FEATURED_SLOT_03_AI_ART",
  "PROCESS_SLOT_UNITY",
  "PROCESS_SLOT_VTUBER",
  "PROCESS_SLOT_AIART",
  "MEDIA_GALLERY_SLOT_UNITY",
  "MEDIA_GALLERY_SLOT_AIART",
  "MEDIA_GALLERY_SLOT_VTUBER",
  "TECH_SCHEMATIC_SLOT_UNITY",
  "PIPELINE_SLOT_VTUBER",
  "PIPELINE_SLOT_AIART",
  "VIDEO_SLOT_VTUBER_DEMO",
  "REFLECTION_SLOT_UNITY",
  "REFLECTION_SLOT_VTUBER",
  "REFLECTION_SLOT_AIART",
  "ABOUT_PORTRAIT_SLOT",
  "LAB_SLOT_01_SKETCH",
  "LAB_SLOT_02_EXPERIMENT",
];

const CSS_FILES = ["tokens.css", "base.css", "chrome.css", "components.css", "pages.css", "pages-inner.css"];

const log = (...args) => console.log(...args);
const kb = (bytes) => `${(bytes / 1024).toFixed(1)}kB`;
const bytes = (text) => Buffer.byteLength(text, "utf8");
const gzip = (text) => gzipSync(Buffer.from(text, "utf8"), { level: 9 }).length;

/**
 * 404.html is served for any missing path, so every URL in it has to be
 * root-absolute; relative links would resolve against the missing path.
 */
function absolutize(html, basePath) {
  return html.replace(
    /\b(href|src)="(?!https?:|mailto:|tel:|data:|#)([^"]*)"/g,
    (_, attr, url) => `${attr}="${basePath}${url.replace(/^\.\//, "")}"`,
  );
}

async function readJson(file) {  const raw = await readFile(file, "utf8");
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`${path.relative(ROOT, file)} is not valid JSON — ${error.message}`);
  }
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

/** Every file under dir, recursively, as absolute paths. */
async function walkFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const out = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walkFiles(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function validate(site, projects) {
  const errors = [];
  const warnings = [];
  const slotOwners = new Map();
  const slotIds = [];
  let placeholderStrings = 0;

  const countPlaceholders = (node) => {
    if (typeof node === "string") {
      if (node.includes("[EN_PLACEHOLDER]") || node.includes("[STACK_PLACEHOLDER]") || node.includes("[TOOLS_PLACEHOLDER]")) {
        placeholderStrings += 1;
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(countPlaceholders);
      return;
    }
    if (node && typeof node === "object") Object.values(node).forEach(countPlaceholders);
  };

  const checkSlot = (media, where) => {
    if (!media || typeof media !== "object" || !media.slot) {
      errors.push(`${where}: media record is missing "slot"`);
      return;
    }

    const slot = media.slot;
    const id = slot.slotId;

    if (typeof id !== "string" || !ID_RE.test(id)) {
      errors.push(`${where}: slotId "${id}" must be UPPER_SNAKE_CASE`);
      return;
    }

    if (slotOwners.has(id)) {
      errors.push(`${where}: duplicate slotId ${id} (also at ${slotOwners.get(id)})`);
    } else {
      slotOwners.set(id, where);
      slotIds.push(id);
    }

    if (!KINDS.has(slot.kind)) {
      errors.push(`${where}: unknown kind "${slot.kind}"`);
    }

    if (!STATUSES.has(media.status)) {
      errors.push(`${where}: status must be "empty" or "filled" (got "${media.status}")`);
    }

    const needsFrame = ["image", "imageSet", "video", "webgl", "iframe"].includes(slot.kind);

    if (needsFrame) {
      if (!RATIO_RE.test(String(slot.ratio ?? ""))) {
        errors.push(`${where}: ratio must look like "16:9" (got "${slot.ratio}")`);
      }
      const size = slot.minSize;
      if (!Array.isArray(size) || size.length !== 2 || !size.every((n) => Number.isInteger(n) && n > 0)) {
        errors.push(`${where}: minSize must be [width, height] in pixels`);
      }
    } else if (slot.ratio && !RATIO_RE.test(String(slot.ratio))) {
      errors.push(`${where}: ratio must look like "16:9" (got "${slot.ratio}")`);
    }

    if (slot.count) {
      const { min, max } = slot.count;
      if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min) {
        errors.push(`${where}: count must be { min, max } with 1 ≤ min ≤ max`);
      }
      if (slot.kind !== "imageSet" && slot.kind !== "video") {
        warnings.push(`${where}: count on kind "${slot.kind}" will be ignored`);
      }
    }

    if (slot.occupy) {
      const { cols, rows } = slot.occupy;
      if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 1 || cols > 12 || rows < 1) {
        errors.push(`${where}: occupy must be { cols, rows } inside the 12-column grid`);
      }
    }

    if (media.status === "filled") {
      const mediaExists = (src) =>
        typeof src === "string" && src.length > 0 && !/^[a-z][a-z0-9+.-]*:/i.test(src)
          ? existsSync(path.join(ROOT, "src", src))
          : true;

      if (slot.kind === "imageSet") {
        const min = slot.count?.min ?? 1;
        if (!Array.isArray(media.items) || media.items.length < min) {
          errors.push(`${where}: filled gallery needs at least ${min} items`);
        }
        (media.items ?? []).forEach((item, index) => {
          if (!item.src) errors.push(`${where}.items[${index}]: needs src`);
          else if (!mediaExists(item.src)) errors.push(`${where}.items[${index}]: file not found — src/${item.src}`);
          if (!item.alt) errors.push(`${where}.items[${index}]: needs alt text`);
        });
      } else if (slot.kind === "text") {
        if (!media.body?.en) errors.push(`${where}: filled text slot needs body.en`);
      } else {
        if (!media.src) errors.push(`${where}: filled ${slot.kind} slot needs src`);
        else if (!mediaExists(media.src)) errors.push(`${where}: file not found — src/${media.src}`);
        if (slot.kind === "image" && !media.alt) errors.push(`${where}: filled image needs alt text`);
        if (slot.kind === "video") {
          if (!media.poster) errors.push(`${where}: filled video needs a poster`);
          else if (!mediaExists(media.poster)) errors.push(`${where}: poster not found — src/${media.poster}`);
        }
      }
    }
  };

  /* Site ---------------------------------------------------------------- */

  const identity = site.identity ?? {};
  if (!identity.name?.en) errors.push("site.json: identity.name.en is required");
  if (!identity.shortName) errors.push("site.json: identity.shortName is required");
  if (!String(identity.email ?? "").includes("@")) {
    errors.push("site.json: identity.email must be a real address");
  }
  if (!site.copy?.homeIdentity?.en) errors.push("site.json: copy.homeIdentity.en is required");
  if (!site.copy?.worksLede?.en) errors.push("site.json: copy.worksLede.en is required");
  if (!site.about?.statement?.en) errors.push("site.json: about.statement.en is required");
  if ((site.about?.background ?? []).length < 1) errors.push("site.json: about.background needs at least one paragraph");
  const education = site.about?.education;
  if (!education?.institution || !education?.programme || !education?.dates) {
    errors.push("site.json: about.education.institution, .programme and .dates are required");
  }
  if (!Array.isArray(site.about?.skills) || site.about.skills.length === 0) {
    errors.push("site.json: about.skills is empty");
  }
  if (
    !Array.isArray(site.about?.tools) ||
    site.about.tools.length === 0 ||
    site.about.tools.some((group) => !group.group || !(group.items ?? []).length)
  ) {
    errors.push("site.json: about.tools needs at least one group with items");
  }
  if (!Array.isArray(site.about?.interests) || site.about.interests.length === 0) {
    errors.push("site.json: about.interests is empty");
  }
  if ((site.about?.method ?? []).length < 3) errors.push("site.json: about.method needs at least three steps");
  if (!site.contact?.lede?.en) errors.push("site.json: contact.lede.en is required");
  if (!site.lab?.lede?.en) errors.push("site.json: lab.lede.en is required");
  if (!site.meta?.about || !site.meta?.lab || !site.meta?.contact || !site.meta?.notfound) {
    errors.push("site.json: meta.about, meta.lab, meta.contact and meta.notfound are required");
  }
  if (site.urlPlaceholder) {
    warnings.push("site.json: url is still https://example.com — canonical URLs and sitemap.xml point there");
  }

  for (const key of ["cv", "portrait", "reserved"]) {
    checkSlot(site[key], `site.json:${key}`);
  }

  checkSlot(site.lab?.sketches?.[0], "site.json:lab.sketches[0]");
  checkSlot(site.lab?.experiments?.[0], "site.json:lab.experiments[0]");

  if ((site.lab?.failures ?? []).length === 0) {
    warnings.push("site.json: lab.failures is empty — the lab page will have nothing to show");
  }

  if (site.reserved?.status !== "empty") {
    warnings.push("site.json: the reserved fourth slot should stay empty");
  }

  /* Projects ------------------------------------------------------------ */

  if (!Array.isArray(projects) || projects.length === 0) {
    errors.push("projects.json: at least one project is required");
    return { errors, warnings, slotIds, placeholderStrings };
  }

  const ids = new Set();
  const slugs = new Set();
  const folios = new Set();

  for (const project of projects) {
    const where = `projects.json:${project.id ?? "(no id)"}`;

    if (!project.id) errors.push(`${where}: id is required`);
    if (!project.slug) errors.push(`${where}: slug is required`);
    if (!project.title?.en) errors.push(`${where}: title.en is required`);
    if (!project.folio) errors.push(`${where}: folio is required`);
    if (!/^\d{2}$/.test(String(project.folio ?? ""))) {
      errors.push(`${where}: folio must be two digits`);
    }

    if (ids.has(project.id)) errors.push(`${where}: duplicate project id`);
    ids.add(project.id);

    if (slugs.has(project.slug)) errors.push(`${where}: duplicate slug`);
    slugs.add(project.slug);

    if (folios.has(project.folio)) errors.push(`${where}: duplicate folio number`);
    folios.add(project.folio);

    if (!project.summary?.en) errors.push(`${where}: summary.en is required`);

    if (project.filters === undefined) {
      warnings.push(`${where}: no filters — the project will only show under All`);
    } else if (!Array.isArray(project.filters) || project.filters.length === 0) {
      errors.push(`${where}: filters must be a non-empty array`);
    } else {
      for (const filter of project.filters) {
        if (!FILTER_IDS.has(filter)) {
          errors.push(`${where}: unknown filter "${filter}" (expected ${[...FILTER_IDS].join(", ")})`);
        }
      }
    }

    checkSlot(project.thumb, `${where}.thumb`);
    checkSlot(project.featured, `${where}.featured`);

    const sections = project.sections ?? [];
    const keys = sections.map((section) => section.key);

    if (new Set(keys).size !== keys.length) errors.push(`${where}: duplicate section keys`);

    for (const required of REQUIRED_SECTIONS) {
      if (!keys.includes(required)) errors.push(`${where}: missing section "${required}"`);
    }

    for (const section of sections) {
      const at = `${where}.sections.${section.key}`;
      if (!section.label?.en) errors.push(`${at}: label.en is required`);

      if (section.key === "challenges") {
        if (!Array.isArray(section.challenges) || section.challenges.length === 0) {
          errors.push(`${at}: challenges must be a non-empty list`);
        }
        continue;
      }

      (section.media ?? []).forEach((media, index) => {
        checkSlot(media, `${at}.media[${index}]`);
      });

      if (
        section.key !== "reflection" &&
        !section.body?.en &&
        (section.media ?? []).length === 0
      ) {
        warnings.push(`${at}: neither body copy nor media — the section will be empty`);
      }
    }

    (project.files ?? []).forEach((media, index) => {
      checkSlot(media, `${where}.files[${index}]`);
    });

    if (project.next && !projects.some((other) => other.slug === project.next)) {
      errors.push(`${where}: next points at unknown slug "${project.next}"`);
    }
  }

  if (ids.has("reserved")) errors.push("projects.json: the reserved slot is not a project");

  for (const required of REQUIRED_SLOTS) {
    if (!slotOwners.has(required)) errors.push(`missing required placeholder: ${required}`);
  }

  countPlaceholders(site);
  countPlaceholders(projects);

  return { errors, warnings, slotIds, placeholderStrings };
}

/* -------------------------------------------------------------------------- */
/* Build                                                                      */
/* -------------------------------------------------------------------------- */

async function build() {
  const site = await readJson(path.join(ROOT, "data/site.json"));
  const { projects } = await readJson(path.join(ROOT, "data/projects.json"));

  const { errors, warnings, slotIds, placeholderStrings } = validate(site, projects);

  for (const warning of warnings) log(`  ! ${warning}`);

  if (errors.length) {
    log(`\n${errors.length} validation error(s):`);
    for (const error of errors) log(`  ✗ ${error}`);
    process.exitCode = 1;
    return;
  }

  log(`validate ▸ ok · ${projects.length} projects · ${slotIds.length} placeholder slots · ${placeholderStrings} placeholder strings`);

  if (CHECK_ONLY) {
    log("check only — dist/ not touched");
    return;
  }

  const dist = path.resolve(DIST);
  if (path.basename(dist) !== "dist" || !dist.startsWith(path.resolve(ROOT) + path.sep)) {
    throw new Error(`refusing to clean unexpected path: ${dist}`);
  }
  await rm(dist, { recursive: true, force: true });
  await mkdir(path.join(dist, "assets/css"), { recursive: true });
  await mkdir(path.join(dist, "assets/js"), { recursive: true });
  await mkdir(path.join(dist, "assets/fonts"), { recursive: true });

  /* Styles ------------------------------------------------------------- */

  const css = (
    await Promise.all(CSS_FILES.map((file) => readFile(path.join(ROOT, "src/styles", file), "utf8")))
  ).join("\n");
  const banner = "/* site.css — generated from src/styles by build.mjs. Do not edit. */\n";
  const siteCss = banner + css;
  await writeFile(path.join(dist, "assets/css/site.css"), siteCss, "utf8");

  const styleguideCss = await readFile(path.join(ROOT, "src/styles/styleguide.css"), "utf8");
  await writeFile(path.join(dist, "assets/css/styleguide.css"), banner + styleguideCss, "utf8");

  /* Scripts ------------------------------------------------------------ */

  const js = await readFile(path.join(ROOT, "src/js/main.js"), "utf8");
  await writeFile(path.join(dist, "assets/js/main.js"), js, "utf8");

  /* Assets ------------------------------------------------------------- */

  const favicon = await readFile(path.join(ROOT, "src/assets/favicon.svg"), "utf8");
  await writeFile(path.join(dist, "assets/favicon.svg"), favicon, "utf8");

  const fontDir = path.join(ROOT, "src/fonts");
  const fonts = existsSync(fontDir)
    ? (await readdir(fontDir)).filter((file) => file.endsWith(".woff2")).sort()
    : [];

  for (const font of fonts) {
    const data = await readFile(path.join(fontDir, font));
    await writeFile(path.join(dist, "assets/fonts", font), data);
  }

  const mediaDir = path.join(ROOT, "src/media");
  const mediaFiles = existsSync(mediaDir) ? await walkFiles(mediaDir) : [];

  for (const file of mediaFiles) {
    const rel = path.relative(mediaDir, file).split(path.sep).join("/");
    const target = path.join(dist, "assets/media", rel);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, await readFile(file));
  }

  if (fonts.length === 0) {
    log("  ! no woff2 files in src/fonts — the site falls back to system serif faces");
  }

  /* Pages -------------------------------------------------------------- */

  const pages = [
    homePage({ site, projects }),
    worksPage({ site, projects }),
    ...projects.map((project) => projectPage({ site, project, projects })),
    aboutPage({ site }),
    labPage({ site }),
    contactPage({ site }),
    notFoundPage({ site, projects }),
    styleguidePage(),
  ];
  const rendered = [];
  const baseTrim = String(site.basePath || "").replace(/^\/+|\/+$/g, "");
  const basePath = baseTrim ? `/${baseTrim}/` : "/";

  for (const page of pages) {
    const html = renderPage(page, { site, fonts: fonts.length > 0 });
    // 404.html is served for any missing path, so its URLs cannot be relative.
    const out = page.url === "/404.html" ? absolutize(html, basePath) : html;
    const rel = page.url.replace(/^\//, "");
    const file = page.url.endsWith("/")
      ? path.join(dist, rel, "index.html")
      : path.join(dist, rel);

    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, out, "utf8");
    rendered.push({ page, bytes: bytes(out) });
  }

  /* Index files ---------------------------------------------------------- */

  const base = String(site.url || "").replace(/\/+$/, "");
  const today = new Date().toISOString().slice(0, 10);
  const indexable = pages.filter((page) => !page.noindex);
  const urls = indexable
    .map((page) => `  <url>
    <loc>${base}${page.url}</loc>
    <lastmod>${today}</lastmod>
  </url>`)
    .join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  await writeFile(path.join(dist, "sitemap.xml"), sitemap, "utf8");
  await writeFile(
    path.join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
    "utf8",
  );

  await writeFile(path.join(dist, ".nojekyll"), "", "utf8");

  /* Report ------------------------------------------------------------- */

  log(`\nbuild ▸ ${rendered.length} pages · ${fonts.length} fonts`);
  for (const { page, bytes: size } of rendered) {
    log(`  ${page.url.padEnd(22)} ${kb(size).padStart(8)}`);
  }
  log(`  css/site.css          ${kb(bytes(siteCss)).padStart(8)}  ${kb(gzip(siteCss)).padStart(7)} gzip`);
  log(`  css/styleguide.css    ${kb(bytes(banner + styleguideCss)).padStart(8)}  ${kb(gzip(banner + styleguideCss)).padStart(7)} gzip`);
  log(`  js/main.js            ${kb(bytes(js)).padStart(8)}  ${kb(gzip(js)).padStart(7)} gzip`);

  if (gzip(siteCss) > 18 * 1024) {
    warnings.push(`site.css gzip is ${kb(gzip(siteCss))} — over the 18kB budget`);
  }

  if (gzip(js) > 14 * 1024) {
    warnings.push(`main.js gzip is ${kb(gzip(js))} — over the 14kB budget`);
  }

  const countSlots = (node, acc = { filled: 0, empty: 0 }) => {
    if (!node || typeof node !== "object") return acc;
    if (node.slot && typeof node.status === "string") {
      if (node.status === "filled") acc.filled += 1;
      else acc.empty += 1;
      return acc;
    }
    for (const value of Object.values(node)) countSlots(value, acc);
    return acc;
  };
  const slotCount = countSlots({ site, projects });

  log(
    `\ninventory ▸ ${slotIds.length} slots · ${slotCount.filled} filled · ${slotCount.empty} empty.` +
      ` Empty slots are intentional: they are labelled placeholders.`,
  );

  if (warnings.length) {
    log(`\n${warnings.length} warning(s):`);
    for (const warning of warnings) log(`  ! ${warning}`);
  }
}

build().catch((error) => {
  console.error(`\nbuild failed — ${error.message}`);
  process.exitCode = 1;
});
