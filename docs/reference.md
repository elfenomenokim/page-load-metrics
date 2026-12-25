# page-load-metrics reference

[README](https://github.com/elfenomenokim/page-load-metrics/blob/main/README.md) · [한국어](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/ko/reference.md)

## Usage

```text
page-load-metrics URL [--runs 3] [--mobile | --viewport WxH] [--throttle] [--cpu N] [--settle 2000]
                      [--json] [--no-save] [--store DIR] [--chrome PATH] [--timeout 60000]
page-load-metrics summarize FILE... [--json] [--no-save] [--store DIR]
```

| Option | Meaning |
|---|---|
| `--runs N` | Cold loads to take; the median is shown. Default 3 |
| `--viewport WxH` | Window size; default 1350x940 |
| `--mobile` | 412x915 with a phone user agent |
| `--throttle` | Lighthouse's mobile preset through the DevTools Protocol: 562.5 ms request latency, 1474.56 Kbps down, 675 Kbps up and 4x CPU slowdown |
| `--cpu N` | CPU slowdown factor; alone it slows the CPU and leaves the network |
| `--settle MS` | Wait after `load` for late paints and shifts; default 2000 |
| `--json` | Summary, the previous run and every raw result |
| `--no-save` | Do not add this run to the history |
| `--store DIR` | Keep the history in another folder, for example one per project |
| `--chrome PATH` | Browser to use; or set `CHROME_PATH` |
| `--timeout MS` | Longest wait for the page to load and for Chrome to start (at least 30 s for Chrome). Default 60000 |

An address without a scheme means `https://`; `localhost` and `127.…` mean `http://`. Without `--chrome` or `CHROME_PATH`, the usual install places of Chrome and Chromium on macOS, Linux and Windows are tried.

History is one line per run in `~/.local/state/page-load-metrics/history.jsonl`. A run is compared with the last one of the same address, viewport and throttling.

## Metrics

| Metric | What it is | good / needs improvement / poor |
|---|---|---|
| `ttfb` | Time to first byte of the document | ≤ 800 / ≤ 1800 / more (ms) |
| `fcp` | First contentful paint | ≤ 1800 / ≤ 3000 / more (ms) |
| `lcp` | Largest contentful paint, with its element | ≤ 2500 / ≤ 4000 / more (ms) |
| `cls` | Cumulative layout shift (largest session window) | ≤ 0.1 / ≤ 0.25 / more |
| `blocking` | Main-thread blocking after first paint, close to total blocking time | ≤ 200 / ≤ 600 / more (ms) |
| `dom_content_loaded`, `load` | Navigation timing endpoints | not rated |
| `transfer`, `requests` | Bytes over the network and number of files | not rated |

The bands follow web.dev and Lighthouse lab thresholds. `runs` shows how many loads reported the metric; a metric the browser cannot report is `n/a`, not zero. Each raw result (`--json` → `results`) also has the LCP load and render split, the largest layout shifts with their elements, the longest blocking scripts, render-blocking files and the eight heaviest files.

## Signed-in pages

The command opens a fresh browser with no sign-in. For a page behind a login, measure in your own session and let the command summarize:

1. Open the page in a browser where you are signed in and hard-reload it.
2. Paste [`page_load_metrics.js`](https://github.com/elfenomenokim/page-load-metrics/blob/main/page_load_metrics.js) into the DevTools console, or run it with your automation tool. It returns one JSON object. Save it to a file.
3. Do this three times, then:

```sh
page-load-metrics summarize run1.json run2.json run3.json
```

A hard reload may still use a service worker and keeps your cookies, so these numbers are not as cold as the command's own.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/diagrams/metrics.dark.png">
  <img src="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/diagrams/metrics.light.png" width="560" alt="Each run opens the page in a fresh browser context, waits for load and 2 seconds more, and reads the browser timings. After 3 runs the tool shows the median per metric and the change since the last saved run.">
</picture>

The command starts headless Chrome with a throwaway profile and talks to it with Node's built-in WebSocket.

## Limits

- One page load, no interactions. INP needs real input and is not measured.
- Only the page itself is read: cross-origin frames and workers are not included.
- `blocking` uses long animation frames where the browser has them, else long tasks; with neither it is `n/a`.
- The settle wait after `load` can miss shifts on pages that keep moving.
- CPU slowdown is relative to your computer, so compare runs from the same machine.
- The automated tests run on Linux. macOS is tried by hand; Windows is not tried.

## Other tools

| | page-load-metrics | [Lighthouse](https://github.com/GoogleChrome/lighthouse) | [web-vitals](https://github.com/GoogleChrome/web-vitals) |
|---|---|---|---|
| Question | did this page get slower? | how good is this page overall? | how fast is it for real users? |
| Runs | 3 cold loads, median | 1 audited load | every real visit |
| Compares with last run | yes, by itself | not by itself | through your analytics |
| Needs your page's code | no | no | yes |

[sitespeed.io](https://www.sitespeed.io/) is a larger suite for lab measurements and monitoring, and [Unlighthouse](https://github.com/harlan-zw/unlighthouse) runs Lighthouse over every page of a site.
