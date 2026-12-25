# Contributing to Promptimizer

Thanks for helping improve Promptimizer.

## Reporting bugs and ideas

Open an issue with a short description, the command you ran, and what you expected. For gateway bugs, include the request path and whether you used the Next.js `/api/v1` app or the FastAPI twin. Do not paste live provider keys.

## Development setup

Needs Node 22.6+ (see `.nvmrc`) and Python 3.12+ for the FastAPI service.

```sh
git clone https://github.com/sreecharan-desu/hack.promptimizer.git
cd hack.promptimizer
cp .env.example .env
npm ci
cd apps/api && python3 -m venv .venv && .venv/bin/pip install -e ".[dev]" && cd ../..
```

Local run with the bundled fake provider (no production secrets, no hosted model APIs):

```sh
# terminal 1 — OpenAI-compatible fake provider on 127.0.0.1:8787
node scripts/fake-provider.mjs

# terminal 2 — Next.js gateway
ALLOW_ANON_CONNECT=1 npm run dev:web
```

Then connect `http://127.0.0.1:8787/v1` as described in the README.

FastAPI tests mock the upstream, so they do not need the fake provider process:

```sh
cd apps/api
.venv/bin/uvicorn app.main:app --reload --port 8000
```

## Testing

From the repository root, after the setup above:

```sh
cd apps/api && .venv/bin/ruff check app tests && .venv/bin/pytest -q && cd ../..
npm run lint
npm run typecheck
npm test
npm run build
```

`npm test` builds the SDK, then runs SDK, web, and CLI tests. The web tests start a fake in-process provider; they do not call hosted gateways.

## Pull requests

- Keep changes focused, and describe what you changed and how you tested it.
- Match the existing TypeScript and Python style. Do not add a second component library.
- Leave auth and SSRF checks in place. Provider URLs in production must stay public HTTPS hosts.
- Run the lint, typecheck, test, and build commands above before opening the pull request.
- Do not commit `.env` files, API keys, or npm tokens.

By contributing, you agree that your contributions are licensed under the MIT License.
