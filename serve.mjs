#!/usr/bin/env node
/* Zero-dependency local preview. Run: node serve.mjs (PORT=4174 or HOST=127.0.0.1 to override). */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = path.dirname(fileURLToPath(import.meta.url));
const host = process.env.HOST || "0.0.0.0";
const port = Number(process.env.PORT || 4173);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
};
const common = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "Pragma": "no-cache",
  "Expires": "0",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
const compressible = new Set([".html", ".css", ".js", ".mjs", ".json", ".webmanifest", ".svg", ".xml", ".txt"]);

function resolvePath(requestUrl) {
  let pathname;
  try { pathname = decodeURIComponent(new URL(requestUrl, "http://localhost").pathname); }
  catch { return null; }
  if (pathname.includes("\0")) return null;
  const target = path.resolve(root, pathname === "/" ? "index.html" : pathname.replace(/^[/\\]+/, ""));
  const relative = path.relative(root, target);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative) ? target : null;
}

function text(res, status, message, extra = {}) {
  res.writeHead(status, { ...common, "Content-Type": "text/plain; charset=utf-8", ...extra });
  res.end(message);
}

const server = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    text(res, 405, "Method Not Allowed\n", { Allow: "GET, HEAD" });
    return;
  }
  const file = resolvePath(req.url || "/");
  if (!file) { text(res, 403, "Forbidden\n"); return; }
  let info;
  try { info = await fs.promises.stat(file); } catch { info = null; }
  if (!info || !info.isFile()) { text(res, 404, "Not Found\n"); return; }
  let data;
  try { data = await fs.promises.readFile(file); } catch { text(res, 404, "Not Found\n"); return; }
  const ext = path.extname(file).toLowerCase();
  const useGzip = compressible.has(ext) && /\bgzip\b/i.test(req.headers["accept-encoding"] || "");
  const body = useGzip ? gzipSync(data, { level: 6 }) : data;
  const headers = {
    ...common,
    "Content-Type": mime[ext] || "application/octet-stream",
    "Content-Length": body.length,
  };
  if (useGzip) {
    headers["Content-Encoding"] = "gzip";
    headers["Vary"] = "Accept-Encoding";
  }
  res.writeHead(200, headers);
  if (req.method === "HEAD") { res.end(); return; }
  res.end(body);
});

server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE"
    ? `Port ${port} is already in use. Pick another: PORT=4174 node serve.mjs`
    : `Server error: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log(`Paul Sunday site listening on http://${host}:${port}/`));
