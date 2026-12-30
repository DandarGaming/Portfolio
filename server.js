/* Minimal static server for local preview: node server.js [port] */

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname);
const PORT = Number(process.argv[2] || process.env.PORT || 8000);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

// Only public site files are served. Repo internals (.git, workflows, package files, server.js) stay private.
const PUBLIC_FILES = new Set([
  "index.html",
  "sitemap.xml",
  "robots.txt",
  "CNAME",
  "site.webmanifest",
  "apple-touch-icon.png",
  "favicon.ico",
  "favicon.svg",
  "favicon-48x48.png",
  "favicon-96x96.png",
  "favicon-192x192.png",
  "favicon-512.png"
]);
const PUBLIC_DIRS = ["css/", "js/", "assets/"];

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split("?")[0]);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end("Bad request");
    return;
  }
  if (urlPath.includes("\0")) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }).end("Bad request");
    return;
  }
  let relative = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  if (relative.endsWith("/")) relative += "index.html"; // directory URLs
  const filePath = path.resolve(ROOT, relative);

  // Keep requests inside the project directory.
  const relToRoot = path.relative(ROOT, filePath);
  if (relToRoot.startsWith("..") || path.isAbsolute(relToRoot) || filePath === ROOT) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }).end("Forbidden");
    return;
  }

  // Deny any file that is not part of the public site.
  const publicPath = relative.replace(/\\/g, "/");
  const allowed =
    PUBLIC_FILES.has(publicPath) ||
    (PUBLIC_DIRS.some(dir => publicPath.startsWith(dir)) && !publicPath.includes(".."));
  if (!allowed) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(data);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Serving ${ROOT} at http://localhost:${PORT}/`);
});
