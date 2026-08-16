# ADR 0002: Keep Arabic matching policy explicit and versioned

**Status:** Accepted

## Context

Arabic orthographic normalization can be useful for search yet harmful for identity, legal, or semantic-sensitive tasks. Generic libraries often expose normalizers but cannot know the correct product behavior.

## Decision

Define named policy presets as typed data. A contract references a policy by name; the report names its active rules. The proof release includes `strict`, `search-safe`, and `discovery` presets.

## Alternatives

| Alternative | Rejected because |
|---|---|
| One global normalizer | Hides irreversible choices and creates false confidence. |
| Heuristic autodetection | Non-deterministic and hard to review. |
| Per-case custom code | Prevents portable fixtures and consistent reporting. |

## Consequences

Users must make a policy choice, which creates a small learning cost. In return, code review can see the behavioral contract and policy decision directly.
