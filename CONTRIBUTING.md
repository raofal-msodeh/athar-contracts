# Contributing to Athar Contracts

Thank you for helping make Arabic behavior explicit and reviewable. Contributions are most valuable when they add a minimal, reproducible fixture rather than a broad claim about Arabic text.

## Local workflow

Use Node 22+ and pnpm. Install dependencies with `pnpm install --frozen-lockfile`, then run `pnpm verify` before opening a pull request. The command performs a type check, all tests, and a production build.

## Policy proposals

Every change to a policy must include a concise rationale, a passing example, a counterexample, and an explanation of the task boundary. Do not add a lossy transformation merely because it improves recall for one corpus. A policy must state who accepts the semantic trade-off and where it is intended to run.

## Fixture proposals

Fixtures must contain synthetic, public, or permissioned text only. Keep each case small, give it a stable kebab-case ID, and make `expected` express observed product behavior. Never include credentials, production queries, personal data, or scraped private content.

## Pull requests

Prefer one behavior change per pull request. Include the command you ran, a short before/after report excerpt, tests for both the desired path and a meaningful counterexample, and documentation when the public schema or policy semantics change.

## Development principles

The shared engine stays pure and deterministic. File access belongs in the CLI boundary; interface state belongs in the frontend. Network calls, dynamic code execution, hidden policy changes, and silent auto-fixes are outside the proof-release scope.
