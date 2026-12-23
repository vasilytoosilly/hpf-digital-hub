#!/usr/bin/env node
/**
 * HPF® Digital Hub — single-port local server.
 *
 * Serves the hub landing page at / and all five modules under path prefixes:
 *   /poster/   /studio/   /brand/   /film/30/   /film/60/
 * The same files are also reachable under /site/<slug>/ (portable layout).
 * Rendered MP4 deliverables are served from /outputs/commercial_film/.
 *
 * Usage: node serve_site.mjs [--port 4180]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HUB = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HUB, "..");
const SITE = path.join(HUB, "site");
const OUTPUTS = path.join(ROOT, "outputs");

const portArg = process.argv.find((a) => a.startsWith("--port="));
const portIndex = process.argv.indexOf("--port");
const PORT = Number(portArg ? portArg.slice("--port=".length) : portIndex >= 0 ? process.argv[portIndex + 1] : process.env.PORT || 4180);
const HOST = process.env.HOST || "127.0.0.1";

const APPS = [
  { slug: "poster", label: "Product Microsite" },
  { slug: "studio", label: "Social Studio" },
  { slug: "brand", label: "Living Brand Kit" },
  { slug: "film/30", label: "30s Film Studio" },
  { slug: "film/60", label: "60s Film Studio" },
];
const SLUGS = APPS.map((a) => a.slug);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".wasm": "application/wasm",
  ".pdf": "application/pdf",
  ".zip": "application/zip",
  ".gz": "application/gzip",
  ".glb": "model/gltf-binary",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Cache-Control": "no-store", ...headers });
  if (res.req.method === "HEAD") res.end();
  else res.end(body);
}

function notFound(req, res, pathname) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>404 — HPF® Digital Hub</title>
<style>
  :root{color-scheme:dark}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#060607;color:#f5f5f7;font:16px/1.5 Inter,system-ui,Arial,sans-serif}
  main{max-width:560px;padding:32px;text-align:center}
  .code{font:600 12px/1 ui-monospace,monospace;letter-spacing:.18em;color:#ff3350;text-transform:uppercase}
  h1{margin:16px 0 10px;font-size:clamp(34px,6vw,52px);letter-spacing:-.04em;line-height:1}
  p{color:#a2a4ae;margin:0 0 24px}
  a{display:inline-flex;padding:12px 20px;border-radius:999px;background:#ed1835;color:#fff;text-decoration:none;font-weight:600}
  a:hover{background:#ff3350}
  code{color:#d6d7df}
</style></head>
<body><main>
  <div class="code">404 — Not found</div>
  <h1>This screen is dark.</h1>
  <p><code>${pathname.replace(/[<>&]/g, "")}</code> does not exist in the HPF Digital Hub.</p>
  <a href="/">Back to the Hub</a>
</main></body></html>`;
  send(res, 404, html, { "Content-Type": "text/html; charset=utf-8" });
}

function sendFile(req, res, filePath, stat) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const etag = `W/"${stat.size.toString(16)}-${Math.trunc(stat.mtimeMs).toString(16)}"`;

  if (req.headers["if-none-match"] === etag) {
    res.writeHead(304, { ETag: etag, "Cache-Control": "no-cache" });
    res.end();
    return;
  }

  const baseHeaders = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache",
    ETag: etag,
    "X-Content-Type-Options": "nosniff",
  };

  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      send(res, 416, "", { "Content-Range": `bytes */${stat.size}` });
      return;
    }
    let start = match[1] === "" ? null : Number(match[1]);
    let end = match[2] === "" ? null : Number(match[2]);
    if (start === null && end === null) {
      send(res, 416, "", { "Content-Range": `bytes */${stat.size}` });
      return;
    }
    if (start === null) {
      start = Math.max(0, stat.size - end);
      end = stat.size - 1;
    } else {
      end = end === null ? stat.size - 1 : Math.min(end, stat.size - 1);
    }
    if (start > end || start >= stat.size) {
      send(res, 416, "", { "Content-Range": `bytes */${stat.size}` });
      return;
    }
    res.writeHead(206, {
      ...baseHeaders,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Content-Length": String(end - start + 1),
    });
    if (req.method === "HEAD") res.end();
    else fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...baseHeaders, "Content-Length": String(stat.size) });
  if (req.method === "HEAD") res.end();
  else fs.createReadStream(filePath).pipe(res);
}

/** Resolve a URL path inside a root directory; returns null if it escapes the root. */
function resolveInside(rootDir, relative) {
  const resolved = path.resolve(rootDir, relative);
  if (resolved !== rootDir && !resolved.startsWith(rootDir + path.sep)) return null;
  return resolved;
}

function serveFromRoot(req, res, rootDir, relative, pathname, { spaFallback = false } = {}) {
  let filePath = resolveInside(rootDir, relative || "index.html");
  if (!filePath) {
    send(res, 403, "Forbidden", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  let stat;
  try {
    stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      stat = fs.statSync(filePath);
    }
  } catch {
    stat = undefined;
  }

  if (!stat) {
    if (spaFallback && !path.extname(pathname)) {
      const indexFile = path.join(rootDir, "index.html");
      try {
        stat = fs.statSync(indexFile);
        sendFile(req, res, indexFile, stat);
        return;
      } catch {
        // fall through to 404
      }
    }
    notFound(req, res, pathname);
    return;
  }

  sendFile(req, res, filePath, stat);
}

const server = http.createServer((req, res) => {
  if (!["GET", "HEAD"].includes(req.method || "")) {
    send(res, 405, "Method Not Allowed", { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
  } catch {
    send(res, 400, "Bad Request", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  // Hub landing + hub-owned assets.
  if (pathname === "/" || pathname === "/index.html") {
    serveFromRoot(req, res, HUB, "index.html", pathname);
    return;
  }
  if (pathname === "/hub.css" || pathname === "/hub.js") {
    serveFromRoot(req, res, HUB, pathname.slice(1), pathname);
    return;
  }
  if (pathname === "/favicon.ico") {
    serveFromRoot(req, res, HUB, "assets/favicon.png", pathname);
    return;
  }
  if (pathname.startsWith("/assets/")) {
    serveFromRoot(req, res, HUB, pathname.slice(1), pathname);
    return;
  }

  // Portable layout: /site/<slug>/...
  if (pathname === "/site" || pathname === "/site/") {
    res.writeHead(302, { Location: "/" });
    res.end();
    return;
  }
  if (pathname.startsWith("/site/")) {
    const rest = pathname.slice("/site/".length);
    const slug = SLUGS.find((s) => rest === s || rest.startsWith(s + "/"));
    if (!slug) {
      notFound(req, res, pathname);
      return;
    }
    if (rest === slug) {
      res.writeHead(301, { Location: `/site/${slug}/` });
      res.end();
      return;
    }
    const appDir = path.join(SITE, ...slug.split("/"));
    serveFromRoot(req, res, appDir, rest.slice(slug.length + 1), pathname, { spaFallback: true });
    return;
  }

  // Pretty layout: /<slug>/...
  const first = pathname.slice(1);
  const slug = SLUGS.find((s) => first === s || first.startsWith(s + "/"));
  if (slug) {
    if (first === slug) {
      res.writeHead(301, { Location: `/${slug}/` });
      res.end();
      return;
    }
    const appDir = path.join(SITE, ...slug.split("/"));
    serveFromRoot(req, res, appDir, first.slice(slug.length + 1), pathname, { spaFallback: true });
    return;
  }

  // Rendered deliverables.
  if (pathname.startsWith("/outputs/")) {
    serveFromRoot(req, res, OUTPUTS, pathname.slice("/outputs/".length), pathname);
    return;
  }

  notFound(req, res, pathname);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`[hub] port ${PORT} is already in use. Try: node serve_site.mjs --port 4181`);
  } else {
    console.error(`[hub] server error: ${error.message}`);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log("HPF® Digital Hub is running\n");
  console.log(`  Hub          http://${HOST}:${PORT}/`);
  for (const app of APPS) {
    console.log(`  ${app.label.padEnd(12)} http://${HOST}:${PORT}/${app.slug}/`);
  }
  console.log(`\n  Serving ${SITE}`);
  console.log("  Press Ctrl+C to stop.\n");
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 300).unref();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
