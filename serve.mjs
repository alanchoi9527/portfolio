#!/usr/bin/env node
/**
 * Local preview server for dist/. Zero dependencies.
 *
 *   node serve.mjs            http://localhost:4173
 *   node serve.mjs 8080       another port
 */

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
};

const reply = (res, status, body, type = "text/plain; charset=utf-8") => {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
};

createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  let file = path.join(ROOT, pathname);

  if (!path.resolve(file).startsWith(ROOT)) {
    reply(res, 403, "Forbidden");
    return;
  }

  if (pathname.endsWith("/")) file = path.join(file, "index.html");

  try {
    const data = await readFile(file);
    reply(res, 200, data, MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream");
  } catch {
    try {
      const notFound = await readFile(path.join(ROOT, "404.html"));
      reply(res, 404, notFound, MIME[".html"]);
    } catch {
      reply(res, 404, "Not found");
    }
  }
}).listen(PORT, () => {
  console.log(`dist/ ▸ http://localhost:${PORT}`);
});
