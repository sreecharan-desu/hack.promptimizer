# Structure

Runtime code lives under `apps/` and `packages/`.

```
promptimizer/
├── apps/
│   ├── web/       Next.js console and production /api/v1 gateway
│   ├── api/       FastAPI gateway
│   └── docs/      documentation site
├── packages/
│   ├── sdk/       npm package
│   └── cli/       command-line client
├── benchmarks/    local k6 scripts and results
├── docs/          engineering notes
├── scripts/       local helpers
└── .github/       CI
```

| Concern | Location |
| --- | --- |
| Production gateway | `apps/web` |
| Auth and Postgres | `apps/web/src/server` |
| Routing | `apps/web/src/server/engine.ts` |
| Self-host API | `apps/api` |
