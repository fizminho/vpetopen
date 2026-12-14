import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import api from "./app";

const DIST = join(import.meta.dirname, "..", "dist");
const MIME: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml",
};

const root = new Hono();
export { root };
root.route("/", api); // api has basePath /api
root.get("/", (c) => {
  const index = join(DIST, "index.html");
  if (!existsSync(index)) return c.text("build dist/ first: npm run build", 503);
  // no-cache: a stale index pins an old JS bundle (and old sprite URLs)
  return c.html(readFileSync(index, "utf8"), 200, { "Cache-Control": "no-cache" });
});

// static assets from the vite build
root.get("/assets/*", (c) => {
  const file = join(DIST, new URL(c.req.url).pathname.split("?")[0]);
  if (!file.startsWith(DIST) || !existsSync(file)) return c.text("not found", 404);
  return c.body(readFileSync(file), 200, {
    "Content-Type": MIME[extname(file)] ?? "application/octet-stream",
    "Cache-Control": "no-cache",
  });
});

// public/ files (sprites, PWA assets, etc.)
const PUBLIC = join(import.meta.dirname, "..", "public");
root.get("/manifest.webmanifest", (c) => {
  const file = join(PUBLIC, "manifest.webmanifest");
  if (!existsSync(file)) return c.text("not found", 404);
  return c.body(readFileSync(file), 200, { "Content-Type": "application/manifest+json" });
});

root.get("/icon-192.png", (c) => {
  const file = join(PUBLIC, "icon-192.png");
  if (!existsSync(file)) return c.text("not found", 404);
  return c.body(readFileSync(file), 200, { "Content-Type": "image/png" });
});

root.get("/sprites/*", (c) => {
  const file = join(PUBLIC, new URL(c.req.url).pathname.split("?")[0]);
  if (!file.startsWith(PUBLIC) || !existsSync(file)) return c.text("not found", 404);
  // no-cache: sheets get repacked; a stale cached sheet smears (real bug)
  return c.body(readFileSync(file), 200, {
    "Content-Type": MIME[extname(file)] ?? "application/octet-stream",
    "Cache-Control": "no-cache",
  });
});

if (process.env.NODE_ENV !== "test") {
  const port = Number(process.env.PORT ?? 3000);
  serve({ fetch: root.fetch, port }, (info) => console.log(`taming-app on http://localhost:${info.port}`));
}
