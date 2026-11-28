import { folio, emptySlot } from "../components.js";

const SWATCHES = [
  { name: "paper", value: "#f2efe9", use: "Page field" },
  { name: "paper-2", value: "#eae6de", use: "Secondary field" },
  { name: "paper-3", value: "#e3ded4", use: "Empty slot field" },
  { name: "ink", value: "#14120f", use: "Body text · 16.5:1" },
  { name: "ink-2", value: "#4a443b", use: "Secondary text · 8.9:1" },
  { name: "muted", value: "#6b655c", use: "Meta text · 5.0:1" },
  { name: "accent", value: "#b03a26", use: "Text-safe accent · 5.3:1" },
  { name: "accent-bright", value: "#c8452f", use: "Marks only · 4.2:1" },
  { name: "rule", value: "#cfc7b8", use: "Hairlines" },
  { name: "rule-strong", value: "#8c8375", use: "Slot ticks · 3.3:1" },
];

const TYPE_ROWS = [
  { meta: "Display · --t-display · Fraunces", cls: "type-row__sample--display", text: "Aa Bb Cc" },
  { meta: "H1 · --t-h1 · Fraunces", cls: "type-row__sample--h1", text: "Heading one" },
  { meta: "H2 · --t-h2 · Fraunces", cls: "type-row__sample--h2", text: "Heading two" },
  { meta: "H3 · --t-h3 · Fraunces", cls: "type-row__sample--h3", text: "Heading three" },
  {
    meta: "Lede · --t-lede · Newsreader",
    cls: "type-row__sample--lede",
    text: "The quick brown fox jumps over the lazy dog.",
  },
  {
    meta: "Body · 17px / 1.65 · Newsreader",
    cls: "type-row__sample--body",
    text: "Type is set at 17px with a 1.65 line height. Measure stops at 68 characters so long paragraphs stay readable on a wide screen.",
  },
  {
    meta: "Small · --t-small · Newsreader",
    cls: "type-row__sample--small",
    text: "Captions, notes and secondary explanation.",
  },
  {
    meta: "Mono · --t-mono · IBM Plex Mono",
    cls: "type-row__sample--mono",
    text: "PROCESS_SLOT_UNITY_01…06 · 1600×1200 · IMAGE SET",
  },
  {
    meta: "Label · 11px / 0.08em · Plex Mono",
    cls: "type-row__sample--label",
    text: "Section · meta · navigation",
  },
];

const SPACING = [
  ["--s-1", 4],
  ["--s-2", 8],
  ["--s-3", 12],
  ["--s-4", 16],
  ["--s-5", 24],
  ["--s-6", 32],
  ["--s-7", 48],
  ["--s-8", 64],
  ["--s-9", 96],
];

const SLOT_DEMOS = [
  {
    slot: {
      slotId: "DEMO_SLOT_IMAGE",
      kind: "image",
      ratio: "3:2",
      minSize: [1600, 1067],
      occupy: { cols: 3, rows: 4 },
    },
    status: "empty",
  },
  {
    slot: {
      slotId: "DEMO_SLOT_GALLERY",
      kind: "imageSet",
      ratio: "4:3",
      minSize: [1600, 1200],
      count: { min: 3, max: 6 },
    },
    status: "empty",
  },
  {
    slot: {
      slotId: "DEMO_SLOT_VIDEO",
      kind: "video",
      ratio: "16:9",
      minSize: [1920, 1080],
      hint: "MP4 · ≤60 s",
    },
    status: "empty",
  },
  {
    slot: {
      slotId: "DEMO_SLOT_WEBGL",
      kind: "webgl",
      ratio: "16:9",
      minSize: [960, 540],
      hint: "Unity WebGL build",
    },
    status: "empty",
  },
  {
    slot: { slotId: "DEMO_SLOT_FILE", kind: "file", hint: "PDF · A4 · ≤2 MB" },
    status: "empty",
  },
  {
    slot: { slotId: "DEMO_SLOT_TEXT", kind: "text", hint: "200–400 words" },
    status: "empty",
  },
];

function swatch(item) {
  return `<div class="swatch">
      <div class="swatch__chip" style="--c:${item.value}"></div>
      <div class="swatch__meta">
        <span class="swatch__name">${item.name}</span>
        <span class="swatch__val">${item.value}</span>
        <span class="swatch__use">${item.use}</span>
      </div>
    </div>`;
}

function heading(id, title, note) {
  return `<div class="sg__head">
      <h2 class="sg__title" id="${id}">${title}</h2>
      <p class="sg__note">${note}</p>
    </div>`;
}

export function styleguidePage() {
  const body = `<div class="container sg">
  ${folio({ no: "§SG", title: "Style guide", meta: "Internal · noindex" })}

  <h1 class="sg__page-title">Design system</h1>
  <p class="sg__intro">Every value below comes from <code>src/styles/tokens.css</code> and is used by the pages themselves. This page exists to check the system before the pages are built on top of it. It is not part of the public site.</p>

  <section class="sg__section" aria-labelledby="sg-colour">
    ${heading(
      "sg-colour",
      "Colour",
      "One paper theme, no dark mode. Contrast ratios are measured against <code>--paper</code>; anything below 4.5:1 is restricted to non-text marks.",
    )}
    <div class="sg__grid sg__grid--4">
      ${SWATCHES.map(swatch).join("\n      ")}
    </div>
  </section>

  <section class="sg__section" aria-labelledby="sg-type">
    ${heading(
      "sg-type",
      "Type",
      "Fraunces for display, Newsreader for text, IBM Plex Mono for metadata. All three are self-hosted woff2 files; no network request leaves the site.",
    )}
    <div class="type-rows">
      ${TYPE_ROWS.map(
        (row) => `<div class="type-row">
        <span class="type-row__meta">${row.meta}</span>
        <span class="type-row__sample ${row.cls}">${row.text}</span>
      </div>`,
      ).join("\n      ")}
    </div>
  </section>

  <section class="sg__section" aria-labelledby="sg-space">
    ${heading(
      "sg-space",
      "Space",
      "An 8px baseline with a 4px half step. The page gutter is fluid: <code>clamp(24px, 6vw, 96px)</code>.",
    )}
    <div class="scale">
      ${SPACING.map(
        ([token, px]) => `<div class="scale__row">
        <span class="scale__key">${token}</span>
        <span class="scale__bar" style="--w:${px}px"></span>
        <span class="scale__key">${px}px</span>
      </div>`,
      ).join("\n      ")}
    </div>
  </section>

  <section class="sg__section" aria-labelledby="sg-components">
    ${heading(
      "sg-components",
      "Components",
      "The empty slot is the most important component on this site: it has to look intentional while carrying every instruction the owner needs. It never renders an <code>&lt;img&gt;</code> with no source.",
    )}
    <div class="sg__slots">
      ${SLOT_DEMOS.map((media) => emptySlot(media)).join("\n      ")}
    </div>
    <div class="sg__row" style="margin-top: var(--s-6)">
      <button class="btn" type="button">Primary action</button>
      <button class="btn btn--accent" type="button">Accent action</button>
      <button class="btn btn--quiet" type="button">Quiet action</button>
    </div>
    <div class="chips" style="margin-top: var(--s-4)">
      <span class="chip">Unity</span>
      <span class="chip">Real-time</span>
      <span class="chip">VTuber</span>
      <span class="chip">AI art</span>
      <span class="chip">2026</span>
    </div>
    <hr class="rule" style="margin-top: var(--s-6)">
  </section>

  <section class="sg__section" aria-labelledby="sg-chrome">
    ${heading(
      "sg-chrome",
      "Chrome",
      "Registration marks, the top bar, the footer and the mobile menu are live on this page. Resize below 640px to see the menu button take over from the inline navigation.",
    )}
    <p class="sg__note">The marks sit in the margin at all times; the top bar gains a hairline only after 120px of scroll. Motion durations are 120, 200, 320 and 550ms, and collapse to 1ms under <code>prefers-reduced-motion</code>.</p>
    <p class="sg__row" style="margin-top: var(--s-4)">
      <a class="btn btn--quiet" href="./">Back to the home page</a>
    </p>
  </section>
</div>`;

  return {
    url: "/styleguide.html",
    title: "Style guide — Choi Yuk Lung, Alan",
    description: "Internal design system reference. Not indexed.",
    active: "none",
    noindex: true,
    styles: ["css/styleguide.css"],
    body,
  };
}
