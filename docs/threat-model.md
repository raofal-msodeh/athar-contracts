# Threat Model

## Assets

The assets are contract fixtures (which can contain sensitive text), report outputs, behavior-policy decisions, CI integrity, and the maintainer's workstation filesystem.

## Threats and mitigations

| Threat | Attack surface | Mitigation | Residual risk |
|---|---|---|---|
| Malicious fixture causes code execution | JSON strings and case fields | Parse data only; no `eval`, subprocess, dynamic import, template execution, or shell command construction | Bugs in dependencies; dependencies remain minimal |
| Path traversal or overwrite | CLI input/output arguments | Resolve explicit paths; refuse directories; do not overwrite by default; never accept output path from fixture | User can intentionally select a sensitive path; standard local CLI trust model |
| Memory/CPU exhaustion | Huge arrays or pathological text | File-size, case-count, and text-length limits; linear per-case processing | Users can raise future limits only knowingly |
| Sensitive text leakage | Demo and CLI reports | Offline-first, no telemetry, no network, no logs beyond requested output | Local screen/file access remains user responsibility |
| Policy confusion leading to false matches | Policy selection | Explicit named policies, report rule list, strict default, tests for lossy rules | Teams may choose an unsuitable policy; product explains but cannot decide domain semantics |
| Supply-chain compromise | Node dependencies and CI | Minimal dependencies, lockfile, Dependabot configuration, review policy, no runtime download | Ecosystem vulnerability disclosure cadence |

## Security stance

Athar fails closed on malformed input and configuration. It never claims an input is safe merely because a normalizer changed it. It exposes the original text in reports only because the user supplied it locally; a future hosted mode requires a separate privacy and retention ADR.
