import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type Collection = {
  name: string;
  repository: string;
  commit: string;
  license: string;
  mode: string;
  agent_count: number;
  agents: string[];
  files: { path: string; sha256: string }[];
};

const root = path.resolve(import.meta.dirname, "../../.agent-library");
const manifest = JSON.parse(readFileSync(path.join(root, "manifest.json"), "utf8")) as {
  schema_version: number;
  collections: Collection[];
};

function allFiles(directory: string, prefix = ""): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return allFiles(path.join(directory, entry.name), relative);
    if (!entry.isFile()) throw new Error(`Unexpected non-file library entry: ${relative}`);
    return [relative];
  });
}

describe("requested agent collection installation", () => {
  it("installs both requested repositories with every pinned source profile", () => {
    expect(manifest.schema_version).toBe(1);
    expect(manifest.collections.map((collection) => [collection.repository, collection.agent_count])).toEqual([
      ["https://github.com/msitarzewski/agency-agents", 283],
      ["https://github.com/affaan-m/ECC", 72],
    ]);
    for (const collection of manifest.collections) {
      expect(collection.commit).toMatch(/^[a-f0-9]{40}$/);
      expect(collection.agents).toHaveLength(collection.agent_count);
      expect(new Set(collection.agents).size).toBe(collection.agent_count);
      const files = new Set(collection.files.map((file) => file.path));
      for (const agent of collection.agents) expect(files.has(agent)).toBe(true);
    }
  });

  it("retains both MIT licenses and matches every reference file to its source hash", () => {
    for (const collection of manifest.collections) {
      expect(collection.license).toBe("MIT");
      expect(readFileSync(path.join(root, collection.name, "LICENSE"), "utf8")).toContain("MIT License");
      const installed = allFiles(path.join(root, collection.name)).sort();
      expect(installed).toEqual(collection.files.map((file) => file.path).sort());
      for (const file of collection.files) {
        const hash = createHash("sha256")
          .update(readFileSync(path.join(root, collection.name, file.path)))
          .digest("hex");
        expect(hash, `${collection.name}/${file.path}`).toBe(file.sha256);
      }
    }
  });

  it("keeps imported profiles in a reference-only boundary without runtime configuration", () => {
    for (const collection of manifest.collections) {
      expect(collection.mode).toBe("reference-only-no-runtime");
      const paths = collection.files.map((file) => file.path);
      expect(paths).not.toContain("hooks/hooks.json");
      expect(paths).not.toContain(".mcp.json");
      expect(paths).not.toContain(".claude/settings.json");
      expect(paths).not.toContain("install.sh");
      expect(paths).not.toContain("package.json");
    }
  });
});