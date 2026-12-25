# Deploy Promptimizer on Vercel

The production runtime is the Next.js app in `apps/web`. It serves the marketing pages, console, docs routes, and `/api/v1`. The FastAPI service in `apps/api` is for local or Compose use. It is not a Vercel Function.

## Current hosts

| Host | What it serves |
| --- | --- |
| [https://promptimizer.sreecharandesu.in](https://promptimizer.sreecharandesu.in) | This app |
| [https://docs.promptimizer.site](https://docs.promptimizer.site) | Docs on the same Vercel project |
| [https://docs-promptimizer.sreecharandesu.in](https://docs-promptimizer.sreecharandesu.in) | Docs mirror |
| [https://www.promptimizer.site](https://www.promptimizer.site) | Parked Namecheap lander. Not this app |
| [https://promptimizer.site](https://promptimizer.site) | Same parked lander |
| [https://promptimizer.vercel.app](https://promptimizer.vercel.app) | Unrelated third-party prompt manager. Do not use it |

The Vercel project is `sreecharan-desus-projects/hackathon`. `www.promptimizer.site` and `promptimizer.site` are already attached to that project, but their DNS still points at the Namecheap parking host. Until DNS is updated, share [https://promptimizer.sreecharandesu.in](https://promptimizer.sreecharandesu.in).

`https://promptimizer.vercel.app` is a different Vercel project and an unrelated product. Its HTML still contains the comment `asdf change - your theme above`. Do not point this repository at that project, and do not treat that URL as this console.

On the currently deployed production build, `/console` on the live app redirects to login, and `https://docs.promptimizer.site/console` redirects to the parked `www.promptimizer.site` host. After this revision is deployed, `/console` should load the real console, and the docs host should keep `/console` on the same deployment.

## Project settings

Use one package manager: npm. `package-lock.json` is the lockfile.

The `hackathon` project currently builds from the repository root. The Next.js app lives in `apps/web`, so the root `vercel.json` sets `outputDirectory` to `apps/web/.next`. Without that setting, Vercel looks for `.next` at the repository root and the deploy fails.

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Root Directory | repository root (current project setting). `apps/web` also works if **Include source files outside of the Root Directory** is enabled |
| Install Command | Repository root: `npm ci`. Root Directory `apps/web`: `cd ../.. && npm ci` |
| Build Command | Repository root: `npm run build --workspace=promptimizer && npm run build --workspace=@promptimizer/web`. Root Directory `apps/web`: `npm run build --workspace=promptimizer && npm run build` |
| Output Directory | `apps/web/.next` when Root Directory is the repository root |
| Node.js | 22.x or newer |

The verified production URL is [https://promptimizer.sreecharandesu.in](https://promptimizer.sreecharandesu.in).

## Environment variables

Never commit `.env` or provider keys.

Required for accounts:

- `DATABASE_URL` — Postgres
- `AUTH_SECRET` — session signing
- `ENCRYPTION_KEY` — encrypts stored provider keys

Required for email signup and password reset:

- `GOOGLE_MAIL_USER`
- `GOOGLE_MAIL_PASSWORD`

Optional:

- `NEXT_PUBLIC_SITE_URL` — public app origin. Use `https://promptimizer.sreecharandesu.in` until `www.promptimizer.site` serves this app. A parked `promptimizer.site` value is ignored.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- `QDRANT_URL`, `QDRANT_API_KEY`, `NVIDIA_API_KEY` for semantic cache
- Provider keys such as `OPENAI_API_KEY` are optional. Users bring their own keys.

Leave `ALLOW_ANON_CONNECT` unset in production.

## Demo mode

If a visitor has no provider key, the console can start a local demo fleet. Demo completions stay in process. They do not call a hosted model and they do not need `OPENAI_API_KEY` or any other provider secret.

Demo connect does not require a provider key. Connecting a real provider still requires a signed-in session or a Promptimizer API key, unless `ALLOW_ANON_CONNECT=1` is set for local work.

## After the domain is attached

1. Point `www.promptimizer.site` and `promptimizer.site` DNS at Vercel, not the Namecheap parking host.
2. Set `NEXT_PUBLIC_SITE_URL=https://www.promptimizer.site`.
3. Confirm `/`, `/console`, and `/api/v1/providers` on that host return this app.
