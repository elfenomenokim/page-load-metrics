<div align="center">

<img src="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/logo.svg" width="96" height="96" alt="page-load-metrics 로고: 페이지 위의 계기판">

# page-load-metrics

**고치고 나서 페이지가 느려졌나요? 바꾸기 전과 후를 명령 한 줄로 재 보세요.**

[English](https://github.com/elfenomenokim/page-load-metrics/blob/main/README.md) · [설치](#설치) · [처음 쓰기](#처음-쓰기) · [참고 문서](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/ko/reference.md)

[![npm](https://img.shields.io/npm/v/page-load-metrics)](https://www.npmjs.com/package/page-load-metrics) [![tests](https://github.com/elfenomenokim/page-load-metrics/actions/workflows/tests.yml/badge.svg)](https://github.com/elfenomenokim/page-load-metrics/actions/workflows/tests.yml) [![license](https://img.shields.io/github/license/elfenomenokim/page-load-metrics)](https://github.com/elfenomenokim/page-load-metrics/blob/main/LICENSE)

</div>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/demo/run-dark.png">
    <img src="https://raw.githubusercontent.com/elfenomenokim/page-load-metrics/main/docs/demo/run-light.png" width="760" alt="example.com의 로딩 시간과 평가, 지난 실행과의 차이를 보여 주는 표">
  </picture>
  <br>
  <sub>실제 두 번째 실행 화면입니다. 끝의 러시아어는 example.com이 이 컴퓨터에 보낸 본문입니다.</sub>
</p>

page-load-metrics는 화면 없이 새로 띄운 Chrome으로 페이지를 세 번 열고, 로딩 시간을 지난번과 비교해 보여 줍니다. 그러니 고치기 전에 먼저 한 번 재 두세요.

이럴 때 씁니다.

- 배포하고 나서 느려지지 않았는지 확인할 때
- 느린 통신망의 휴대폰에서 어떻게 열리는지 볼 때
- 코딩 에이전트가 짐작 대신 실측값을 보고 고치게 할 때

## 왜 쓰나

- **매번 처음 방문처럼 잽니다.** 캐시와 쿠키 없이 세 번 열고 가운데 값을 보여 줍니다.
- **지난 결과를 기억합니다.** 컴퓨터에 저장해 두고, 같은 주소를 같은 옵션으로 다시 재면 늘고 준 만큼을 보여 줍니다.
- **어디를 볼지 알려 줍니다.** 가장 큰 요소를 짚어 주고, `--json`에는 화면 반응을 막은 스크립트와 무거운 파일도 담깁니다.
- **로그인해야 보이는 페이지는 직접 잽니다.** [로그인한 내 브라우저에서 스크립트를 실행하면](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/ko/reference.md#로그인한-페이지) 명령이 그 결과를 요약합니다.
- **가볍습니다.** 추가 의존 패키지 없이, 이미 있는 Chrome을 씁니다.

항목별 정밀 진단이나 실제 방문자의 수치가 필요하면 [Lighthouse, web-vitals 같은 도구가 낫습니다](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/ko/reference.md#다른-도구).

## 설치

[Node.js](https://nodejs.org/en/download) 22.18 이상(`node --version`으로 확인)과 Google Chrome 또는 Chromium이 필요합니다. `npx`는 처음 실행할 때 알아서 받아 오고, 전역으로 설치하려면 이렇게 합니다.

```sh
npm install -g page-load-metrics
```

설치한 뒤에는 아래의 `npx page-load-metrics` 대신 `page-load-metrics`라고 치면 됩니다.

## 처음 쓰기

**1. `node --version`으로 버전을 확인합니다.**

**2. 예시 페이지를 잽니다.** `npx`가 패키지를 설치할지 물으면 `y`를 누르세요.

```sh
npx page-load-metrics https://example.com
```

세 번 연 뒤 위 그림 같은 표가 내 수치로 나옵니다. 처음에는 `change` 칸이 비어 있습니다.

**3. 한 번 더 실행합니다.**

```sh
npx page-load-metrics https://example.com
```

이제 `change`에 두 번의 차이가 나옵니다. 시간 지표는 `good`, `needs-improvement`, `poor`로 평가됩니다. 고치지 않은 페이지도 잴 때마다 조금씩 다르니, 평소에 얼마나 흔들리는지 보고 판단하세요.

**4. 내 페이지를 잽니다.** 아래는 중급 휴대폰이 느린 4G에서 여는 조건입니다. `https://your-site.example` 자리에 내 주소를 넣으세요.

```sh
npx page-load-metrics https://your-site.example --mobile --throttle
```

개발 서버는 `npx page-load-metrics localhost:3000`처럼 적으면 됩니다.

코딩 에이전트를 쓴다면 이렇게 시키세요. "https://github.com/elfenomenokim/page-load-metrics/blob/main/AGENTS.md 를 따라 이 페이지의 로딩 속도를 재 줘" 뒤에 주소를 붙이세요.

## 알아 둘 것

- **같은 컴퓨터, 같은 통신망에서 잰 값끼리 비교하세요.** 둘 다 수치를 바꿉니다.
- **`--throttle`이 없으면** 방문자의 휴대폰보다 빠르게 나옵니다.
- **로딩만 잽니다.** 클릭이나 입력은 하지 않아서 입력 반응 속도(INP)는 나오지 않습니다.
- **명령은 어느 사이트에도 로그인하지 않습니다.**
- **Windows 실제 기기에서는 써 보지 못했습니다.** macOS는 직접, Linux는 자동 테스트로 확인했습니다.
- **Chrome을 못 찾으면** `--chrome` 뒤에 브라우저 실행 파일의 전체 경로를 적으세요.

[옵션, 지표, 로그인한 페이지, 한계](https://github.com/elfenomenokim/page-load-metrics/blob/main/docs/ko/reference.md) · [변경 내역](https://github.com/elfenomenokim/page-load-metrics/blob/main/CHANGELOG.md) · [기여하기](https://github.com/elfenomenokim/page-load-metrics/blob/main/CONTRIBUTING.md)

---

느려진 배포를 잡았다면 별을 눌러 주세요. 다른 사람이 찾는 데 도움이 됩니다. 수치가 이상하면 [이슈로 알려 주세요](https://github.com/elfenomenokim/page-load-metrics/issues).

[MIT](https://github.com/elfenomenokim/page-load-metrics/blob/main/LICENSE)
