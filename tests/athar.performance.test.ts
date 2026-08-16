import { describe, expect, it } from "vitest";
import { evaluateFixture } from "../shared/athar";

describe("performance smoke", () => {
  it("evaluates the documented 1,000-case maximum without network or cross-case work", () => {
    const fixture = {
      version: 1 as const,
      title: "bounded performance fixture",
      cases: Array.from({ length: 1_000 }, (_, index) => ({
        id: `case-${index}`,
        kind: "equivalence" as const,
        policy: "search-safe" as const,
        left: "أَحمد ١٢٣",
        right: "احمد 123",
        expected: true,
      })),
    };
    const started = performance.now();
    const report = evaluateFixture(fixture);
    const elapsed = performance.now() - started;
    expect(report.summary).toEqual({ total: 1_000, passed: 1_000, failed: 0, status: "pass" });
    expect(elapsed).toBeLessThan(1_500);
  });
});
