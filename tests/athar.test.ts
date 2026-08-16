import { describe, expect, it } from "vitest";
import { AtharError, SAMPLE_FIXTURE, evaluateFixture, normalizeWithTrace, validateFixture } from "../shared/athar";

describe("Athar policy evaluation", () => {
  it("keeps taa marbuta distinct in search-safe and folds it in discovery", () => {
    expect(normalizeWithTrace("مدرسة", "search-safe").normalized).not.toBe(normalizeWithTrace("مدرسه", "search-safe").normalized);
    expect(normalizeWithTrace("مدرسة", "discovery").normalized).toBe(normalizeWithTrace("مدرسه", "discovery").normalized);
  });

  it("reports transformation evidence without mutating source text", () => {
    const output = normalizeWithTrace("أَحمد", "search-safe");
    expect(output.original).toBe("أَحمد");
    expect(output.normalized).toBe("احمد");
    expect(output.transformations.map((entry) => entry.rule)).toContain("strip-tashkeel");
  });

  it("flags bidi controls as an invariant failure", () => {
    const report = evaluateFixture({ version: 1, title: "x", cases: [{ id: "hidden-rtl", kind: "invariant", invariant: "no-bidi-controls", value: "a\u202Eb", expected: true }] });
    expect(report.summary.status).toBe("fail");
    expect(report.results[0].violations?.[0]).toContain("U+202E");
  });

  it("runs the documented sample deterministically", () => {
    const first = evaluateFixture(SAMPLE_FIXTURE);
    const second = evaluateFixture(SAMPLE_FIXTURE);
    expect(first).toEqual(second);
    expect(first.summary).toEqual({ total: 6, passed: 6, failed: 0, status: "pass" });
  });
});

describe("Athar validation", () => {
  it("rejects duplicate identifiers", () => {
    expect(() => validateFixture({ version: 1, title: "x", cases: [
      { id: "same-id", kind: "invariant", invariant: "utf8-safe", value: "ok", expected: true },
      { id: "same-id", kind: "invariant", invariant: "utf8-safe", value: "ok", expected: true },
    ] })).toThrow(AtharError);
  });

  it("rejects a non-contract fixture", () => {
    expect(() => validateFixture({ version: 1, title: "x", cases: [{ id: "bad-policy", kind: "equivalence", policy: "guess", left: "a", right: "a", expected: true }] })).toThrow("Unknown policy");
  });
});
