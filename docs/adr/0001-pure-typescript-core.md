# ADR 0001: Use a pure TypeScript core shared by CLI and browser demo

**Status:** Accepted

## Context

The product needs a real, inspectable proof of behavior and a public interactive surface, without adding a hosted backend or producing two separate behavior implementations.

## Decision

Place domain types, normalization policy, evaluation, validation, and rendering in `shared/athar`. The CLI invokes this module through Node and the React demo imports the same module through Vite.

## Alternatives

| Alternative | Rejected because |
|---|---|
| Python-only CLI | Strong alignment with AraNorm, but does not directly power the static interactive demo. |
| React-only demo | Risks becoming an impressive but non-reusable UI. |
| Full-stack service with database | Adds auth, persistence, network, and operations complexity without proving the core value. |

## Consequences

The first release is easy to run offline and test deterministically. A Python adapter remains a future integration, guided by AraNorm concepts under its MIT license, rather than duplicated prematurely.
