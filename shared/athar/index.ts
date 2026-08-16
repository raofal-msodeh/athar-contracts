/**
 * Design contract: domain-only, deterministic evidence engine.
 * No file system, network, timers, or UI state may enter this module.
 */

export const CONTRACT_VERSION = 1 as const;
export const MAX_CASES = 1_000;
export const MAX_TEXT_LENGTH = 16_384;

export type PolicyName = "strict" | "search-safe" | "discovery";
export type InvariantName = "no-bidi-controls" | "western-numerals" | "utf8-safe";
export type ContractCase =
  | {
      id: string;
      kind: "equivalence";
      label?: string;
      policy: PolicyName;
      left: string;
      right: string;
      expected: boolean;
    }
  | {
      id: string;
      kind: "invariant";
      label?: string;
      invariant: InvariantName;
      value: string;
      expected: boolean;
    };

export type ContractFixture = {
  version: typeof CONTRACT_VERSION;
  title: string;
  cases: ContractCase[];
};

export type Transformation = {
  rule: string;
  before: string;
  after: string;
};

export type CaseResult = {
  id: string;
  label: string;
  kind: ContractCase["kind"];
  expected: boolean;
  actual: boolean;
  passed: boolean;
  explanation: string;
  left?: { original: string; normalized: string; transformations: Transformation[] };
  right?: { original: string; normalized: string; transformations: Transformation[] };
  invariant?: InvariantName;
  violations?: string[];
};

export type EvaluationReport = {
  version: typeof CONTRACT_VERSION;
  title: string;
  summary: { total: number; passed: number; failed: number; status: "pass" | "fail" };
  results: CaseResult[];
};

export class AtharError extends Error {
  constructor(
    readonly code: "INVALID_FIXTURE" | "LIMIT_EXCEEDED" | "UNKNOWN_POLICY",
    message: string,
    readonly path?: string,
  ) {
    super(message);
    this.name = "AtharError";
  }
}

type Policy = { name: PolicyName; rules: Array<(value: string) => [string, string]> };

const stripTashkeel = (value: string): [string, string] => ["strip-tashkeel", value.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")];
const stripTatweel = (value: string): [string, string] => ["strip-tatweel", value.replace(/ـ/g, "")];
const foldAlef = (value: string): [string, string] => ["fold-alef", value.replace(/[أإآٱ]/g, "ا")];
const foldAlefMaqsura = (value: string): [string, string] => ["fold-alef-maqsura", value.replace(/ى/g, "ي")];
const foldTaaMarbuta = (value: string): [string, string] => ["fold-taa-marbuta", value.replace(/ة/g, "ه")];
const westernizeNumerals = (value: string): [string, string] => ["westernize-arabic-numerals", value.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))];
const normalizeWhitespace = (value: string): [string, string] => ["normalize-whitespace", value.normalize("NFC").replace(/\s+/g, " ").trim()];

const POLICIES: Record<PolicyName, Policy> = {
  strict: { name: "strict", rules: [normalizeWhitespace] },
  "search-safe": { name: "search-safe", rules: [normalizeWhitespace, stripTashkeel, stripTatweel, foldAlef, foldAlefMaqsura, westernizeNumerals] },
  discovery: { name: "discovery", rules: [normalizeWhitespace, stripTashkeel, stripTatweel, foldAlef, foldAlefMaqsura, foldTaaMarbuta, westernizeNumerals] },
};

export const policyRules = (policy: PolicyName) => {
  const resolved = POLICIES[policy];
  if (!resolved) throw new AtharError("UNKNOWN_POLICY", `Unknown policy: ${policy}`);
  return resolved.rules.map((rule) => rule("")[0]);
};

export const normalizeWithTrace = (input: string, policy: PolicyName) => {
  const resolved = POLICIES[policy];
  if (!resolved) throw new AtharError("UNKNOWN_POLICY", `Unknown policy: ${policy}`);
  let value = input;
  const transformations: Transformation[] = [];
  for (const rule of resolved.rules) {
    const [name, next] = rule(value);
    if (next !== value) transformations.push({ rule: name, before: value, after: next });
    value = next;
  }
  return { original: input, normalized: value, transformations };
};

const BIDI_CONTROL = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g;
const ARABIC_INDIC_NUMERALS = /[٠-٩]/g;
const containsInvalidUnicode = (value: string) => /\uFFFD|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(value);

export const evaluateInvariant = (value: string, invariant: InvariantName) => {
  if (invariant === "no-bidi-controls") {
    const violations = Array.from(value.matchAll(BIDI_CONTROL)).map((match) => `Bidi control U+${match[0].codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0")}`);
    return { actual: violations.length === 0, violations };
  }
  if (invariant === "western-numerals") {
    const violations = Array.from(value.matchAll(ARABIC_INDIC_NUMERALS)).map((match) => `Arabic-Indic numeral ${match[0]}`);
    return { actual: violations.length === 0, violations };
  }
  const invalid = containsInvalidUnicode(value);
  return { actual: !invalid, violations: invalid ? ["Replacement or unpaired surrogate code unit"] : [] };
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === "string";
const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";
const isPolicy = (value: unknown): value is PolicyName => value === "strict" || value === "search-safe" || value === "discovery";
const isInvariant = (value: unknown): value is InvariantName => value === "no-bidi-controls" || value === "western-numerals" || value === "utf8-safe";

const validateText = (value: unknown, path: string) => {
  if (!isString(value)) throw new AtharError("INVALID_FIXTURE", "Expected a string", path);
  if (value.length > MAX_TEXT_LENGTH) throw new AtharError("LIMIT_EXCEEDED", `Text exceeds ${MAX_TEXT_LENGTH} characters`, path);
  return value;
};

export const validateFixture = (input: unknown): ContractFixture => {
  if (!isRecord(input)) throw new AtharError("INVALID_FIXTURE", "Fixture must be a JSON object", "$");
  if (input.version !== CONTRACT_VERSION) throw new AtharError("INVALID_FIXTURE", `Fixture version must be ${CONTRACT_VERSION}`, "$.version");
  const title = validateText(input.title, "$.title");
  if (!Array.isArray(input.cases)) throw new AtharError("INVALID_FIXTURE", "cases must be an array", "$.cases");
  if (input.cases.length > MAX_CASES) throw new AtharError("LIMIT_EXCEEDED", `cases exceeds ${MAX_CASES}`, "$.cases");
  const seen = new Set<string>();
  const cases = input.cases.map((raw, index): ContractCase => {
    const path = `$.cases[${index}]`;
    if (!isRecord(raw)) throw new AtharError("INVALID_FIXTURE", "Case must be an object", path);
    const id = validateText(raw.id, `${path}.id`);
    if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(id)) throw new AtharError("INVALID_FIXTURE", "id must be kebab-case", `${path}.id`);
    if (seen.has(id)) throw new AtharError("INVALID_FIXTURE", "id must be unique", `${path}.id`);
    seen.add(id);
    const label = raw.label === undefined ? undefined : validateText(raw.label, `${path}.label`);
    if (!isBoolean(raw.expected)) throw new AtharError("INVALID_FIXTURE", "expected must be boolean", `${path}.expected`);
    if (raw.kind === "equivalence") {
      if (!isPolicy(raw.policy)) throw new AtharError("INVALID_FIXTURE", "Unknown policy", `${path}.policy`);
      return { id, kind: "equivalence", label, policy: raw.policy, left: validateText(raw.left, `${path}.left`), right: validateText(raw.right, `${path}.right`), expected: raw.expected };
    }
    if (raw.kind === "invariant") {
      if (!isInvariant(raw.invariant)) throw new AtharError("INVALID_FIXTURE", "Unknown invariant", `${path}.invariant`);
      return { id, kind: "invariant", label, invariant: raw.invariant, value: validateText(raw.value, `${path}.value`), expected: raw.expected };
    }
    throw new AtharError("INVALID_FIXTURE", "kind must be equivalence or invariant", `${path}.kind`);
  });
  return { version: CONTRACT_VERSION, title, cases };
};

const evaluateCase = (test: ContractCase): CaseResult => {
  if (test.kind === "equivalence") {
    const left = normalizeWithTrace(test.left, test.policy);
    const right = normalizeWithTrace(test.right, test.policy);
    const actual = left.normalized === right.normalized;
    const passed = actual === test.expected;
    return {
      id: test.id,
      label: test.label ?? `Equivalence under ${test.policy}`,
      kind: test.kind,
      expected: test.expected,
      actual,
      passed,
      left,
      right,
      explanation: actual
        ? `Inputs match after the ${test.policy} policy.`
        : `Inputs remain distinct after the ${test.policy} policy.`,
    };
  }
  const outcome = evaluateInvariant(test.value, test.invariant);
  const passed = outcome.actual === test.expected;
  return {
    id: test.id,
    label: test.label ?? test.invariant,
    kind: test.kind,
    expected: test.expected,
    actual: outcome.actual,
    passed,
    invariant: test.invariant,
    violations: outcome.violations,
    explanation: outcome.actual ? `${test.invariant} holds.` : `${test.invariant} is violated.`,
  };
};

export const evaluateFixture = (input: unknown): EvaluationReport => {
  const fixture = validateFixture(input);
  const results = fixture.cases.map(evaluateCase).sort((a, b) => a.id.localeCompare(b.id));
  const passed = results.filter((result) => result.passed).length;
  return {
    version: CONTRACT_VERSION,
    title: fixture.title,
    summary: { total: results.length, passed, failed: results.length - passed, status: passed === results.length ? "pass" : "fail" },
    results,
  };
};

const statusLabel = (value: boolean) => (value ? "PASS" : "FAIL");
const escapeMarkdown = (value: string) => value.replaceAll("|", "\\|").replaceAll("\n", " ");

export const renderMarkdown = (report: EvaluationReport) => {
  const rows = report.results.map((result) => `| \`${result.id}\` | ${escapeMarkdown(result.label)} | ${statusLabel(result.passed)} | ${result.expected} | ${result.actual} | ${escapeMarkdown(result.explanation)} |`);
  return [
    `# Athar report — ${report.title}`,
    "",
    `**Status:** ${statusLabel(report.summary.status === "pass")} · ${report.summary.passed}/${report.summary.total} contracts passed`,
    "",
    "| Contract | Label | Status | Expected | Actual | Evidence |",
    "|---|---|---|---:|---:|---|",
    ...rows,
    "",
    "Generated locally by Athar Contracts. No network calls are made by the evaluator.",
  ].join("\n");
};

export const SAMPLE_FIXTURE: ContractFixture = {
  version: CONTRACT_VERSION,
  title: "Arabic discovery search contract",
  cases: [
    { id: "alef-variants-match", kind: "equivalence", label: "Alef variants match in discovery", policy: "discovery", left: "أحمد", right: "احمد", expected: true },
    { id: "diacritics-match", kind: "equivalence", label: "Diacritics are ignored for search", policy: "search-safe", left: "بِسْم", right: "بسم", expected: true },
    { id: "taa-marbuta-is-cautious", kind: "equivalence", label: "Search-safe preserves ة versus ه", policy: "search-safe", left: "مدرسة", right: "مدرسه", expected: false },
    { id: "taa-marbuta-discovery", kind: "equivalence", label: "Discovery policy can fold ة to ه", policy: "discovery", left: "مدرسة", right: "مدرسه", expected: true },
    { id: "reject-bidi-override", kind: "invariant", label: "Reject a hidden RTL override", invariant: "no-bidi-controls", value: "طلب\u202E123", expected: false },
    { id: "westernize-before-indexing", kind: "invariant", label: "Require Western numerals in index key", invariant: "western-numerals", value: "invoice-2026", expected: true },
  ],
};
