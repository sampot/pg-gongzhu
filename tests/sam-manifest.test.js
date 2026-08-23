import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(path.join(root, "sam-manifest.json"), "utf8"));

describe("sam-manifest.json (guide §2.5)", () => {
  it("declares version 1", () => {
    expect(manifest.version).toBe(1);
  });

  it("has a non-empty rev string", () => {
    expect(typeof manifest.rev).toBe("string");
    expect(manifest.rev.length).toBeGreaterThan(0);
  });

  it("lists index.html", () => {
    expect(manifest.files).toContain("index.html");
  });

  it("lists every runtime resource of this game", () => {
    expect([...manifest.files].sort()).toEqual(["index.html", "script.js", "style.css"]);
  });

  it("only lists files that exist on disk", () => {
    for (const f of manifest.files) {
      expect(existsSync(path.join(root, f)), `missing: ${f}`).toBe(true);
    }
  });
});
