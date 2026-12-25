# Promptimizer

Promptimizer is an OpenAI-compatible router. You bring a provider key. For each chat request it picks a model, checks the answer, and can reuse a cached result. This is a college project.

Live: [promptimizer.site](https://www.promptimizer.site) · Docs: [docs.promptimizer.site](https://docs.promptimizer.site)

## Run

Needs Node.js 22.6 or newer. A first run does not need a hosted model key.

```bash
git clone https://github.com/sreecharan-desu/promptimizer.git
cd promptimizer
cp .env.example .env
npm ci
```

In one terminal, start the local fake provider:

```bash
node scripts/fake-provider.mjs
```

In another terminal, start the gateway:

```bash
ALLOW_ANON_CONNECT=1 QUALITY_GUARD=false npm run dev:web
```

Open [http://localhost:3000](http://localhost:3000). Connect `http://127.0.0.1:8787/v1` with any non-empty key. The fake provider ignores the key.

The FastAPI service is optional:

```bash
cd apps/api
python3 -m venv .venv && .venv/bin/pip install -e ".[dev]"
.venv/bin/uvicorn app.main:app --reload --port 8000
```

## Layout

```
apps/web       console and the production gateway
apps/api       FastAPI gateway for local or Compose use
apps/docs      documentation site
packages/sdk   npm package
packages/cli   command-line client
```

More detail: [STRUCTURE.md](STRUCTURE.md), [docs/api.md](docs/api.md).

## Test

```bash
cd apps/api && .venv/bin/ruff check app tests && .venv/bin/pytest -q
npm run lint
npm run typecheck
npm test
npm run build
```

## License

[MIT](LICENSE)
