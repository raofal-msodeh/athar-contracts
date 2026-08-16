import { describe, expect, it } from "vitest";
import { normalizeWithTrace } from "../shared/athar";

describe("normalization properties", () => {
  it("is idempotent for the supported policies", () => {
    const values = ["أَحْمَد", "مـدرسة", "١٢٣", "بِسْمِ الله", "  نص\nعربي  "];
    const policies = ["strict", "search-safe", "discovery"] as const;
    for (const policy of policies) {
      for (const value of values) {
        const once = normalizeWithTrace(value, policy).normalized;
        expect(normalizeWithTrace(once, policy).normalized).toBe(once);
      }
    }
  });
});
