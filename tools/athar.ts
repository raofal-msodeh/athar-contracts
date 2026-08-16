/**
 * Design contract: a narrow local CLI boundary. It delegates all language behavior to shared/athar.
 */
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { AtharError, MAX_CASES, evaluateFixture, renderMarkdown } from "../shared/athar";

const MAX_FILE_BYTES = 2 * 1024 * 1024;

type Args = { input?: string; json?: string; markdown?: string; overwrite: boolean };

const usage = `Athar Contracts\n\nUsage:\n  pnpm athar run <fixture.json> [--json report.json] [--markdown report.md] [--overwrite]\n\nThe evaluator is offline-first and reads only one JSON fixture.`;

const parseArgs = (argv: string[]): Args => {
  if (argv[0] !== "run" || !argv[1]) throw new AtharError("INVALID_FIXTURE", usage);
  const parsed: Args = { input: argv[1], overwrite: false };
  for (let index = 2; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--overwrite") parsed.overwrite = true;
    else if ((flag === "--json" || flag === "--markdown") && argv[index + 1]) {
      parsed[flag.slice(2) as "json" | "markdown"] = argv[index + 1];
      index += 1;
    } else throw new AtharError("INVALID_FIXTURE", `Unknown or incomplete option: ${flag}\n\n${usage}`);
  }
  return parsed;
};

const safeWrite = async (target: string, content: string, overwrite: boolean) => {
  const path = resolve(target);
  try {
    const existing = await stat(path);
    if (existing.isDirectory()) throw new AtharError("INVALID_FIXTURE", `Output path is a directory: ${path}`);
    if (!overwrite) throw new AtharError("INVALID_FIXTURE", `Output exists; pass --overwrite to replace: ${path}`);
  } catch (error) {
    if (error instanceof AtharError) throw error;
  }
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, { encoding: "utf8", flag: "w" });
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const inputPath = resolve(args.input!);
  const metadata = await stat(inputPath);
  if (!metadata.isFile()) throw new AtharError("INVALID_FIXTURE", `Input path is not a file: ${inputPath}`);
  if (metadata.size > MAX_FILE_BYTES) throw new AtharError("LIMIT_EXCEEDED", `Fixture exceeds ${MAX_FILE_BYTES} bytes`);
  const raw = await readFile(inputPath, "utf8");
  const report = evaluateFixture(JSON.parse(raw));
  const json = `${JSON.stringify(report, null, 2)}\n`;
  const markdown = `${renderMarkdown(report)}\n`;
  if (args.json) await safeWrite(args.json, json, args.overwrite);
  if (args.markdown) await safeWrite(args.markdown, markdown, args.overwrite);
  process.stdout.write(args.json || args.markdown ? `Athar: ${report.summary.status} — ${report.summary.passed}/${report.summary.total} contracts passed\n` : json);
  process.exitCode = report.summary.status === "pass" ? 0 : 1;
}

main().catch((error: unknown) => {
  if (error instanceof AtharError) {
    process.stderr.write(`athar: ${error.code}${error.path ? ` at ${error.path}` : ""}: ${error.message}\n`);
    process.exitCode = 2;
    return;
  }
  if (error instanceof SyntaxError) {
    process.stderr.write(`athar: INVALID_JSON: ${error.message}\n`);
    process.exitCode = 2;
    return;
  }
  process.stderr.write(`athar: UNEXPECTED: ${error instanceof Error ? error.message : "Unknown failure"}\n`);
  process.exitCode = 2;
});

void MAX_CASES;
