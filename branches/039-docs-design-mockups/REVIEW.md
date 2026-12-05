# 039 콘솔 UI 시안 보관
상태: 병합 가능

## A 1차

대상 커밋: da2e41e (리뷰: A)

요청:
> D B A 좋은데 3개만 초안으로 남겨보고, 일단 현재는 기본값을 D로 가져가볼까
> 응 그리고 다음 작업은 어처피 다른 에이전트에서 하니깐 현재 이걸 다 design 이런 곳에 넣어둬

무엇을 왜:
- `design/console-ui/` 생성: 디자인 캔버스(https://claude.ai/artifact/VsXRMcEbPegXGkhp8G3iUS)에만 있던 콘솔 UI 시안을 저장소에 둬, 구현을 맡을 다음 담당(다른 에이전트)이 이어받게 함.
  - `README.md`: 결정(기본값 D 크로스 축, 초안 A·B·D), 사용자가 정한 방향(기본 테마 위에 스킨을 테마로 쌓기, 세 축), D의 구조와 수치(`Axis.dc.html`의 값 그대로), 구현 때 정할 것 10가지(라이트·단색 배경, 검색, 폴더·태그 2단계, 수천 개, 마우스, 등장 효과, 038 단축키와 `T` 충돌, 기존 기능 자리, 글꼴은 외부 서버 금지, 접근성), B·A 요약, 뺀 후보 C·E·F·G·H 한 줄, 제약.
  - `canvas.json`, `Axis.dc.html`(D), `Home.dc.html`(B), `Main.dc.html`(A): 캔버스 파일을 그대로 복사.
  - `archive/`: 캔버스에서 뺀 C·E·F·G·H 아트보드. 참고용.
- 소스·시험·설정 파일은 바꾸지 않아 단독 트랙. `design/`는 `tsconfig.json:15`의 include(`src`·`tests`·`scripts`·`*.config.ts`), `playwright.config.ts:4`의 testDir(`tests/e2e`), `scripts/build.mjs:60`이 복사하는 `src/` 모두의 밖이다.
- 작업 브랜치는 main에서 별도 워크트리(`/private/tmp/claude-501/s/366520601496/scratchpad/wt-039`)로 만들어 작업함. 이 체크아웃은 다른 세션이 038을 진행 중이라 브랜치를 바꾸지 않기 위해. 커밋 뒤 워크트리는 지움(브랜치는 남음).

실행한 확인:
- 다시 읽기: `design/console-ui/README.md`(113줄)를 쓴 뒤 다시 읽고, README에 적은 16진 색 10개와 수치 토큰 22개(`44s`·`60s`·`150`·`88px`·`0 0 0 2px #fff`·`300px 56px 100px 72px`·`gap:34px`·`translateY(-36vh)` 등)가 `Axis.dc.html`에 모두 있는지 스크립트로 확인 → 빠진 것 없음. `canvas.json`을 JSON으로 읽어 `boards` 3개(Main·Home·Axis)의 파일이 폴더에 있는지 → 있음. README가 파일 이름 9개를 모두 가리키는지 → 모두 있음. 복사한 `Axis.dc.html`·`Home.dc.html`·`Main.dc.html`·`canvas.json`의 sha256이 캔버스(버전 1796474591-080c)의 값과 같음. README와 시안에 콘솔 제조사·기기 이름 없음(`grep -i`; `Main.dc.html`에 작업용 id `xmb`만 있고 README에 제품 문자열에 쓰지 말라고 적음)
- diff: `git diff --name-status main...da2e41e` → A 10개(`design/console-ui/` 아래만). `git diff --stat main...da2e41e` → 10 files changed, 1052 insertions(+). `git log --format='%h %an %s%n%b' -1` → da2e41e hyunseop [docs] 039 콘솔 UI 시안을 design 폴더에 보관(AI 서명 없음)
- 빌드·시험: 없음(문서·시안 파일만 더함. 빌드·시험이 읽는 경로 밖)
- 경계 값: 없음
- 실행·검증 명령: 없음(명령 바꾸지 않음)
- A 확인: `git diff --name-only da2e41e HEAD -- . ':!branches/'` → 출력 없음(0줄)

찾은 문제: 없음

## 최종 확인

대상 커밋: da2e41e

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
