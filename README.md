# Promptimizer

Promptimizer is an OpenAI-compatible router. You bring a provider key. For each chat request it classifies the work, picks a cheaper adequate model, checks the answer, and can reuse a cached result.

Production: [https://promptimizer.sreecharandesu.in](https://promptimizer.sreecharandesu.in)

Docs: [https://docs.promptimizer.site](https://docs.promptimizer.site)

Preview deployment: [https://hackathon-jeqkf1v4c-sreecharan-desus-projects.vercel.app](https://hackathon-jeqkf1v4c-sreecharan-desus-projects.vercel.app)

Branch preview: [https://hackathon-git-cursor-vercel-re-af58e6-sreecharan-desus-projects.vercel.app](https://hackathon-git-cursor-vercel-re-af58e6-sreecharan-desus-projects.vercel.app)

Preview URLs require Vercel Authentication. See [docs/DEPLOY.md](docs/DEPLOY.md) for the Vercel project, domains, and environment variables.

## Run

Needs Node.js 22.6 or newer. A first run does not need a hosted model key.

```bash
git clone https://github.com/sreecharan-desu/hack.promptimizer.git
cd hack.promptimizer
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

Open [http://localhost:3000](http://localhost:3000). Connect `http://127.0.0.1:8787/v1` with any non-empty key, or use **Try the demo fleet** in the console.

The FastAPI service is optional and is not the Vercel runtime:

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

More detail: [STRUCTURE.md](STRUCTURE.md), [docs/api.md](docs/api.md), [docs/DEPLOY.md](docs/DEPLOY.md).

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
