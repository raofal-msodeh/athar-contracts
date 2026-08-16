# Security Policy

## Supported version

Only the latest `main` branch and the most recent tagged release are supported during this early project stage.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for a suspected vulnerability. Report it privately through the repository security advisory flow, or contact the maintainer through the contact method listed on the GitHub profile. Include a minimal reproduction, affected version or commit, impact assessment, and any suggested mitigation.

The maintainer will acknowledge a well-formed report within seven calendar days when possible, triage it, and coordinate a fix before public disclosure. No response-time or bounty commitment is implied.

## Scope

The proof release has no hosted service, authentication, network API, telemetry, or database. Security-sensitive surfaces are therefore local fixture parsing, explicit filesystem input/output paths, dependency integrity, and report content. See [`docs/threat-model.md`](docs/threat-model.md) for the current threat model.
