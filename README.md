# promptimizer

[![ci](https://github.com/sreecharan-desu/promptimizer/actions/workflows/ci.yml/badge.svg)](https://github.com/sreecharan-desu/promptimizer/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/promptimizer.svg?color=cb3837)](https://www.npmjs.com/package/promptimizer)
[![license: mit](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

An OpenAI-compatible gateway that sits in front of your own provider key. For each chat request it classifies difficulty, sends the request to the cheapest model that is expected to answer it well, checks the answer, escalates to a stronger model if the check fails, and caches results so repeated prompts skip the upstream call.

It is a router, not a model vendor: you bring the key (BYOK) and any OpenAI-compatible `/v1` endpoint.

**Live:** [promptimizer.site](https://www.promptimizer.site) · **Docs:** [docs.promptimizer.site](https://docs.promptimizer.site)

![Routing hero](apps/web/public/hero-routing.png)

## How a request flows

1. **Connect.** The client supplies a provider (or custom `base_url`) and an API key. The gateway lists the provider's models, prices them, and assigns each a tier: `economy`, `standard` or `frontier`. The key is encrypted at rest in the session store.
2. **Classify.** Transparent text features produce a complexity score from 1 to 5 and an estimated probability that a small model answers well.
3. **Requirements.** Tool use, vision, structured output and context size are derived from the request body so incompatible models are excluded.
4. **Route.** With benchmark quality profiles available, the cheapest model that satisfies the requirements and `MIN_QUALITY` is chosen. Without profiles, a labelled heuristic (`bootstrap_heuristic`) picks by tier.
5. **Cache.** Exact message+model matches are replayed by SHA-256 key. An optional semantic cache (embeddings plus Qdrant or Redis) can replay or seed near-duplicate prompts.
6. **Guard.** A quality gate (deterministic checks, optional self-consistency, optional judge model) scores the answer. A failing answer escalates through the next tier and is never cached. Escalation cost is billed to the ledger.
7. **Ledger.** Each response carries a `promptimizer` block (model, tier, complexity, cache hit, escalation) and a `usage.cost` block comparing actual spend with the baseline model.

More detail: [`docs/architecture.md`](docs/architecture.md), [`docs/optimizer.md`](docs/optimizer.md), [`STRUCTURE.md`](STRUCTURE.md).

## Repository layout

```text
apps/web         Next.js 15: console, portal, auth, and the production /api/v1 gateway
apps/api         FastAPI gateway with the same routing core (self-host / Compose)
apps/docs        Mintlify docs source
packages/sdk     npm package `promptimizer` (classifier + client)
packages/cli     `promptimizer` CLI
benchmarks/      k6 scripts and dated local results
```

## API usage

The FastAPI service uses a session id returned by `connect`. It is accepted as `X-Promptimizer-Session` or as `Authorization: Bearer sess_...`.

```bash
# 1. connect a provider key
curl -s localhost:8000/v1/providers/connect \
  -H 'content-type: application/json' \
  -d '{"provider":"groq","api_key":"<your-provider-key>"}'
# -> {"session_id":"sess_...","models":[...],"baseline_model":"..."}

# 2. chat (model "auto" lets the router choose)
curl -s localhost:8000/v1/chat/completions \
  -H 'content-type: application/json' \
  -H 'x-promptimizer-session: sess_...' \
  -d '{"model":"auto","messages":[{"role":"user","content":"What is 17 * 24?"}]}'

# 3. classify without a session
curl -s localhost:8000/v1/classify \
  -H 'content-type: application/json' \
  -d '{"prompt":"Summarise the plot of Hamlet in one line."}'
```

Other routes: `GET /v1/models`, `PATCH /v1/models` (tier overrides, model selection, baseline), `GET /v1/analytics`, `GET /v1/savings`, `POST /v1/benchmark/run`, `DELETE /v1/session`. Request bodies are validated (`messages` 1–256 items, `level_override` 1–5, `temperature` 0–2, `max_tokens` ≥ 1) and invalid input returns `422`. Upstream failures keep the provider's status code; timeouts map to `504` and unreachable or non-JSON providers to `502`. Provider URLs must be public `https` hosts.

The CLI and SDK:

```bash
npx promptimizer login --key <your-promptimizer-key>
npx promptimizer chat "What is 17 * 24?"
```

Full reference: [`docs/api.md`](docs/api.md) and [`docs/sdk.md`](docs/sdk.md).

## Local setup

Requires Node 22.6+ (`.nvmrc`) and Python 3.12+ for the FastAPI service.

```bash
cp .env.example .env     # fill in only what you need
npm install
npm run dev:web          # http://localhost:3000, connect a provider key in /console
```

FastAPI service:

```bash
cd apps/api
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]"
.venv/bin/uvicorn app.main:app --reload --port 8000
```

Set `PROMPTIMIZER_API_URL=http://localhost:8000` on the web process to proxy to FastAPI, or run everything with `docker compose up --build`.

### Environment variables

[`.env.example`](.env.example) documents every variable. The ones that matter for a first run:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres for accounts (web app) |
| `AUTH_SECRET`, `ENCRYPTION_KEY` | Session signing and encryption of stored provider keys |
| `SESSION_SECRET` | FastAPI session-key derivation. Must be changed when `APP_ENV=production` |
| `WEB_ORIGIN` | Allowed CORS origin(s), comma-separated |
| `CACHE_BACKEND`, `REDIS_URL` | `memory` (default) or `redis` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Redis on Vercel |
| `MIN_QUALITY`, `QUALITY_GUARD` | Routing floor and the escalation gate |
| `SEMANTIC_CACHE`, `QDRANT_URL`, `EMBEDDING_*` | Optional semantic cache |

Provider keys are supplied by users at connect time. `*_API_KEY` entries in `.env.example` are optional server-side defaults.

## Tests

The FastAPI tests mock the upstream provider and Qdrant, so no network or API keys are needed.

```bash
cd apps/api && .venv/bin/ruff check app tests && .venv/bin/pytest -q
npm run lint && npm run typecheck
npm test                 # sdk + web unit tests
```

CI (`.github/workflows/ci.yml`) runs the same commands on every pull request and on `main`, plus a production build of the web app.

Local k6 router-overhead numbers are in [`benchmarks/`](benchmarks/) and measure the gateway on one machine, not provider latency. Reproduce with [`benchmarks/run.sh`](benchmarks/run.sh).

## Deployment

- **Vercel:** `apps/web` is the production gateway (see `vercel.json`). Set the variables above in the project settings. Use Upstash Redis for the cache and Postgres for accounts.
- **Docker Compose:** `docker compose up --build` starts the web app, FastAPI, Redis and Qdrant.
- **FastAPI limits:** sessions, the exact cache and rate limits are in-memory unless `CACHE_BACKEND=redis`. The in-memory rate limiter keys on the socket peer address, so put it behind a proxy that you configure deliberately and do not trust `X-Forwarded-For` blindly.
- **npm:** pushes to `main` that touch `packages/sdk` or `packages/cli` run the publish workflow, which needs `NPM_TOKEN` set as a repository secret.

## License

[MIT](LICENSE)
