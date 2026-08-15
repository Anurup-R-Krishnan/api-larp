# API-LARP / APIGuard

APIGuard is an MCP server that connects OpenAPI changes to bounded evidence from consumer repositories. It performs deterministic contract analysis, gathers scoped source snippets, uses a language model only for ambiguous classifications, and records an explicit human release decision.

## MCP surface

Tools:

- `diff_api_spec`
- `discover_consumer_evidence`
- `assess_consumer_risk`
- `run_impact_assessment`
- `record_release_decision`

Resources:

- `apiguard://scenarios/{scenarioId}/specs/baseline`
- `apiguard://scenarios/{scenarioId}/specs/candidate`
- `apiguard://assessments/{assessmentId}`

It also provides the `review_api_release` prompt and an `api-impact-summary` widget.

## How it works

```mermaid
flowchart LR
  C[MCP client] --> S[NitroStack MCP server]
  S --> D[OpenAPI diff]
  D --> E[Snapshot or GitHub evidence]
  E --> R[Risk assessment]
  R --> H[Human release decision]
  S --> W[Impact summary widget]
```

Deterministic code parses OpenAPI, resolves local references, detects structural changes, filters irrelevant files, validates all model output, computes severity, and enforces assessment state transitions. The optional model receives bounded snippets and cannot approve a release or change the deterministic result.

## Supported contract changes

- Removed operation or parameter
- Parameter becoming required
- Required response property removal
- Optional property becoming required
- Property type change
- Enum narrowing
- Optional property addition
- Local `#/components/...` references in OpenAPI 3.0 JSON

YAML, OpenAPI 3.1, remote references, and complete polymorphic-schema compatibility are not supported.

## Run locally

Requirements: Node.js 20.18 or newer, npm 9 or newer, and NitroStudio for interactive MCP inspection.

```bash
git clone https://github.com/Anurup-R-Krishnan/api-larp.git
cd api-larp
cp .env.example .env
npm run install:all
npm run dev
```

Open the directory in NitroStudio as a Nitro project.

## Demo modes

Deterministic snapshot mode needs no GitHub or model credentials:

```bash
npm run demo
```

Use the bounded model classifier with the committed snapshot:

```bash
# Set USE_LLM=true and one provider key in .env
npm run demo:llm
```

Use live, allow-listed GitHub repositories:

```bash
# Configure a read-only token, owner, repository allow-list, and USE_LLM=true
npm run demo:live
```

Live mode is subject to network failures and rate limits. Snapshot mode is the reproducible path.

## Configuration

`.env.example` documents:

- NitroStack ports and fixture location
- snapshot versus live GitHub evidence
- repository allow-list and evidence limits
- OpenAI or Anthropic classifier selection
- model timeouts and snippet bounds
- demonstration actor identity
- deployed-service smoke-test URLs

Never commit `.env` or GitHub/model tokens. A fine-grained GitHub token should have read-only access to only the repositories being assessed.

## Verification

```bash
npm run typecheck
npm test
npm run widget:typecheck
npm run build
```

The offline domain suite can be run without NitroStack runtime dependencies:

```bash
npm run verify:offline
```

## Evidence snapshots

The committed scenario allows deterministic local use. To rebuild it from real public repositories:

```bash
# Configure GITHUB_TOKEN, DEMO_GITHUB_OWNER, and DEMO_GITHUB_REPOSITORIES
npm run snapshot:refresh
npm run verify:offline
```

The generated snapshot includes repository identity, commit SHA, query, line range, and content hash. See [docs/SNAPSHOT_REFRESH.md](docs/SNAPSHOT_REFRESH.md).

## Security boundaries

- Consumer source is treated as untrusted input.
- The model has no tools and its output is schema-validated.
- Invalid or unavailable model output becomes `REVIEW_REQUIRED`.
- Evidence collection is bounded by repository, request, match, and snippet limits.
- Release decisions are versioned and require a human action.
- APIGuard records a decision; it does not enforce branch protection or deployment policy.

## License

[MIT](LICENSE)
