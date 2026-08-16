# ADR 0003: Make the proof release offline-first and network-free

**Status:** Accepted

## Context

Language fixtures can contain sensitive user queries, documents, and agent payloads. The selected capability can be evaluated deterministically without an external model or API.

## Decision

No network calls, telemetry, authentication, database, or third-party model are allowed in the first release. The CLI and demo run locally.

## Alternatives

| Alternative | Rejected because |
|---|---|
| Hosted dashboard | Requires identity, storage, and retention decisions before value is proved. |
| LLM-based evaluator | Adds non-determinism, cost, privacy concerns, and an opaque correctness layer. |
| Remote engine adapter | Useful later, but complicates failure modes and security. |

## Consequences

The project cannot directly assert a live production index in this release. It can prove behavior for captured fixtures, which is safer and enough to validate the workflow.
