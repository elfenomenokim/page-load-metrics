<div align="center">

<img src="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/logo.svg" width="96" height="96" alt="page-load-metrics logo: a gauge over a page">

# page-load-metrics

**Did your change make the page slower? Measure before and after with one command.**

[한국어](https://github.com/elfenomenokim/page-load-metrics/blob/main/README.ko.md) · [Install](#install) · [First use](#first-use) · [Reference](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/reference.md)

[![npm](https://img.shields.io/npm/v/page-load-metrics)](https://www.npmjs.com/package/page-load-metrics) [![tests](https://github.com/elfenomenokim/page-load-metrics/actions/workflows/tests.yml/badge.svg)](https://github.com/elfenomenokim/page-load-metrics/actions/workflows/tests.yml) [![license](https://img.shields.io/github/license/elfenomenokim/page-load-metrics)](https://github.com/elfenomenokim/page-load-metrics/blob/main/LICENSE)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/demo/run-dark.png">
    <img src="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/demo/run-light.png" width="760" alt="A table of load times for example.com with a rating and the change since the previous run">
  </picture>
  <br>
  <sub>A real second run. example.com answered that computer in Russian, hence the last lines.</sub>
</p>

page-load-metrics loads your page three times in a fresh, hidden Chrome and prints the loading numbers, with the change since your last run. So measure once before you change anything.

Use it to:

- check that a deploy did not slow your page;
- see how it loads on a phone-sized screen with a slow network;
- give your coding agent measurements instead of guesses.

## Why use it

- **Every load is cold.** No cache or cookies carry over, and you get the middle value of three loads.
- **It remembers.** Results are saved on your computer. The next run with the same address and options shows what went up or down.
- **It points at the cause.** It names the largest element; `--json` adds the scripts that blocked and the heaviest files.
- **Pages behind a login, by hand.** You [run one script in your own signed-in browser](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/reference.md#signed-in-pages) and the command summarizes the results.
- **Small.** No dependencies; it uses the Chrome you have.

Want a full audit, or numbers from real visitors? [Lighthouse, web-vitals and others fit better](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/reference.md#other-tools).

## Install

You need [Node.js](https://nodejs.org/en/download) 22.18 or newer (`node --version`) and Google Chrome or Chromium. `npx` fetches the tool when you first run it; to keep it as a command:

```sh
npm install -g page-load-metrics
```

Then type `page-load-metrics` where this page says `npx page-load-metrics`.

## First use

**1. Check Node** with `node --version`.

**2. Measure the sample page.** If `npx` asks to install the package, answer `y`.

```sh
npx page-load-metrics https://example.com
```

After three loads you get the table in the picture, with your own numbers. The `change` column is empty the first time.

**3. Run it again.**

```sh
npx page-load-metrics https://example.com
```

Now `change` compares the two runs. Each timing is rated `good`, `needs-improvement` or `poor`. Two runs of an unchanged page differ a little, so see how much yours move before you blame a change.

**4. Measure your page,** as a mid-range phone on slow 4G would load it. Put your address in place of `https://your-site.example`:

```sh
npx page-load-metrics https://your-site.example --mobile --throttle
```

For a development server, type `npx page-load-metrics localhost:3000`.

Using a coding agent? Ask it: "Follow https://github.com/elfenomenokim/page-load-metrics/blob/main/AGENTS.md and measure how fast this page loads:" and add the address.

## Before you use it

- **Compare runs from the same computer and network.** Both change the numbers.
- **Without `--throttle`, a fast computer looks better** than your visitors' phones.
- **It measures loading only.** It does not click or type, so responsiveness to input (INP) is not measured.
- **The command does not sign in** to any site.
- **Windows has not been tried** on a real machine. macOS is tried by hand and Linux by the automated tests.
- **Chrome not found?** Add `--chrome` and the full path to the browser program.

[Options, metrics, signed-in pages and limits](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/reference.md) · [Changes](https://github.com/elfenomenokim/page-load-metrics/blob/main/CHANGELOG.md) · [Contributing](https://github.com/elfenomenokim/page-load-metrics/blob/main/CONTRIBUTING.md)

---

If it caught a slow deploy, a star helps others find it. A number that looks wrong? [Open an issue](https://github.com/elfenomenokim/page-load-metrics/issues).

[MIT](https://github.com/elfenomenokim/page-load-metrics/blob/main/LICENSE)
