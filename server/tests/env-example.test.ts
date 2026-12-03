import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// AC-SR2.1 / D-15: `.env.example` lists every variable the code reads, so a new setting
// can't ship undocumented. Names only; no values are read.
const repo = fileURLToPath(new URL("../../", import.meta.url));

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "node_modules" ? [] : sources(path);
    return /\.(ts|tsx|mts)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

// A computed key (`env[key]`, `process.env[name]`) hides the name from the direct pattern.
const COMPUTED_READ = /\b(?:process\.env|env)\[(?!["'])/;
// In such a file, every upper-snake string literal is treated as a variable name
// (for example demo-seed's `password("STUDENT_DEMO_PASSWORD")`; #121 review).
const SNAKE_LITERAL = /["'`]([A-Z][A-Z0-9]*_[A-Z0-9_]+)["'`]/g;

function used(dirs: string[], pattern: RegExp, computed = false): string[] {
  const names = new Set<string>();
  for (const file of dirs.flatMap((d) => sources(join(repo, d)))) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(pattern)) names.add(match[1] ?? match[2]);
    if (computed && COMPUTED_READ.test(text)) {
      for (const match of text.matchAll(SNAKE_LITERAL)) names.add(match[1]);
    }
  }
  return [...names].sort();
}

function listed(file: string): Set<string> {
  const text = readFileSync(join(repo, file), "utf8");
  return new Set([...text.matchAll(/^#?\s*([A-Z][A-Z0-9_]*)=/gm)].map((m) => m[1]));
}

describe("AC-SR2.1 .env.example", () => {
  it("TEST-SR2.1u lists every variable the server, seed and scripts read", () => {
    const names = used(["server/src", "server/prisma", "server/scripts"],
      /\b(?:process\.env|env)\.([A-Z][A-Z0-9_]*)\b|\benv\[["']([A-Z][A-Z0-9_]*)["']\]/g, true);
    expect(names.length).toBeGreaterThan(10);
    // The demo seed reads these through password(name) → env[key]; they must be found.
    expect(names).toEqual(expect.arrayContaining(["STUDENT_DEMO_PASSWORD", "SUPERVISOR_DEMO_PASSWORD"]));
    const documented = listed("server/.env.example");
    expect(names.filter((name) => !documented.has(name))).toEqual([]);
  });

  it("TEST-SR2.1u lists every variable the client reads", () => {
    const names = used(["client/src"], /\bimport\.meta\.env\.(VITE_[A-Z0-9_]*)\b/g);
    expect(names).toContain("VITE_API_URL");
    const documented = listed("client/.env.example");
    expect(names.filter((name) => !documented.has(name))).toEqual([]);
  });
});
