import { describe, it, expect } from "vitest";
import app from "../server/app";
import { root } from "../server/main";

describe("hono server", () => {
  it("answers /api/health with status ok", async () => {
    const res = await app.request("/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("returns 404 for unknown api routes", async () => {
    const res = await app.request("/api/nope");
    expect(res.status).toBe(404);
  });
});

describe("PWA static files", () => {
  it("serves the manifest and icon", async () => {
    const res = await root.request("/manifest.webmanifest");
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.display).toBe("standalone");
    const icon = await root.request("/icon-192.png");
    expect(icon.status).toBe(200);
    expect(icon.headers.get("content-type")).toBe("image/png");
  });

  it("serves sprites with Cache-Control: no-cache so repacked sheets propagate", async () => {
    const res = await root.request("/sprites/creatures/emberling_idle2v1.png");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-cache");
  });
});
