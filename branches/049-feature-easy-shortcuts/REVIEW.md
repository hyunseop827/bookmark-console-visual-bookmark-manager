# 049 쉬운 단축키 설정
상태: 병합 가능

## A 1차

대상 커밋: fede11c (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `src/manifest.json:36-40` `suggested_key.default` "Alt+Shift+B", 설치한 확장의 `chrome.commands.getAll()` → `[{"name":"_execute_action","shortcut":"⌥⇧B"}]`, 단위 `manifest.test` 통과.
- R2 참: `capture-thumbnail` 명령, `commands.onCommand`, `CAPTURE_COMMAND` 없음, 남은 것은 메뉴 ID(`capture.ts:8`)와 그 시험(`capture.spec.ts:56`)뿐, `chrome://extensions/shortcuts` 명령은 한 줄, `capture.spec` 통과.
- R3 참: `index.html:162-173`, `shortcuts-window.ts:197-212`. 키가 있으면 "지금 키 <kbd> — …", 없으면 "아직 키가 없습니다. 세 단계면 됩니다:"와 단계 3개, `shortcuts-chrome`이 `chrome://extensions/shortcuts`를 엶.
- R4 참: focus는 e2e, visibilitychange는 경계 A로 새 키로 바뀜.
- R5 참: 창 순서 H2 → section.shortcuts-open → H3 "이 페이지에서" → table → p.status → details(접힘, 누르면 펼침) → 처음 키로·닫기, 아래쪽 크롬 버튼 없음.
- R6 참: 키가 없으면 처음 한 번 알림·`설정하기`로 창 열림, 다시 열면 없음(e2e), 키가 있으면 없음·플래그 저장 안 함(E), 저장소를 읽거나 쓸 수 없으면 없음(D, K).
- R7 참: `npm run check` 통과(단위 325, 브라우저 168).

실행한 확인:
- 다시 읽기: `ls branches/049-feature-easy-shortcuts/ && cat …/DESIGN.md …/IMPLEMENTATION.md`, §17과 package.json(일치)
- diff: `git diff --name-status main...fede11c` → 17개 파일, 변경 표 파일 모두 있음. `git diff main...fede11c -- . ':!branches' ':!docs' ':!.workflow'`, `git diff main...fede11c -- docs .workflow`(두 번으로 모든 파일). `git diff --check main...fede11c` → 공백 문제 없음. grep(`function showStatus`, `capture-thumbnail\|CAPTURE_COMMAND\|onCommand`, CSS 선택자) → 남은 명령 참조 없음. `git log --oneline -3 -- docs/HANDOFF.md; git show eec131c^2:docs/HANDOFF.md | head -3` → HANDOFF 관례 048과 같음
- 빌드·시험: `git status --short && git rev-parse --short HEAD && npm run check > …/scratchpad/check.log 2>&1; echo exit=$?` → exit=0, HEAD fede11c, 깨끗함, Vitest 28 files 325 tests, Playwright 168 passed(4.5m), 빌드는 `dist/`를 지우고 다시 만듦
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.ts` → 10 passed(이전 세션의 `wrap.spec.ts`도 함께 실행, 무관). A 키 없음 → Alt+Shift+K, visibilitychange → 새 키·단계 숨김(맞음). B 닫힌 동안 키 지우고 focus 뒤 다시 엶 → 오류 없음·세 단계(맞음). C `commands.getAll` 예외 → 정하지 않음, 키 없음으로 처리(알림·세 단계, 오류 없음). D `getItem` 예외 → 알리지 않음(맞음). K `setItem` 예외 → 알리지 않음(맞음). E 실제 키 ⌥⇧B → 알림 없음·플래그 null(맞음). G 플래그가 있고 키 없음 → 알림 없음(맞음). J 펼친 뒤 닫았다 다시 엶 → 정하지 않음, 펼친 채 남음. F 크롬 단축키 페이지 명령 이름 → 기대 "북마크 갤러리 열기" → "확장 프로그램 활성화"(ISSUE-001)
- 실행·검증 명령: §17 명령이 package.json scripts와 맞음

발행한 ISSUE: ISSUE-001(권고). 작업 밖 원인 없음(실제 크롬 손 확인은 브라우저 시험으로 대신).

## A 2차

대상 커밋: b42786c (리뷰: 서브 에이전트)

R별 판정:
- R3 참: `index.html:167` 두 번째 단계가 "‘Bookmark Tile Gallery’ 아래 **확장 프로그램 활성화**(영어 화면은 Activate the extension) 줄에서 연필(✎)을 누르고…"로 DESIGN R3과 맞음. 상태 문구·단계 수·버튼은 그대로. `shortcuts.spec.ts:176-177` 줄 이름 확인 통과. 실제 크롬 단축키 페이지에서도 같은 이름. R1·R2·R4~R6은 볼 것이 아니고 관련 코드 바뀌지 않음, R7은 전체 확인 통과.
- ISSUE-001 고쳐짐: en-US·ko 두 locale의 `chrome://extensions/shortcuts`에서 카드 "Bookmark Tile Gallery", 명령 줄 "확장 프로그램 활성화"로 문구와 같음. DESIGN·IMPLEMENTATION 맞음.

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, ISSUES.md·FIXES.md의 ISSUE-001, `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md`(볼 것이 아니라 대조 안 함)
- diff: `git status --short` → 깨끗함, `git rev-parse --short HEAD` → d58e544. `git diff --name-status b42786c d58e544` → 기록 폴더 FIXES.md(A)·ISSUES.md(A)·REVIEW.md(M)만. `git diff fede11c...b42786c --stat`, `git diff fede11c...b42786c` → 4개 파일 +7 −4
- 빌드·시험: `npm run build` → built dist/. `npm run check` → exit 0, 브라우저 168 passed(4.4m). `npm run typecheck` → exit 0. `npm test` → 28 files, 325 tests passed
- 경계 값: `node <scratchpad>/rowname.mjs en-US ko` → en-US 화면 기대 "확장 프로그램 활성화" 또는 "Activate the extension" → 카드 "Bookmark Tile Gallery", 줄 ["확장 프로그램 활성화"](일치). ko → ["확장 프로그램 활성화"](일치)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: 없음. ISSUE-001 확인됨. 작업 밖 원인 없음(영어 UI 크롬의 "Activate the extension"은 시험 Chromium이 한국어로 나와 직접 보지 못함, 괄호 보조 설명이라 판정 영향 없음).
A 확인: `git diff --name-only b42786c HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: b42786c

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
