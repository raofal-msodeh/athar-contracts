# Athar Contracts

> **Prove Arabic behavior before it regresses.**

Athar Contracts is an **offline-first, deterministic regression harness** for Arabic search, retrieval, and bilingual application boundaries. Instead of hiding language decisions inside a general normalizer, it makes the matching policy, contract fixture, transformation trace, and expected result reviewable in source control.

Arabic search failures commonly occur when diacritics, alef variants, final ya, numerals, or ta marbuta are handled differently in an index and a query path. Existing reports show that some normalizations work for a given engine while others remain concrete failure cases; that is why Athar asserts **task-specific behavior**, not a universal notion of equivalence.[1] [2]

## Why this exists

| Tool type | What it does well | What Athar adds |
|---|---|---|
| Normalizer | Transforms Arabic text | States whether a transform is allowed for a particular workflow, and proves its observable effect. |
| Dataset inspector | Finds quality patterns in corpora | Locks regression fixtures into a small, reviewable CI contract. |
| Static linter | Flags implementation risks in source code | Tests the runtime-facing behavior of a policy and its examples. |
| RAG benchmark | Compares complete systems and metrics | Gives teams a low-cost boundary test before broad evaluation. |

The project responds to direct search-engine and developer reports around Arabic diacritics, hamza/alef forms, and `ة/ه`; it deliberately does **not** attempt to replace established Arabic cleaners, dataset inspectors, static linters, or broad RAG benchmarks.[1] [2] [3] [4]

## What the proof release ships

| Capability | Status |
|---|---|
| Versioned JSON fixture validation | Available |
| Policy-aware equivalence contracts | Available |
| Bidi-control, numeral, and UTF-8 safety invariants | Available |
| Transformation evidence | Available |
| Deterministic JSON and Markdown reports | Available |
| Meaningful CLI exit codes | Available |
| Interactive browser evidence lab using the same engine | Available |
| Live search-engine adapters and retrieval metrics | Planned, not claimed |

## Install and run

Athar currently runs directly from this repository with **Node 22+** and pnpm.

```bash
git clone https://github.com/raofal-msodeh/athar-contracts.git
cd athar-contracts
pnpm install --frozen-lockfile

pnpm athar run examples/discovery-search.contract.json \
  --json artifacts/report.json \
  --markdown artifacts/report.md
```

Exit status is part of the public contract:

| Code | Meaning |
|---:|---|
| `0` | All behavior contracts passed. |
| `1` | A validated contract observed a behavior regression. |
| `2` | The fixture, options, path, size limit, or JSON syntax was invalid. |

## A tiny contract

```json
{
  "version": 1,
  "title": "Arabic discovery search contract",
  "cases": [
    {
      "id": "alef-variants-match",
      "kind": "equivalence",
      "policy": "discovery",
      "left": "أحمد",
      "right": "احمد",
      "expected": true
    },
    {
      "id": "taa-marbuta-is-cautious",
      "kind": "equivalence",
      "policy": "search-safe",
      "left": "مدرسة",
      "right": "مدرسه",
      "expected": false
    }
  ]
}
```

The second case is intentional: whether `ة` and `ه` should match is a product decision. Use `search-safe` when preserving that distinction matters, or `discovery` when broader recall is the clearly reviewed requirement.

## Policies

| Policy | Rules | Use when |
|---|---|---|
| `strict` | NFC and whitespace only | Identity-sensitive or semantics-sensitive boundaries. |
| `search-safe` | Strict + diacritics, tatweel, alef, alef maqsura, Arabic-Indic numeral folding | Conservative discovery search. |
| `discovery` | Search-safe + ta marbuta folding | Broad recall where the semantic trade-off is explicit and reviewed. |

No preset is universally safe. Commit the policy with the fixture, then let review discuss the behavior rather than infer it from a utility call.

## Architecture and security

The domain engine is pure TypeScript shared by the CLI and the browser demo. There is no database, API, telemetry, auth system, model runtime, or network request in the proof release. Fixtures are treated as untrusted JSON: IDs, shapes, text length, case count, and policy names are validated before evaluation. See the [architecture](docs/architecture.md), [failure matrix](docs/failure-matrix.md), and [threat model](docs/threat-model.md).

## Quality gates

```bash
pnpm check
pnpm test
pnpm build
pnpm verify
```

The current suite includes domain-unit tests, a property-style idempotence test, malformed-fixture tests, a bounded performance smoke test, and a black-box CLI test that writes real JSON and Markdown artifacts. [`docs/ci-workflow.yml.example`](docs/ci-workflow.yml.example) contains the reviewed GitHub Actions workflow that runs the same verification command on pushes and pull requests; copy it to `.github/workflows/ci.yml` after granting the repository token workflow-write permission.

## Project status and roadmap

This is a **proof release** designed to validate a narrow workflow: policy-bound Arabic behavior tests that a team can run locally and in CI. It is not yet a claim of live Elasticsearch/Meilisearch compatibility, retrieval ranking evaluation, or production endpoint monitoring. The next work is earned only after users validate the current contract/report flow.

See [`docs/product-thesis.md`](docs/product-thesis.md), [`docs/build-plan.md`](docs/build-plan.md), and [`CHANGELOG.md`](CHANGELOG.md) for scope and sequencing.

## Contributing and security

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing a policy or a fixture. Report vulnerabilities privately under [SECURITY.md](SECURITY.md); do not open public issues for security reports. This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).

## Attribution

Athar is an original behavior-contract engine. Its problem framing and future Python adapter considerations draw on the MIT-licensed AraNorm project; **no AraNorm source code is included in this proof release**. See [NOTICE](NOTICE).

## References

[1] [Organic Maps, “Arabic search does not work properly”, issue #10483](https://github.com/organicmaps/organicmaps/issues/10483)  
[2] [Nominatim, “Arabic Search Diacritics and character Normalization”, issue #3718](https://github.com/osm-search/Nominatim/issues/3718)  
[3] [Stack Overflow, “How to perform search on Arabic text in Java?”](https://stackoverflow.com/questions/20757780/how-to-perform-search-on-arabic-text-in-java)  
[4] [Arabic RAG Evaluation: A comprehensive analysis](https://arxiv.org/html/2506.06339v1)
