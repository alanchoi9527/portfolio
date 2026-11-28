import { esc, asset } from "./url.js";

export const KIND_LABEL = {
  image: "IMAGE",
  imageSet: "IMAGE SET",
  video: "VIDEO",
  webgl: "WEBGL",
  iframe: "IFRAME",
  file: "FILE",
  text: "TEXT",
};

const EMPTY_NOTE = {
  image: "No media yet.",
  imageSet: "Gallery empty.",
  video: "No video yet.",
  webgl: "Demo not built yet.",
  iframe: "Not embedded yet.",
  file: "No file yet.",
  text: "Not written yet.",
};

/** MEDIA_GALLERY_SLOT_UNITY_01…08 for ranged slots, otherwise the id itself. */
export function slotDisplayId(slot) {
  const { count } = slot;
  if (count && count.max > 1) {
    return `${slot.slotId}_01…${String(count.max).padStart(2, "0")}`;
  }
  return slot.slotId;
}

/** Ratio · minimum size · kind · range · hint */
export function slotSpec(slot) {
  const parts = [];
  if (slot.ratio) parts.push(slot.ratio);
  if (slot.minSize) parts.push(`${slot.minSize[0]}×${slot.minSize[1]}`);
  parts.push(KIND_LABEL[slot.kind] ?? String(slot.kind).toUpperCase());
  if (slot.count && slot.count.max > 1) parts.push(`${slot.count.min}–${slot.count.max} frames`);
  if (slot.hint) parts.push(slot.hint);
  return parts.join(" · ");
}

/** Folio head: section number, section name, page-level meta. */
export function folio({ no, title, meta = "" }) {
  return `<div class="folio">
  <div class="folio__row">
    <span class="folio__no">${esc(no)}</span>
    <span class="folio__title">${esc(title)}</span>
    <span class="folio__meta">${esc(meta)}</span>
  </div>
</div>`;
}

/**
 * Empty-slot figure. Renders a label only — never an <img> with an empty src.
 * The caller supplies the media record: { slot, status, emptyNote? }.
 */
export function emptySlot(media, options = {}) {
  const { className = "", auto = false } = options;
  const slot = media.slot;
  const ar = slot.ratio ? slot.ratio.replace(":", " / ") : "";
  const note = media.emptyNote || EMPTY_NOTE[slot.kind] || "Empty slot.";
  const occupy = slot.occupy
    ? `<span class="slot__occupy">${esc(
        `${slot.occupy.cols}×${slot.occupy.rows} plate${slot.ratio ? ` · ${slot.ratio}` : ""}`,
      )}</span>`
    : "";

  return `<figure class="slot${auto ? " slot--auto" : ""}${className ? ` ${className}` : ""}"${
    ar ? ` style="--ar:${ar}"` : ""
  } data-slot="${esc(slot.slotId)}">
  <span class="slot__tick slot__tick--tl" aria-hidden="true"></span>
  <span class="slot__tick slot__tick--tr" aria-hidden="true"></span>
  <span class="slot__tick slot__tick--bl" aria-hidden="true"></span>
  <span class="slot__tick slot__tick--br" aria-hidden="true"></span>
  ${occupy}
  <figcaption class="slot__body">
    <span class="slot__tag">[PLACEHOLDER]</span>
    <span class="slot__id">${esc(slotDisplayId(slot))}</span>
    <span class="slot__spec">${esc(slotSpec(slot))}</span>
    <span class="slot__note">${esc(note)}</span>
  </figcaption>
</figure>`;
}

/* ---------- Filled media ---------- */

const FOCUS = {
  left: "left center",
  right: "right center",
  top: "center top",
  bottom: "center bottom",
};

const focusStyle = (value) =>
  value ? ` style="object-position:${esc(FOCUS[value] ?? value)}"` : "";

function imgTag(item, depth, loading) {
  const dims =
    item.width && item.height ? ` width="${esc(item.width)}" height="${esc(item.height)}"` : "";
  return `<img class="slot__img" src="${esc(asset(depth, item.src))}" alt="${esc(
    item.alt ?? "",
  )}"${dims} loading="${loading}" decoding="async"${focusStyle(item.focus)}>`;
}

function capTag(item) {
  return item.caption?.en ? `<figcaption class="slot__cap">${esc(item.caption.en)}</figcaption>` : "";
}

function slotShell(media, inner, { className = "", depth, filled }) {
  const slot = media.slot;
  const ar = slot.ratio ? slot.ratio.replace(":", " / ") : "";
  return `<figure class="slot${filled ? " slot--filled" : ""}${
    className ? ` ${className}` : ""
  }"${ar ? ` style="--ar:${ar}"` : ""} data-slot="${esc(slot.slotId)}" data-depth="${depth}">${inner}</figure>`;
}

function imageSlot(media, opts) {
  return slotShell(media, `${imgTag(media, opts.depth, opts.loading)}${capTag(media)}`, {
    ...opts,
    filled: true,
  });
}

function setSlot(media, opts) {
  const items = (media.items ?? [])
    .map(
      (item) =>
        `<li class="media-set__item">${slotShell(
          media,
          `${imgTag(item, opts.depth, opts.loading)}${capTag(item)}`,
          { filled: true },
        )}</li>`,
    )
    .join("");
  const note = media.note?.en ? `<p class="media-set__note">${esc(media.note.en)}</p>` : "";
  return `<div class="media-set${opts.className ? ` ${opts.className}` : ""}" data-slot="${esc(
    media.slot.slotId,
  )}"><ul class="media-set__items">${items}</ul>${note}</div>`;
}

function videoSlot(media, opts) {
  const poster = media.poster
    ? `<img class="slot__img" src="${esc(asset(opts.depth, media.poster))}" alt="${esc(
        media.alt ?? "",
      )}" loading="lazy" decoding="async">`
    : "";
  const label = media.label?.en ?? "Play film";
  return slotShell(
    media,
    `${poster}<button class="facade__load" type="button" data-media-play data-src="${esc(
      asset(opts.depth, media.src),
    )}" data-poster="${esc(media.poster ? asset(opts.depth, media.poster) : "")}"><span class="facade__label">${esc(
      label,
    )}</span></button>`,
    { ...opts, filled: true },
  );
}

function embedSlot(media, opts) {
  const poster = media.poster
    ? `<img class="slot__img" src="${esc(asset(opts.depth, media.poster))}" alt="" loading="lazy" decoding="async">`
    : "";
  const label = media.slot.kind === "webgl" ? "Load build" : "Load";
  return slotShell(
    media,
    `${poster}<button class="facade__load" type="button" data-embed-load data-kind="${esc(
      media.slot.kind,
    )}" data-src="${esc(asset(opts.depth, media.src))}" data-title="${esc(
      media.title?.en ?? "Interactive build",
    )}"><span class="facade__label">${esc(label)}</span></button><span class="facade__hint">Loads on click — nothing runs until you ask.</span>`,
    { ...opts, filled: true },
  );
}

function fileSlot(media, opts) {
  const name = media.label?.en ?? media.filename ?? "Download";
  const meta = media.meta?.en ?? "";
  const external = /^https?:/i.test(media.src ?? "");
  const href = external ? media.src : asset(opts.depth, media.src);
  return `<a class="filelink" href="${esc(href)}"${
    external ? ` target="_blank" rel="noopener noreferrer"` : ""
  }${media.download ? ` download` : ""}><span class="filelink__name">${esc(name)}</span>${
    meta ? `<span class="filelink__meta">${esc(meta)}</span>` : ""
  }</a>`;
}

/**
 * Renders any media record: an empty slot when status is "empty",
 * the real asset when it is "filled".
 */
export function mediaSlot(media, options = {}) {
  const opts = { depth: 0, loading: "lazy", className: "", auto: false, ...options };
  if (!media || !media.slot) return "";
  if (media.status !== "filled") return emptySlot(media, opts);

  switch (media.slot.kind) {
    case "image":
      return imageSlot(media, opts);
    case "imageSet":
      return setSlot(media, opts);
    case "video":
      return videoSlot(media, opts);
    case "webgl":
    case "iframe":
      return embedSlot(media, opts);
    case "file":
      return fileSlot(media, opts);
    default:
      return emptySlot(media, opts);
  }
}
