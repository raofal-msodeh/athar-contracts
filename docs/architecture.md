# Architecture

## Smallest architecture that solves the proof problem

Athar uses a **pure TypeScript domain engine** shared by a Node CLI and a browser demo. No database, network service, queue, user account, model runtime, or cloud dependency is present in the proof release. The engine takes data in and returns data out; file and browser interaction remain at the edges.

```mermaid
flowchart LR
    C[Contract fixture JSON] --> V[Schema validator]
    P[Policy JSON] --> V
    V --> E[Pure evaluator]
    E --> N[Normalization & invariants]
    N --> R[Contract result set]
    R --> J[Deterministic JSON]
    R --> M[Markdown report]
    R --> X[Exit-code decision]
    E --> D[React demo]
    J --> CI[CI / pull request]
```

## Module boundaries

| Module | Responsibility | Does not do |
|---|---|---|
| `shared/athar` | Contract types, policy semantics, evaluation, report rendering, validation | Read local files, call APIs, mutate user input |
| `tools/athar.ts` | Parse command arguments, read one contract file, write reports, map failures to exit status | Embed language policy logic |
| `client` | Let users edit a sample contract and inspect real results in-browser | Invent demo-only behavior |
| `tests` | Verify unit, integration, regression, and property expectations | Depend on network or local absolute paths |

## Data model

Each contract carries a stable identifier, a kind, an expected outcome, and the smallest input data needed to reproduce the behavior. Policy rules remain explicit because some Arabic equivalences are task-sensitive. For example, collapsing `ة` and `ه` may be acceptable for a discovery search policy but dangerous for an identity or legal-text policy.

```ts
type ContractCase =
  | { id: string; kind: "equivalence"; left: string; right: string; expected: boolean; policy: PolicyName }
  | { id: string; kind: "invariant"; value: string; invariant: "no-bidi-controls" | "western-numerals" | "utf8-safe"; expected: boolean };
```

## Trust boundaries

The contract fixture is untrusted input even when it comes from version control. The CLI reads only a user-supplied JSON file, validates size and shape, never executes values, and writes outputs only to explicit paths. The browser demo processes the sample and user edits in memory; it does not upload data.
