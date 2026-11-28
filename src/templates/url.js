/**
 * URL + escaping helpers.
 * All internal links are relative, so dist/ can be served from any subpath
 * (Vercel root, or a GitHub Pages project site at /repo-name/).
 */

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

/** Number of directory segments: "/" → 0, "/styleguide.html" → 0, "/works/" → 1. */
export function depthOf(url) {
  const parts = url.split("/").filter(Boolean);
  if (parts.length && /\.[a-z0-9]+$/i.test(parts[parts.length - 1])) parts.pop();
  return parts.length;
}

/** Link from a page at `fromDepth` to a site-absolute path. */
export function href(fromDepth, to) {
  if (to.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(to)) return to;
  const clean = to.replace(/^\//, "");
  const prefix = "../".repeat(fromDepth);
  return prefix + clean || "./";
}

/** Asset URL from a page at `fromDepth`. */
export function asset(fromDepth, file) {
  return href(fromDepth, "/assets/" + file);
}
