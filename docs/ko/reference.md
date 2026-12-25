# page-load-metrics 참고 문서

[README](https://github.com/elfenomenokim/page-load-metrics/blob/main/README.ko.md) · [English](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/reference.md)

## 사용법

```text
page-load-metrics URL [--runs 3] [--mobile | --viewport WxH] [--throttle] [--cpu N] [--settle 2000]
                      [--json] [--no-save] [--store DIR] [--chrome PATH] [--timeout 60000]
page-load-metrics summarize FILE... [--json] [--no-save] [--store DIR]
```

| 옵션 | 뜻 |
|---|---|
| `--runs N` | 처음 방문 조건으로 여는 횟수. 가운데 값을 보여 줍니다. 기본 3 |
| `--viewport WxH` | 창 크기. 기본 1350x940 |
| `--mobile` | 412x915에 휴대폰 user agent |
| `--throttle` | Lighthouse 모바일 조건을 DevTools Protocol로 적용: 요청 지연 562.5ms, 내려받기 1474.56Kbps, 올리기 675Kbps, CPU 4배 느리게 |
| `--cpu N` | CPU를 N배 느리게. 이것만 쓰면 통신 속도는 그대로입니다 |
| `--settle MS` | `load` 뒤에 늦게 그려지는 것과 밀림을 기다리는 시간. 기본 2000 |
| `--json` | 요약, 지난 실행, 모든 원본 결과 |
| `--no-save` | 이번 결과를 기록에 남기지 않습니다 |
| `--store DIR` | 기록을 다른 폴더에 둡니다. 프로젝트마다 따로 둘 때 씁니다 |
| `--chrome PATH` | 쓸 브라우저. `CHROME_PATH`로도 지정 |
| `--timeout MS` | 페이지가 다 열리고 Chrome이 켜지기를 기다리는 시간(Chrome은 최소 30초). 기본 60000 |

`https://`를 빼고 적으면 붙여 줍니다. `localhost`와 `127.…`은 `http://`로 봅니다. `--chrome`이나 `CHROME_PATH`가 없으면 macOS, Linux, Windows의 흔한 설치 위치에서 Chrome과 Chromium을 찾습니다.

기록은 `~/.local/state/page-load-metrics/history.jsonl`에 실행마다 한 줄씩 남습니다. 주소, 창 크기, 속도 조건이 같은 마지막 실행과 비교합니다.

## 지표

| 지표 | 뜻 | 좋음 / 개선 필요 / 나쁨 |
|---|---|---|
| `ttfb` | 문서의 첫 바이트가 올 때까지 | ≤ 800 / ≤ 1800 / 초과(ms) |
| `fcp` | 처음 내용이 그려질 때까지 | ≤ 1800 / ≤ 3000 / 초과(ms) |
| `lcp` | 가장 큰 내용이 그려질 때까지. 그 요소도 표시 | ≤ 2500 / ≤ 4000 / 초과(ms) |
| `cls` | 화면이 밀린 정도(가장 큰 묶음) | ≤ 0.1 / ≤ 0.25 / 초과 |
| `blocking` | 첫 그리기 뒤 화면이 멈춘 시간. total blocking time에 가깝습니다 | ≤ 200 / ≤ 600 / 초과(ms) |
| `dom_content_loaded`, `load` | 탐색 타이밍의 두 시점 | 평가 없음 |
| `transfer`, `requests` | 받은 바이트와 파일 수 | 평가 없음 |

기준은 web.dev와 Lighthouse 실험실 값을 따릅니다. `runs`는 그 지표를 알려 준 횟수이고, 브라우저가 알려 주지 못하면 0이 아니라 `n/a`입니다. 원본 결과(`--json`의 `results`)에는 LCP의 내려받기·그리기 시간, 크게 밀린 요소, 오래 멈춘 스크립트, 그리기를 막는 파일, 가장 무거운 파일 8개도 담깁니다.

## 로그인한 페이지

명령은 로그인하지 않은 새 브라우저를 엽니다. 로그인해야 보이는 페이지는 내 브라우저에서 재고, 명령에는 요약만 맡깁니다.

1. 로그인한 브라우저에서 페이지를 열고 강력 새로 고침을 합니다.
2. [`page_load_metrics.js`](https://github.com/elfenomenokim/page-load-metrics/blob/main/page_load_metrics.js)를 DevTools 콘솔에 붙여 넣거나 자동화 도구로 실행합니다. JSON 객체 하나가 나오면 파일로 저장합니다.
3. 세 번 반복한 뒤 실행합니다.

```sh
page-load-metrics summarize run1.json run2.json run3.json
```

강력 새로 고침을 해도 서비스 워커가 쓰일 수 있고 쿠키는 남으므로, 명령이 직접 잰 값만큼 처음 방문 조건은 아닙니다.

## 동작 방식

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/diagrams/metrics.ko.dark.png">
  <img src="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/diagrams/metrics.ko.light.png" width="560" alt="실행마다 새 브라우저 환경에서 페이지를 열고, load 뒤 2초를 더 기다려 브라우저의 시간 기록을 읽습니다. 세 번 뒤 지표별 가운데 값과 지난 실행과의 차이를 보여 줍니다.">
</picture>

명령은 버리는 프로필로 헤드리스 Chrome을 켜고, Node에 들어 있는 WebSocket으로 주고받습니다.

## 한계

- 페이지를 여는 것만 잽니다. INP는 실제 입력이 필요해서 재지 않습니다.
- 그 페이지만 읽습니다. 다른 출처의 프레임과 워커는 빠집니다.
- `blocking`은 브라우저가 지원하면 long animation frame, 아니면 long task를 씁니다. 둘 다 없으면 `n/a`입니다.
- `load` 뒤 대기 시간이 지나서 움직이는 화면은 놓칠 수 있습니다.
- CPU를 느리게 하는 정도는 내 컴퓨터 기준입니다. 같은 컴퓨터에서 잰 값끼리 비교하세요.
- 자동 테스트는 Linux에서 돕니다. macOS는 직접 확인했고, Windows는 확인하지 못했습니다.

## 다른 도구

| | page-load-metrics | [Lighthouse](https://github.com/GoogleChrome/lighthouse) | [web-vitals](https://github.com/GoogleChrome/web-vitals) |
|---|---|---|---|
| 답하는 질문 | 이 페이지가 느려졌나? | 이 페이지가 전반적으로 괜찮나? | 실제 사용자에게 얼마나 빠른가? |
| 재는 방식 | 처음 방문 3회의 가운데 값 | 진단 1회 | 실제 방문마다 |
| 지난 결과와 비교 | 알아서 해 줌 | 알아서는 안 함 | 분석 도구에서 |
| 내 페이지 코드 수정 | 필요 없음 | 필요 없음 | 필요 |

[sitespeed.io](https://www.sitespeed.io/)는 실험실 측정과 감시까지 하는 큰 도구 모음이고, [Unlighthouse](https://github.com/harlan-zw/unlighthouse)는 사이트의 모든 페이지에 Lighthouse를 돌립니다.
