import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const exec = promisify(execFile);

describe("athar CLI black-box", () => {
  it("writes deterministic JSON and Markdown reports for the documented example", async () => {
    const folder = await mkdtemp(join(tmpdir(), "athar-"));
    const json = join(folder, "report.json");
    const markdown = join(folder, "report.md");
    const result = await exec("pnpm", ["athar", "run", resolve("examples/discovery-search.contract.json"), "--json", json, "--markdown", markdown], { cwd: resolve("."), env: process.env });
    expect(result.stdout).toContain("pass — 3/3");
    expect(JSON.parse(await readFile(json, "utf8")).summary.status).toBe("pass");
    expect(await readFile(markdown, "utf8")).toContain("Athar report");
  });
});
