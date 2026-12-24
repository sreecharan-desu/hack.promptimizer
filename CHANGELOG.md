# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, and this changelog.
- `scripts/fake-provider.mjs`, a local OpenAI-compatible provider for development without hosted APIs.

### Fixed
- Connection identity lowercases only the scheme and host of stored provider URLs. Path, query, and fragment keep their case, so two URLs that differ only by path case stay distinct.
- The FastAPI twin rejects an empty or missing `messages` list with `400`, matching the Next.js gateway. Auth is still required.

### Security
- Production provider URL checks still require a public HTTPS host and still block private, loopback, and metadata addresses.

[Unreleased]: https://github.com/sreecharan-desu/promptimizer/compare/main...HEAD
