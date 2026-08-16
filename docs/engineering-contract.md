# Engineering Contract

| Area | Non-negotiable contract | Proof mechanism |
|---|---|---|
| Reliability | Same validated fixture and policy produce the same sorted result and report. | Unit and integration snapshots; stable sorting. |
| Performance | The proof release handles a 1,000-case text contract without network calls or quadratic comparison across cases. | Local performance smoke script. |
| Security | No code execution, no dynamic imports from fixtures, no shell interpolation, no network access, no secrets. | Input validation, constrained file I/O, red-team checklist. |
| Compatibility | Node 22+ and modern browsers; UTF-8 JSON; explicit RTL rendering. | CLI integration test and browser demo inspection. |
| Maintainability | Pure domain functions, immutable result values, typed error hierarchy, one policy registry. | Type check, lint-equivalent checks, tests, architecture doc. |
| Observability | CLI emits structured JSON on demand and concise human diagnostics by default. | Report tests and exit-code tests. |

The proof release deliberately rejects implicit language policy. Every potentially lossy transform must be named in a policy. A failure report must preserve original input and state which rule contributed to the outcome.
