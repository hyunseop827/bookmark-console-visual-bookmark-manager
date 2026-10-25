# 002 갤러리 탭 진입점
상태: 병합 가능

## A 1차

대상 커밋: 96fd661 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 단위 시험 통과, 실제 Chromium에서 진짜 `openGallery` 호출 시 갤러리 탭 1개 열림(S1)
- R2 참: 단위 시험 통과, 실제 Chromium에서 재호출 시 탭 수 그대로(S2), `?x=1#y` 탭 활성화(S3), `pushState`로 `?tag=a`가 돼도 같은 탭(S7). 창 포커스(S5)는 headless에서 판별 불가
- R3 참: 단위 시험 통과, 실제 Chromium에서 두 탭 중 첫 탭 활성, 탭 2개 유지(S4)
- R4 참: 단위 시험 통과, 실제 Chromium에서 찾은 직후 탭을 닫으면 새 탭 1개(S9)
- R5 참: 단위 시험 통과, 경계 값 모두 기대대로
- R6 참: manifest에 `commands._execute_action` 키 없이 있음, 권한 없음, e2e에서 `tabs.update`·`windows.update`·`tabs.create`가 권한 없이 동작
- R7 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: DESIGN.md(R 7개), IMPLEMENTATION.md(변경 표 7개 경로), `.workflow/PROJECT_CONTEXT.md`, `package.json`, `scripts/build.mjs`, `src/manifest.json`, `playwright.config.ts`, `tests/e2e/smoke.spec.ts`, `README-workflow.md`(규칙 문서 아님)
- diff: `git diff --name-status main...96fd661` 8개 파일(변경 표 7개 모두 포함, 그 밖은 REVIEW.md) / `git diff main...96fd661` 읽음 / `git diff --stat 96fd661 HEAD` 기록 문서만
- 빌드·시험: `npm run check` 통과(tsc 통과, vitest 2파일 11개 통과, built dist/, playwright 4개 통과)
- 경계 값: `npx esbuild src/background/open-gallery.ts --bundle --format=iife --global-name=OG --target=chrome114 --outfile=<scratchpad>/og.js --log-level=warning` 뒤 `node <scratchpad>/url.mjs <scratchpad>/og.js`: 갤러리+`?` → 참 → 참, +`#` → 참 → 참, +`?a=1#b` → 참 → 참, `/gallery/./index.html` → 참 → 참, `/gallery/index.html/` → 거짓 → 거짓, `/gallery/` → 거짓 → 거짓, `/gallery` → 거짓 → 거짓, `/` → 거짓 → 거짓, 출처만 → 거짓 → 거짓, `/Gallery/index.html` → 거짓 → 거짓, `:80` → 거짓 → 거짓, `http://<ID>/…` → 거짓 → 거짓, `about:blank` → 거짓 → 거짓, 공백 3칸 → 거짓 → 거짓, `null` → 거짓 → 거짓, 잘못된 galleryUrl → 거짓 → 거짓 / `node <scratchpad>/real.mjs`: S1 없음 → 1개 → 1개, S2 재호출 → 1개 → 1개, S3 → 갤러리 활성·새 탭 없음 → 그대로, S7 → 같은 탭 → 그대로, S7b `/other.html`로 pushState → 새 탭 → 새 탭 1개, S4 두 탭 → 첫 탭 활성 → 그대로, S5 다른 창 포커스 → 갤러리 창 포커스 → 판별 불가(headless에서 모두 focused:true), S8 동시 2회 → 1개 → 2개, S9 찾은 직후 닫힘 → 1개 → 1개 / `node <scratchpad>/race.mjs`: 0ms → 2, 20ms → 2, 50ms → 1, 100ms → 1, 200ms → 1, 400ms → 1
- 실행·검증 명령: §17 명령과 package.json scripts 일치
- 작업 밖 원인: 창 포커스 실제 효과는 headless Chromium에서 판별 불가, 툴바 아이콘·단축키를 실제로 누르는 확인은 Playwright로 불가. A가 다음 차수에서 화면에 띄운 Chromium으로 창 포커스를 확인함

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## A 2차

대상 커밋: b6b2e56 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 브라우저 시험이 실제 `openGallery`로 새 탭 1개 확인
- R2 참: 브라우저 시험에서 `?tag=a#x` 갤러리 탭이 active, 갤러리 1개 유지. 창 포커스는 이번 diff가 바꾸지 않음(A가 화면에 띄운 Chromium으로 확인, 아래)
- R3 참: 단위 시험 통과, 바뀐 동작 없음
- R4 참: 단위 시험 통과, 바뀐 동작 없음
- R5 참: 단위 시험 통과, 바뀐 동작 없음
- R6 참: manifest 시험 통과, manifest 안 바뀜
- R7 참: `npm run check` 통과(타입 검사, 단위 16개, 브라우저 5개)
- R8 참: 요청 큐(`src/background/open-gallery.ts:27-38`)와 `waitForTabLoad`(`:63-89`), 단위 시험 5개·브라우저 시험 통과, 경계 값 모두 탭 1개
- ISSUE-001 고쳐짐: 간격 0/5/20/50/200/1000ms 2회와 동시 5회를 각 3번 → 모두 갤러리 탭 1개, 요청은 약 75~210ms에 끝남(시간 초과가 아니라 로드 완료로 끝남)
- ISSUE-002 고쳐짐: `entry.spec.ts`가 `installModule`(`tests/e2e/fixtures.ts:14-26`)로 실제 모듈을 부름, 따로 구현한 찾기 없음

실행한 확인:
- 다시 읽기: DESIGN.md(R 8개), IMPLEMENTATION.md(변경 표 7개 경로), ISSUES.md, FIXES.md, `.workflow/PROJECT_CONTEXT.md` 실행·검증 명령 절, `package.json`, `src/background.ts`, `playwright.config.ts`, `tests/e2e/fixtures.ts`
- diff: `git diff 96fd661...b6b2e56 --stat`·`git diff 96fd661...b6b2e56` 6개 파일 +262/-30 / `git diff --name-status main...b6b2e56` 변경 표 7개 모두 있음
- 빌드·시험: `npm run build` built dist/ / `npm run check` typecheck 통과, vitest 2파일 16개 통과, playwright 5개 통과
- 경계 값: `NODE_PATH=$PWD/node_modules npx playwright test -c <scratchpad>/e2e/playwright.config.mjs --repeat-each 3`(앞 두 번은 시험 설정 문제로 실행 안 됨, 세 번째 27개 통과): 2회 간격 0/5/20/50/200/1000ms → 1개 → 모두 1개 / 동시 5회 → 1개 → 1개 / 이미 열림(`#a`)에서 동시 2회 → 1개 → 1개 / 로드 중 닫힘 → 3초 기다리지 않고 끝남 → 75~83ms. A가 수정 중 실행: headless 아닌 Chromium에서 다른 창 포커스 뒤 `openGallery` → `windows.getLastFocused`가 갤러리 창 → 갤러리 창(before 다른 창, after 갤러리 창, 통과) / `npx playwright test tests/e2e/entry.spec.ts -g "same time" --repeat-each 8` 8 passed
- 실행·검증 명령: 볼 것에 없어 안 함
- A 확인: `git diff --name-only b6b2e56 HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-001·002 확인됨)

## 최종 확인

대상 커밋: b6b2e56

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
