# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses `MAJOR.MINOR.PATCH`.

## [0.2.4] - 2026-12-26

### Fixed

- A page that cannot load (a wrong name, no connection) now ends at once with the reason. It used to wait for `--timeout` and then end with a stack trace.
- An address typed without `https://` works; `localhost` and `127.…` mean `http://`.
- On Windows, Chrome and Chromium are found in their usual install folders.

### Changed

- README rewritten for a first-time user in English and Korean; options, metrics, signed-in pages and limits moved to `docs/reference.md` and `docs/ko/reference.md`.
- Package and repository description.

## [0.2.3] - 2026-12-24

### Fixed

- A slow machine no longer ends with `Chrome did not open a DevTools port` after 10 seconds. Chrome now gets as long as
  `--timeout` (60 seconds by default), at least 30 seconds, and the error names the wait.
- When Chrome ends instead of starting, the command stops at once and shows Chrome's own message.
- `--help` lists `--timeout` and says that the history is kept per URL, viewport and throttling.

### Changed

- The picture in the README is a PNG, so the npm page shows it. It was a Mermaid block, which npm shows as code.

## [0.2.2] - 2026-11-21

### Fixed

- The installed `page-load-metrics` command did nothing: npm links it as a symlink and the
  entry check compared the link path with the module path. It now compares real paths.

## [0.2.1] - 2026-11-21

### Fixed

- Output read through a pipe (`--json` into another program) was empty on macOS: the CLI called
  `process.exit()` before the asynchronous pipe write finished. It now sets the exit code.

## [0.2.0] - 2026-11-21

### Added

- `page-load-metrics` command (`cli.mjs`): three cold loads in fresh headless Chrome contexts,
  median and rating per metric, history per URL and viewport with the change since the last run,
  `--mobile`, `--viewport`, `--runs`, `--json`, and `summarize` for results collected in a
  signed-in session. Zero dependencies (Node 22 built-in WebSocket).
- `--throttle` (Lighthouse mobile preset: Slow 4G network, 4x CPU) and `--cpu N`; history keeps
  throttled and unthrottled runs apart.
- npm trusted-publishing workflow (`publish.yml`, tag `v*`).
- CI workflow running both suites, including a live headless Chrome run.

### Fixed

- A metric the browser cannot report is now null instead of a zero rated good: CLS without
  layout-shift support, blocking without long-task support, and LCP load phases without
  navigation timing.
- README: LCP also comes from text elements, and headless Chrome does report paint metrics.

### Removed

- `docs/demo/` (the `--dump-dom` demo); the CLI replaces it.

## [0.1.0] - 2026-11-19

### Added

- Initial release: `page_load_metrics.js` reading TTFB, FCP, LCP with
  load/render split, CLS with top shifts, main-thread blocking and the heaviest
  resources, each with a web.dev rating, as one JSON object.
- `PAGE_LOAD_METRICS_SETTLE_MS` override for the post-load settle wait.
- Suite (`tests/page-load-metrics.test.mjs`), demo (`docs/demo/page.html`,
  `docs/demo/run.sh`) and pipeline diagrams (`docs/diagrams/metrics.mmd`,
  `metrics.ko.mmd`).
- English and Korean READMEs, AGENTS.md and community files.
