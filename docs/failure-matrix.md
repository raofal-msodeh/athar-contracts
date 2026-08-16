# Failure Matrix

| Failure | Detect | Handle | Recover | Report |
|---|---|---|---|---|
| Missing input path | CLI argument validation | Exit code 2; no write | User supplies a path | Usage line and error code |
| Invalid JSON | Parse failure with location when available | Exit code 2; no partial report | Fix fixture | Concise parse diagnostic |
| Wrong schema | Type validation | Exit code 2; no evaluation | Fix only invalid cases | Field path and expected shape |
| Oversized fixture | Byte-size limit before parse | Exit code 2 | Split fixture or raise documented limit later | Actual size and limit |
| Unknown policy | Registry lookup | Mark configuration error | Use named preset | Case ID and policy name |
| Malformed Unicode / control characters | Invariant evaluation | Fail the relevant case, not the entire process | Sanitize upstream or use a policy decision | Code points and rule |
| Expected regression | Result aggregation | Exit code 1 | Update code or consciously update contract | Markdown and JSON evidence |
| Output path conflict | Explicit file write check | Refuse unless overwrite flag | Choose a new path | Clear path diagnostic |
| Network/API/database/rate/auth failure | Not applicable in proof release | No network capability exists | Not applicable | Declared out of scope |
| Resource exhaustion | Contract case and text length caps | Stop before unbounded work | Split or trim fixture | Limit-specific error |
