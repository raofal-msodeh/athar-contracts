# Product Thesis

## Identity

| Field | Decision |
|---|---|
| Name | **Athar Contracts** |
| CLI | `athar` |
| Package candidate | `athar-contracts` |
| Tagline | **Prove Arabic behavior before it regresses.** |
| One-line description | Offline-first behavior contracts for Arabic search, retrieval, and bilingual application boundaries. |
| Mission | Make Arabic behavior regressions visible, reviewable, and enforceable in normal engineering workflows. |
| Vision | A shared, version-controlled vocabulary for Arabic language behavior across search, RAG, and agent systems. |
| GitHub topics | `arabic-nlp`, `testing`, `regression-testing`, `search`, `rag`, `cli`, `typescript`, `bidi`, `unicode` |

Name availability was checked against GitHub and PyPI on 2026-08-16. No exact repository or PyPI package collision for `athar-contracts` was found. This is **PARTIALLY VERIFIED** only; availability can change before publication.

## Thesis

> **For teams shipping Arabic search, retrieval, and bilingual application flows who suffer from silent language-behavior regressions, Athar Contracts provides deterministic, offline-first contracts and reports. Unlike a general text normalizer, dataset scanner, or static linter, it proves observable behavior against policy-specific fixtures and can fail CI when that behavior changes.**

## User, job, and workflow

| Element | Definition |
|---|---|
| Core user | A backend, search, RAG, or QA engineer responsible for Arabic user inputs and language-sensitive behavior. |
| Primary job | Prevent a harmless-looking change in preprocessing, storage, indexing, or adapter code from silently changing what Arabic users can find or submit. |
| Core workflow | Define a policy → express examples as contracts → run locally or in CI → inspect per-case evidence → accept or reject a change. |
| Critical path | Load contract → validate schema → evaluate policy → compare expected versus actual behavior → emit deterministic JSON/Markdown → return meaningful exit code. |
| Killer capability | The report explains whether a failure is a raw mismatch, a policy-sensitive equivalence, or a rule violation, rather than merely returning a normalized string. |

## Product boundary

Athar is not an Arabic language model, a search engine, an auto-fixer, a dataset annotation tool, or a static code analyzer. It starts with deterministic Unicode- and policy-aware contracts. External engine adapters, retrieval metrics, and agent endpoint probes are later extensions, not hidden scope in the first release.

## Feature horizon

| Priority | Capability | Release intent |
|---|---|---|
| Must have | Versioned contract schema, policy-aware equivalence, direct invariant checks, CLI, JSON/Markdown reports, deterministic exit codes, browser demo, tests | Proof release |
| Should have | File globbing, JUnit/SARIF output, configuration file, policy presets, richer failure diagnostics | Next minor release |
| Could have | Elasticsearch/Meilisearch adapters, retrieval ranking assertions, pre-commit hook | Community-led extension |
| Future | Python SDK adapter to AraNorm, endpoint probing, corpus mutation testing, hosted history | Only after local demand is demonstrated |

## Competitive distinction

`majal` inspects Arabic datasets; `fasih` statically inspects Python pipelines; normalizers transform strings. Athar is the test layer between these tools and production behavior: it accepts an explicit policy and a stable fixture, then proves whether matching and guardrail expectations hold.
