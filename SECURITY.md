# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |

## Reporting a vulnerability

Please do not open a public issue for security problems. Report them privately with
[GitHub's private vulnerability reporting](https://github.com/sreecharan-desu/hack.promptimizer/security/advisories/new).

Include the affected component (web gateway, FastAPI twin, SDK, or CLI), steps to reproduce, and the impact you see. You should get a reply within a week, and we will keep you posted while a fix is prepared.

## Scope

Of particular interest are issues that:

- bypass session or API-key checks
- make the gateway fetch private, loopback, link-local, or metadata addresses (SSRF)
- leak stored provider keys or session secrets
- skip request validation in a way that reaches an upstream provider

Local development may connect to `http://127.0.0.1` while `NODE_ENV` is not `production`. Production provider URLs must remain public HTTPS hosts.
