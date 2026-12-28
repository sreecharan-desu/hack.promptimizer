# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Publish workflow runs on `v*` tags or manual dispatch, checks `NPM_TOKEN` with `npm whoami` first, skips with a notice when it is unset, and fails with a clear message when npm rejects it.
- Updated GitHub Actions to current major versions.
- Removed the hackathon disclaimer from the README.

### Added
- Demo fleet in the console for deployments without provider keys.
- `docs/DEPLOY.md` with the Vercel project, hosts, and environment variables.
- `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, and this changelog.
- `scripts/fake-provider.mjs`, a local OpenAI-compatible provider for development without hosted APIs.

### Fixed
- The upstream timeout now covers the response body, so a provider that stalls after sending headers returns a 504.
- Connection identity lowercases only the scheme and host of stored provider URLs. Path, query, and fragment keep their case, so two URLs that differ only by path case stay distinct.
- The FastAPI twin rejects an empty or missing `messages` list with `400`, matching the Next.js gateway. Auth is still required.

### Security
- The provider URL check now blocks IPv4-mapped, unspecified, link-local, and NAT64 IPv6 addresses, and no longer rejects public hostnames that start with `fc` or `fd`.
- Production provider URL checks still require a public HTTPS host and still block private, loopback, and metadata addresses.

[Unreleased]: https://github.com/sreecharan-desu/hack.promptimizer/compare/main...HEAD
