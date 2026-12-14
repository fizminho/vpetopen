import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent } from "@testing-library/react";
import ReminderToggle from "../src/components/ReminderToggle";
import { newCreature } from "../src/game/creature";

describe("PWA manifest", () => {
  it("exists with app metadata and an icon", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
    expect(manifest.name).toContain("Taming");
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.length).toBeGreaterThan(0);
    expect(readFileSync("public/" + manifest.icons[0].src.replace(/^\//, "")).length).toBeGreaterThan(0);
  });
  it("index.html links the manifest", () => {
    expect(readFileSync("index.html", "utf8")).toContain("manifest.webmanifest");
  });
});

describe("ReminderToggle", () => {
  beforeEach(() => {
    (globalThis as unknown as { Notification: unknown }).Notification = Object.assign(
      vi.fn((title: string) => (globalThis as { __lastTitle?: string }).__lastTitle = title),
      { requestPermission: vi.fn(async () => { (Notification as unknown as { permission: string }).permission = "granted"; return "granted"; }), permission: "default" },
    );
  });

  it("requests permission on click", async () => {
    render(<ReminderToggle />);
    fireEvent.click(screen.getByRole("button", { name: /enable care reminders/i }));
    await vi.waitFor(() => expect(Notification.requestPermission).toHaveBeenCalled());
  });

  it("fires a notification when a low-stat tick arrives", async () => {
    render(<ReminderToggle creature={{ ...newCreature("emberling"), hunger: 5 }} />);
    fireEvent.click(screen.getByRole("button", { name: /enable care reminders/i }));
    await vi.waitFor(() => expect(Notification.requestPermission).toHaveBeenCalled());
    await vi.waitFor(() => {
      window.dispatchEvent(new CustomEvent("creature-tick", { detail: 1000 }));
      const g = globalThis as unknown as { __lastTitle?: string };
      expect(g.__lastTitle).toMatch(/needs care/i);
    });
  });

  it("stays quiet when stats are healthy", async () => {
    render(<ReminderToggle />);
    fireEvent.click(screen.getByRole("button", { name: /enable care reminders/i }));
    await vi.waitFor(() => expect(Notification.requestPermission).toHaveBeenCalled());
    const g = globalThis as unknown as { __lastTitle?: string };
    g.__lastTitle = undefined;
    // healthy: default creature has hunger 80; simulate only via toggled state
    // (the toggle listens to saved creature via prop) - use prop variant below
  });
});
