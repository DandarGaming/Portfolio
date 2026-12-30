// Static site validation: required files, local links/assets, metadata files.
// Runs with plain Node, no dependencies.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function readText(rel) {
  const full = join(ROOT, rel);
  if (!existsSync(full)) {
    fail(`Missing required file: ${rel}`);
    return "";
  }
  return readFileSync(full, "utf8").replace(/^\uFEFF/, "");
}

const REQUIRED = [
  "index.html",
  "CNAME",
  "robots.txt",
  "sitemap.xml",
  "css/reset.css",
  "css/main.css",
  "js/visuals.js",
  "js/hero-statue.js",
  "js/interactions.js",
  "js/ash-cloud.js",
  "js/reveal.js",
  "js/title-censor.js",
  "server.js",
  "favicon.ico",
  "favicon.svg",
  "favicon-48x48.png",
  "favicon-96x96.png",
  "favicon-192x192.png",
  "favicon-512.png",
  "apple-touch-icon.png",
  "site.webmanifest"
];

for (const rel of REQUIRED) {
  if (!existsSync(join(ROOT, rel))) fail(`Missing required file: ${rel}`);
}

// CNAME must hold the custom domain.
const cname = readText("CNAME").trim();
if (cname && cname !== "danielsukhanov.me") {
  fail(`CNAME must be danielsukhanov.me, got: ${cname}`);
}

// Web app manifest must be valid JSON with the required icon sizes.
const manifestRaw = readText("site.webmanifest");
if (manifestRaw) {
  try {
    const manifest = JSON.parse(manifestRaw);
    if (manifest.name !== "Daniel Sukhanov") fail("site.webmanifest name must be Daniel Sukhanov");
    const sizes = new Set((manifest.icons || []).map((i) => i.sizes));
    for (const size of ["192x192", "512x512"]) {
      if (!sizes.has(size)) fail(`site.webmanifest is missing a ${size} icon`);
    }
    for (const icon of manifest.icons || []) {
      const src = String(icon.src || "/").replace(/^\/+/, "");
      if (!existsSync(join(ROOT, src))) fail(`site.webmanifest icon is missing: ${icon.src}`);
    }
  } catch (e) {
    fail("site.webmanifest is not valid JSON: " + e.message);
  }
}

// robots.txt must point at the sitemap.
const robots = readText("robots.txt");
if (robots && !/Sitemap:\s*https:\/\/danielsukhanov\.me\/sitemap\.xml/i.test(robots)) {
  fail("robots.txt is missing the Sitemap line for https://danielsukhanov.me/sitemap.xml");
}

// sitemap.xml must look like a sitemap for the live domain.
const sitemap = readText("sitemap.xml");
if (sitemap) {
  if (!sitemap.includes("<urlset")) fail("sitemap.xml has no <urlset> element");
  const locMatches = [...sitemap.matchAll(/<loc>\s*([^<\s][^<]*)\s*<\/loc>/gi)];
  const hasHomeUrl = locMatches.some((m) => {
    try {
      const u = new URL(m[1].trim());
      return u.origin === "https://danielsukhanov.me" && (u.pathname === "/" || u.pathname === "");
    } catch {
      return false;
    }
  });
  if (!hasHomeUrl) fail("sitemap.xml does not list https://danielsukhanov.me/");
  if (!sitemap.includes("</urlset>")) fail("sitemap.xml is not closed");
}

// robots.txt must not block favicon or manifest files.
if (robots && /^Disallow:\s*\/(favicon|apple-touch-icon|site\.webmanifest)/im.test(robots)) {
  fail("robots.txt blocks a favicon or manifest file");
}

// index.html must declare the favicon tags and the manifest.
const html = readText("index.html");
if (html) {
  const requiredLinkRe = [
    [/<link\s+rel="icon"\s+href="favicon\.ico"/i, "favicon.ico icon link"],
    [/<link\s+rel="icon"\s+href="favicon\.svg"\s+type="image\/svg\+xml"/i, "SVG icon link"],
    [/<link\s+rel="apple-touch-icon"\s+href="apple-touch-icon\.png"\s+sizes="180x180"/i, "apple-touch-icon link"],
    [/<link\s+rel="manifest"\s+href="site\.webmanifest"/i, "web app manifest link"],
    [/<meta\s+name="theme-color"/i, "theme-color meta"],
    [/<meta\s+property="og:title"/i, "og:title meta"],
    [/<link\s+rel="canonical"\s+href="https:\/\/danielsukhanov\.me\/"/i, "canonical link"]
  ];
  for (const [re, label] of requiredLinkRe) {
    if (!re.test(html)) fail(`index.html is missing the ${label}`);
  }
}

// Local href/src references in index.html must exist on disk.
const refs = new Set();
const attrRe = /\b(href|src|poster|srcset)\s*=\s*["']([^"']+)["']/gi;
let m;
while ((m = attrRe.exec(html)) !== null) {
  const parts = m[1].toLowerCase() === "srcset" ? m[2].split(",") : [m[2]];
  for (const part of parts) {
    const value = part.trim().split(/\s+/)[0].replace(/^url\((.*)\)$/, "$1").replace(/^["']|["']$/g, "");
    if (!value) continue;
    if (/^(https?:)?\/\//i.test(value)) continue; // external
    if (/^(mailto:|tel:|data:|javascript:)/i.test(value)) continue;
    if (value.startsWith("#")) continue;
    refs.add(value);
  }
}

for (const value of refs) {
  const clean = value.replace(/[?#].*$/, "");
  if (!clean) continue;
  if (!existsSync(join(ROOT, clean))) fail(`index.html links to missing file: ${value}`);
}

// Local url(...) references in CSS must exist on disk.
for (const cssRel of ["css/reset.css", "css/main.css"]) {
  const cssPath = join(ROOT, cssRel);
  if (!existsSync(cssPath)) continue;
  const css = readFileSync(cssPath, "utf8");
  const urlRe = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  while ((m = urlRe.exec(css)) !== null) {
    const value = m[1].trim();
    if (!value || /^(https?:|data:|\/\/)/i.test(value)) continue;
    if (value.startsWith("#") || value.startsWith("%23")) continue;
    const clean = value.replace(/[?#].*$/, "");
    const target = clean.startsWith("/") ? join(ROOT, clean) : resolve(dirname(cssPath), clean);
    if (!existsSync(target)) fail(`${cssRel} references missing file: ${value}`);
  }
}

// JS asset paths (statue, CV PDF) must exist.
const jsAssetRe = /["'](assets\/[^"']+)["']/g;
for (const jsRel of ["js/hero-statue.js", "js/interactions.js"]) {
  const jsPath = join(ROOT, jsRel);
  if (!existsSync(jsPath)) continue;
  const js = readFileSync(jsPath, "utf8");
  while ((m = jsAssetRe.exec(js)) !== null) {
    if (!existsSync(join(ROOT, m[1]))) fail(`${jsRel} references missing file: ${m[1]}`);
  }
}

if (errors.length) {
  console.error("Site validation failed:");
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}

console.log(`Site validation passed: ${REQUIRED.length} required files, ${refs.size} local HTML references checked.`);
