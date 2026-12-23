#!/usr/bin/env node
/**
 * HPF® Digital Hub — site assembler.
 *
 * Copies each app's built dist/ into hub/site/<slug>/ and rewrites root-absolute
 * asset references to relative paths so every module works under a path prefix
 * (and under any GitHub Pages base path). Also injects the in-app hub switcher.
 *
 * Usage:
 *   node build_site.mjs                 # assemble from existing dist/ builds
 *   node build_site.mjs --rebuild       # run `npm run build` in every app first
 *   node build_site.mjs --rebuild --only=studio,brand
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HUB = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HUB, "..");
const RAW = path.join(ROOT, "raw_exports");
const SITE = path.join(HUB, "site");
const SWITCHER = fs.readFileSync(path.join(HUB, "hub-switcher.js"), "utf8");

const APPS = [
  { slug: "poster", folder: "04_product_microsite", title: "Product Microsite" },
  { slug: "studio", folder: "01_social_studio", title: "Social Studio" },
  { slug: "brand", folder: "02_brand_kit", title: "Living Brand Kit" },
  { slug: "film/30", folder: "05_commercial_film_30s", title: "30s Film Studio" },
  { slug: "film/60", folder: "06_commercial_film_60s", title: "60s Film Studio" },
];

const args = process.argv.slice(2);
const rebuild = args.includes("--rebuild");
const onlyArg = args.find((a) => a.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean)) : null;

const posix = path.posix;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function walk(dir, base = dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, base, out);
    else out.push(path.relative(base, full).split(path.sep).join("/"));
  }
  return out;
}

function stripQuery(p) {
  return p.split(/[?#]/)[0];
}

function namespacesFor(appDir, distDir) {
  const ns = new Map(); // name -> "dir" | "file"
  const pub = path.join(appDir, "public");
  if (fs.existsSync(pub)) {
    for (const entry of fs.readdirSync(pub, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      ns.set(entry.name, entry.isDirectory() ? "dir" : "file");
    }
  }
  // Vite's hashed output directory (also holds copied public/assets/* files).
  if (fs.existsSync(path.join(distDir, "assets"))) ns.set("assets", "dir");
  return ns;
}

function rewriteHtml(html, files, slug) {
  let count = 0;
  let out = html.replace(/(\b(?:src|href)=")\/(?!\/)([^"]+)(")/g, (match, pre, raw, post) => {
    const target = stripQuery(raw);
    if (!files.has(target)) return match;
    count++;
    return `${pre}${target}${post}`;
  });

  // Inject the hub switcher right before </body>.
  const tag = `<hpf-hub-switcher data-slug="${slug}"></hpf-hub-switcher>\n<script>\n${SWITCHER}\n</script>\n`;
  if (out.includes("</body>")) {
    out = out.replace("</body>", `${tag}</body>`);
  } else {
    out += tag;
  }
  return { html: out, count };
}

function rewriteCss(css, cssRel, files) {
  let count = 0;
  const out = css.replace(/url\(\s*(['"]?)\/(?!\/)([^)'"]+)\1\s*\)/g, (match, quote, raw) => {
    const target = stripQuery(raw);
    if (!files.has(target)) return match;
    const rel = posix.relative(posix.dirname(cssRel), target);
    count++;
    return `url(${quote}${rel}${quote})`;
  });
  return { css: out, count };
}

function rewriteJs(js, files, namespaces) {
  let count = 0;

  // Inline CSS strings such as backgroundImage: "url(/architecture.webp)".
  let out = js.replace(/url\(\s*(['"]?)\/(?!\/)([^)'"]+)\1\s*\)/g, (match, quote, raw) => {
    const target = stripQuery(raw);
    if (!files.has(target)) return match;
    count++;
    return `url(${quote}${target}${quote})`;
  });

  // Root-absolute public asset references in string / template literals.
  for (const [ns, kind] of namespaces) {
    const esc = escapeRe(ns);
    const re =
      kind === "dir"
        ? new RegExp(`(["'\`])\\/${esc}\\/`, "g")
        : new RegExp(`(["'\`])\\/${esc}(?=["'\`?#])`, "g");
    out = out.replace(re, (match, quote) => {
      count++;
      return `${quote}${ns}${kind === "dir" ? "/" : ""}`;
    });
  }

  return { js: out, count };
}

function findLeftovers(text, namespaces) {
  const hits = [];
  for (const [ns, kind] of namespaces) {
    const esc = escapeRe(ns);
    const re =
      kind === "dir"
        ? new RegExp(`(["'\`])\\/${esc}\\/`, "g")
        : new RegExp(`(["'\`])\\/${esc}(?=["'\`?#])`, "g");
    const m = text.match(re);
    if (m) hits.push(...m);
  }
  const urlHits = text.match(/url\(\s*['"]?\/(?!\/)/g);
  if (urlHits) hits.push(...urlHits);
  return hits;
}

function checkHtmlLinks(html, htmlRel, files) {
  const missing = [];
  const dir = posix.dirname(htmlRel);
  for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const raw = m[1];
    if (/^(?:[a-z]+:|\/\/|#)/i.test(raw)) continue;
    const target = stripQuery(raw);
    if (!target) continue;
    const resolved = posix.normalize(posix.join(dir === "." ? "" : dir, target));
    if (!files.has(resolved)) missing.push(raw);
  }
  return missing;
}

function buildApp(app) {
  const appDir = path.join(RAW, app.folder);
  const distDir = path.join(appDir, "dist");
  if (!fs.existsSync(distDir)) throw new Error(`Missing dist for ${app.folder}: ${distDir}`);

  const dest = path.join(SITE, ...app.slug.split("/"));
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(distDir, dest, { recursive: true });

  const files = new Set(walk(dest));
  const namespaces = namespacesFor(appDir, distDir);
  const stats = { html: 0, css: 0, js: 0 };
  const leftovers = [];
  const missingLinks = [];

  for (const rel of files) {
    const full = path.join(dest, ...rel.split("/"));
    if (rel.endsWith(".html")) {
      const src = fs.readFileSync(full, "utf8");
      const { html, count } = rewriteHtml(src, files, app.slug);
      fs.writeFileSync(full, html);
      stats.html += count;
      missingLinks.push(...checkHtmlLinks(html, rel, files));
      leftovers.push(...findLeftovers(html, namespaces));
    } else if (rel.endsWith(".css")) {
      const src = fs.readFileSync(full, "utf8");
      const { css, count } = rewriteCss(src, rel, files);
      fs.writeFileSync(full, css);
      stats.css += count;
      leftovers.push(...findLeftovers(css, namespaces));
    } else if (rel.endsWith(".js")) {
      const src = fs.readFileSync(full, "utf8");
      const { js, count } = rewriteJs(src, files, namespaces);
      fs.writeFileSync(full, js);
      stats.js += count;
      leftovers.push(...findLeftovers(js, namespaces));
    }
  }

  const bytes = [...files].reduce((sum, rel) => sum + fs.statSync(path.join(dest, ...rel.split("/"))).size, 0);
  return {
    slug: app.slug,
    folder: app.folder,
    title: app.title,
    url: `/site/${app.slug}/`,
    files: files.size,
    bytes,
    rewrites: stats,
    namespaces: Object.fromEntries(namespaces),
    leftovers: [...new Set(leftovers)],
    missingLinks: [...new Set(missingLinks)],
  };
}

if (rebuild) {
  const isWin = process.platform === "win32";
  const cmd = isWin ? (process.env.ComSpec || "cmd.exe") : "npm";
  const cmdArgs = isWin ? ["/d", "/s", "/c", "npm", "run", "build"] : ["run", "build"];
  for (const app of APPS) {
    if (only && !only.has(app.slug)) continue;
    console.log(`[build] ${app.folder}: npm run build`);
    execFileSync(cmd, cmdArgs, { cwd: path.join(RAW, app.folder), stdio: "inherit" });
  }
}

fs.mkdirSync(SITE, { recursive: true });
const results = [];
for (const app of APPS) {
  if (only && !only.has(app.slug)) continue;
  const result = buildApp(app);
  results.push(result);
  const flags = [];
  if (result.leftovers.length) flags.push(`LEFTOVERS=${JSON.stringify(result.leftovers.slice(0, 6))}`);
  if (result.missingLinks.length) flags.push(`MISSING=${JSON.stringify(result.missingLinks.slice(0, 6))}`);
  console.log(
    `[site] ${app.slug.padEnd(8)} <- ${app.folder.padEnd(24)} files=${String(result.files).padStart(3)} bytes=${String(result.bytes).padStart(9)} rewrites=${JSON.stringify(result.rewrites)} ${flags.join(" ")}`,
  );
}

const manifestPath = path.join(SITE, "manifest.json");
let previous = { apps: [] };
if (fs.existsSync(manifestPath)) {
  try {
    previous = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch {
    previous = { apps: [] };
  }
}
const merged = new Map((previous.apps || []).map((a) => [a.slug, a]));
for (const r of results) merged.set(r.slug, r);
const manifest = {
  generatedAt: new Date().toISOString(),
  hub: "HPF® Digital Hub",
  apps: APPS.map((a) => merged.get(a.slug)).filter(Boolean),
};
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

const problems = results.filter((r) => r.leftovers.length || r.missingLinks.length);
if (problems.length) {
  console.error(`[site] ${problems.length} app(s) reported unresolved references.`);
  process.exitCode = 1;
} else {
  console.log("[site] OK — no unresolved root-absolute asset references or missing HTML links.");
}
