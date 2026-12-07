# 056 여러 폴더 창
상태: 병합 가능

## 서브 에이전트 1차

대상 커밋: e9aa11f (리뷰: 서브 에이전트)

R별 판정:
- R1 참: folder-windows.spec 1번(창 2개, `folder-window-2`, +32px·같은 크기, 같은 폴더 다시 열면 앞으로), 단위 `cascadeRect`. E4: 앞 창 `크게`면 둘째 창 158,212 800×600(defaultRect+32), 12개 열면 방 끝에서 40,40으로, z-index 10~21.
- R2 참: spec 2번. E6: 갤러리 A를 `#folder-window-2` 목록에 끌면 부모 공부, 목록 [S1, A].
- R3 참: spec 1번. E5: 창 안 타일 focus() → 그 창 z11·활성.
- R4 참(문장 그대로): spec 3번. E5: 갤러리 타일 포커스 → `data-front=gallery`, 독·`T`로 연 설정 패널 누르기는 그대로. 요청 5의 "배경을 누르면"은 일부 충족 안 됨(ISSUE-005).
- R5 참(문장 그대로): spec 3번. ISSUE-002·003 때문에 활성 창이 없어 Esc가 아무것도 닫지 않는 경우가 흔함.
- R6 거짓(경계): 다른 창에 이미 열린 폴더를 수식 키·가운데 버튼으로 열면 새 창이 안 생김(ISSUE-001). 그 밖은 spec 4번으로 참.
- R7 참: spec 3번. E6: 닫은 처음 창을 다시 쓰고 다음 사본 id는 `-3`. E2a·E2b: Esc로 닫으면 포커스가 갤러리 폴더 타일(id 10).
- R8 참: spec 5번, shortcuts.spec 설명 글.
- R9 참: `npm run build` 종료 0, `npm run check` 종료 0.

실행한 확인:
- 다시 읽기: `ls branches/056-feature-folder-windows/ && git log --oneline -3 && git status --short && ls` → DESIGN·IMPLEMENTATION·REVIEW, HEAD e9aa11f, 깨끗함. DESIGN·IMPLEMENTATION·PROJECT_CONTEXT 읽음. 코드 읽기(folder-windows·folder-window·dock·gallery·css·index.html·i18n·drag·시험·fixtures)
- diff: `git diff --name-status main...e9aa11f && git diff --stat main...e9aa11f && cat package.json && ls docs; ls *.md; ls docs/*.md` → 17개 파일 +708/−121, 변경 표 15개 파일 모두 있음, 규칙 문서 없음, HANDOFF 시험 수 맞음, §17 명령 맞음. 파일별 `git diff main...e9aa11f -- …`, 전체 `git diff main...e9aa11f > …/rv056.diff`(1293줄). 창 요소 id에 걸린 CSS 없음, 알림 z-index 20→60, `applyI18n`이 템플릿 복제보다 먼저
- 빌드·시험: `npm run build > …/build.log 2>&1` → `built dist/`, exit 0. `npm run check > …/check.log 2>&1` → exit 0(tsc, vitest 29·331, Playwright 183 passed (6.1m), folder-windows.spec 5개 통과)
- 경계 값: `node $S/cascade.mjs`(esbuild 번들) → 정수 아닌 값 반올림, 오른쪽 끝 딱 맞음 492, 1px 넘침 40,40, 크기 0 → 최소 크기, 음수 → 8,8, 1e9 → 40,40, 작은 방 맞춤, 방 0×0은 기존 `clampRect`와 같음. `npx playwright test --config …/pw.config.mjs`(edge.spec E1~E7) → E1 ISSUE-001, E2a~d ISSUE-003, E3 ISSUE-004, E4 일치, E5 ISSUE-005(나머지 R4대로), E6 영어 사본 창 글자·갤러리→사본 끌기·처음 창 다시 쓰기 일치(더블클릭으로 열어 비활성, ISSUE-002), E7 ISSUE-002
- 실행·검증 명령: §17과 package.json scripts·scripts/*.mjs 대조 → 맞음

발행한 ISSUE: ISSUE-001~005(모두 차단)

## 서브 에이전트 2차

대상 커밋: d8d1831 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 기존 e2e 통과(창 2개, `folder-window-2`, +32 같은 크기, 같은 폴더 다시 열면 앞으로). 기억된 자리 문제(ISSUE-009)는 설계와 이유에 걸림.
- R4 거짓: 창이 활성일 때 독 단추(갤러리 타일의 `지우기`)를 누르면 갤러리가 활성이 됨(Q12, ISSUE-007). 여백·구역 제목·더블클릭으로 연 창은 참.
- R5 거짓: 창 안에서 Cmd로 연 창을 닫으면 엉뚱한 창이 활성, 다음 Esc로 남은 창이 안 닫힘(P1·P2·P3, ISSUE-006). 갤러리에서 연 창끼리는 참(e2e, P9, P10).
- R6 거짓: 창 안 경로 단계를 가운데 버튼으로 누르면 아무 일도 없음(Q4, ISSUE-008). 타일 Ctrl·Shift·가운데, 경로 Ctrl·Shift, 독 `새 창으로 열기`는 참.
- R7 거짓: P1·P2 뒤 남은 `#folder-window`가 닫기 단추로도 Esc로도 안 닫힘(ISSUE-006). 키보드로 닫을 때 포커스 이동은 참(P10, e2e).

볼 것의 ISSUE:
- ISSUE-001 고쳐짐(예): e2e 통과(창 4개, 재즈 3개). P4: 재즈가 열린 상태 Shift → 창 3(재즈 2), 경로 단계 Ctrl → 창 4(음악 2).
- ISSUE-002 고쳐짐(예): e2e 통과. P5: 고르지 않은 타일 더블클릭·고른 타일 세 번 누르기 모두 활성, Esc로 닫힘.
- ISSUE-003 고쳐짐(예, 보고된 입력): e2e, P9(폴더를 지워 닫음), P10(닫기 단추 Enter·Space) 맞음. 이 수정의 `close()`가 새 문제(ISSUE-006).
- ISSUE-004 고쳐짐(예): e2e 통과. Q8a: 기억된 것이 없을 때 사본 `크게` → `{"maximized":true}`, 되돌리기 → `null`.
- ISSUE-005 고쳐짐(예): e2e 통과, P7 아래쪽 빈 곳(200,980, `MAIN#cards`) → `gallery`.

실행한 확인:
- 다시 읽기: `ls branches/056-feature-folder-windows/ && git log --oneline -5 && git status --short` → 문서 5개, HEAD 3603dcf, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES·PROJECT_CONTEXT 읽음. 코드 읽기(gallery.ts 닫기·열기·Esc, folder-window.ts, folder-windows.ts, index.html, dock.ts, drag.ts, shortcuts.ts, palette.ts, DECISIONS 056 절, 시험·fixtures)
- diff: `git diff --stat e9aa11f...d8d1831 && git diff --name-status main...d8d1831` → 7개 파일 +183 −47, 변경 표 파일 모두 있음. `git diff e9aa11f...d8d1831` → 읽음. `git rev-parse HEAD && git diff d8d1831 HEAD --stat` → 기록 문서 3개만 다름
- 빌드·시험: `npm run build` → `built dist/`. `npm run check` → 통과(타입 검사, 단위 331, 브라우저 187 (6.1m), HANDOFF 수와 맞음). `npm run typecheck; npm test 2>&1 | tail -8` → 29파일 331개
- 경계 값: `npx playwright test --config …/scratchpad/pw.config.ts`(probes p.spec·q.spec, macOS는 Ctrl+클릭이 우클릭이라 `ControlOrMeta`) — P1·P2·P3 ISSUE-006, P4·Q4 Shift·경로 Cmd 새 창·경로 가운데 버튼 그대로(ISSUE-008), P5 기대대로, P6 끄는 동안·놓은 뒤 창 활성 유지(DESIGN 37줄과 다름, ISSUE-010), P7 아래쪽 빈 곳 gallery·독 누르기 그대로·T 키 패널 열고 gallery(끝 상태 이전과 같음), Q8a 위와 같음, P8b·Q8c ISSUE-009, P9·P10 기대대로, P11 갤러리 활성일 때 창 닫기 단추 → 그 창이 앞으로 올라온 뒤 닫혀 다른 창 활성(R3·R5대로), Q12 ISSUE-007
- 실행·검증 명령: `cat package.json && grep -n "실행·검증 명령" -A 30 .workflow/PROJECT_CONTEXT.md | head -50` → 맞음

발행한 ISSUE: ISSUE-006~010(모두 차단)

## 서브 에이전트 3차

대상 커밋: d668ff0 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: folder-windows.spec 12개 통과. E8 새 창 +32·같은 크기, E9a 다시 쓰인 처음 창도 앞 창 기준 자리(504,644).
- R2·R3·R8 참: 이번 diff가 건드리지 않음, 전체 시험 통과.
- R4 거짓(경계): 창이 활성일 때 독 `이름 바꾸기`를 사람처럼(150ms) 누르면 갤러리가 활성(ISSUE-011). E7a·E7b(독 `새 탭에서 열기`·`지우기`·`T`)는 창 활성 유지, E7c(여백 한 번·세 번)는 갤러리 활성.
- R5 참: E6a~E6e에서 남은 맨 앞 창이 활성, 다음 Esc로 닫힘, 활성이 아닌 창이 닫히면(E6d) 활성 그대로.
- R6 참: E8·E8b·E8c·spec 58번. 경로 단계 가운데·Ctrl·Shift는 이미 열린 폴더도 매번 새 창(-3,-4,-5)·활성, 그냥·Enter는 같은 창, 오른쪽 버튼은 아무 일 없음.
- R7 참: 키보드로 닫으면 새 활성 창 첫 타일, 마지막이면 갤러리 폴더 타일(E6a·E6b·E6e), 사본은 DOM에서 없어짐.
- R9 참: `npm run build` 종료 0, `npm run check` 종료 0.

볼 것의 ISSUE:
- ISSUE-006 고쳐짐(예): P2(E6a), 세 창 Esc(E6b), P1(E6c), Enter 닫기(E6e), P3(spec 57번) 기대대로, 목록 밖에 남는 창 없음.
- ISSUE-007 고쳐짐(예): `지우기`·`새 탭에서 열기`·`T`(E7a, E7b, E7e의 `지우기`). 같은 기대가 `이름 바꾸기`에서 다른 경로로 깨짐(ISSUE-011).
- ISSUE-008 고쳐짐(예): E8, spec 58번.
- ISSUE-009 고쳐짐(예): spec 59번(Q8c), E9a(P8b: {Q,true}·{Q,false}·다시 열면 Q), E9d(기억된 자리 없을 때 `{"maximized":true}`·`null`).
- ISSUE-010 고쳐짐(예): E10a(창 활성일 때 끄는 중·놓은 뒤 창 활성·filter none), E10b(갤러리 활성일 때 어두운 채 놓기).

실행한 확인:
- 다시 읽기: `ls branches/056-feature-folder-windows/ && git log --oneline -8 && git status --short` → 문서 5개, HEAD 0162e4e, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음. 코드 읽기(folder-windows.ts, folder-window.ts, gallery.ts 창·닫기·편집, dock.ts, drag.ts, gallery.css, messages.ts, bookmarks.ts, DECISIONS 056 절, main의 `closePanelOnEscape`), 시험 파일·fixtures·§17·package.json
- diff: `git diff d8d1831...d668ff0 --stat && git diff --name-status main...d668ff0` → 10개 파일 +190/−21, 변경 표 15개 파일 모두 있음. `git diff d8d1831...d668ff0`, `… -- src docs/HANDOFF.md`, `… -- branches tests` → 읽음. `git diff --stat d668ff0 0162e4e` → FIXES·ISSUES·REVIEW만 다름
- 빌드·시험: `npm run build` → 종료 0. `npm run check` → 종료 0
- 경계 값: 스크래치 `rv/edge/edge.spec.ts`, `rv/edge2/edge2.spec.ts`(1440×1000) — E6a~E6e·E7a·E7b·E7c·E7f·E8·E8b·E8c·E9a·E9c·E9d·E10a·E10b 기대대로, E7e ISSUE-011, E9b ISSUE-012
- 실행·검증 명령: §17·package.json 읽음(볼 것에 없어 대조는 하지 않음)

발행한 ISSUE: ISSUE-011(차단), ISSUE-012(권고)

## 서브 에이전트 4차

대상 커밋: fc9893e (리뷰: 서브 에이전트)

R별 판정:
- R4 거짓(문장 그대로): 독 누르기(E11a~f: 마우스·키보드, 0·150·800ms)는 창 활성 유지로 참. 창에서 키보드로 갤러리로(E11m), 갤러리 입력란에서 Esc·Enter(E11g, E11h)는 갤러리 활성으로 참. 독·설정에서 갤러리로 옮겨 온 포커스(E11i, E11j, E11k)는 갤러리를 활성으로 만들지 않아 R4 "그쪽으로 포커스가 가면 갤러리가 활성"과 다름(ISSUE-013).
- R9 참: `npm run build` 통과, `npm run check` 통과(tsc, 단위 29파일 331개, 브라우저 190개 5.7m), HANDOFF 수와 같음.
- 그 밖의 R: 이번 diff에서 코드가 바뀌지 않음(folder-windows.ts focusin 한 줄), 전체 시험 통과만 확인.

볼 것의 ISSUE:
- ISSUE-011 고쳐짐(예): E11a(`이름 바꾸기` 150ms → window, 입력란 포커스), E11c(`태그` 150ms), E11b(0ms)·E11d(800ms), E11e·E11f(키보드 Enter·Space) 모두 창 활성. spec 시험 통과.
- ISSUE-012 고쳐짐(예): DESIGN 43줄 문장이 더해졌고 E12a~d가 그 문장과 맞음.

실행한 확인:
- 다시 읽기: `ls branches/056-feature-folder-windows/ && git log --oneline -8 && git status --short` → 문서 5개, HEAD a7db045, 깨끗함. PROJECT_CONTEXT·DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음. 코드·시험 읽기(folder-windows.ts, folder-window.ts, folder-windows.spec.ts, dock.ts, gallery.ts 편집, package.json, playwright 설정, fixtures, index.html), DOM 순서 `main#cards` → `#folder-window` → `#dock` → 사본 창
- diff: `git diff d668ff0...fc9893e --stat && git diff d668ff0...fc9893e` → 7개 파일 +105 −11(코드는 folder-windows.ts `fromAside(event.relatedTarget)`, 시험 7줄). `git rev-parse HEAD && git diff fc9893e HEAD --stat` → 기록 문서 3개만 다름. `git diff --name-status main...fc9893e` → 19개, 변경 표 파일 모두 있음
- 빌드·시험: `rm -rf dist && npm run build 2>&1 | tail -5` → `built dist/`. `npm run check > …/check.log 2>&1` → exit 0, `190 passed (5.7m)`, Test Files 29, Tests 331
- 경계 값: `npx playwright test --config …/scratchpad/pw.config.ts`(probe r.spec 4개, 같은 폴더의 이전 probe.spec도 함께 돌았으나 판단에 쓰지 않음), r3.spec·r4.spec(r2.spec은 잘못 잘라 SyntaxError, 실행 안 됨) — E11a~f·E11g·E11h·E11m·E12a~d 기대대로, E11i·E11j·E11k ISSUE-013, E11l 사본 창에서 Shift+Tab은 창 단추 → 독 단추 → 갤러리로 가며 window 그대로, E11n은 시험 타이밍 결과라 문제 아님
- 실행·검증 명령: 볼 것에 없어 하지 않음

발행한 ISSUE: ISSUE-013(차단)

## 서브 에이전트 5차

대상 커밋: 6598417 (리뷰: 서브 에이전트)

R별 판정:
- R4 거짓(경계): E11j(독에서 Shift+Tab → 갤러리 활성), 독 Esc, 설정 패널 Esc, 독 `태그`·`지우기`·`폴더로 옮기기`, 알림 `되돌리기`, Tab·Shift+Tab으로 설정 패널을 나갈 때(E13a~E13e, E13g~E13o)는 맞음. 설정 패널에서 연 `단축키` 창을 그 창의 `닫기`로 닫으면(키보드·마우스) 갤러리가 활성이 되고 창이 어두워짐(E13f, E13f2, E13f3, ISSUE-014).
- R9 참: `npm run build` 종료 0, `npm run check` 종료 0(타입 검사, 단위 331개, 브라우저 191개, 실패 0).
- R1~R3, R5~R8 참으로 봄: 이번 diff는 focusin 규칙과 시험 한 개만 바꿨고 전체 시험 통과(경계 값은 범위 밖).

볼 것의 ISSUE:
- ISSUE-013 고쳐짐(예): E11j가 갤러리 활성·Esc로 창이 닫히지 않음(E13a3, spec 60번), E11i(독 Esc)·E11k(설정 Esc)는 창 활성 유지(E13b, E13c). R4·DESIGN 41줄·IMPLEMENTATION 7줄이 같은 규칙. 그 규칙의 "대화 상자가 동작하며 옮긴 포커스"가 단축키 창 닫기에서 지켜지지 않음(ISSUE-014).

실행한 확인:
- 다시 읽기: `ls branches/056-feature-folder-windows/ && git log --oneline -8 && git status --short` → 문서 5개, HEAD 70bbf0c, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음. `git show 6598417:src/gallery/folder-windows.ts | cat -n`, package.json·playwright 설정·§17, dock.ts·shortcuts-window.ts·gallery.ts·palette.ts·index.html 읽기, `git show main:src/gallery/gallery.ts | grep -n "function closePanelOnEscape" -A14`, find-sort.spec 읽기
- diff: `git diff --stat fc9893e...6598417 && git diff fc9893e...6598417` → 8개 파일 +107/−15. `git diff --stat 6598417 HEAD` → FIXES·ISSUES·REVIEW만 다름. `git diff --name-status main...6598417` → 19개, 변경 표 15개 모두 있음. DECISIONS 056 절과 어긋남 없음
- 빌드·시험: `npm run build > …/build.log 2>&1` → build exit 0. `npm run check > …/check.log 2>&1` → Vitest 29·331, Playwright 191 passed (6.4m), ✘ 0, check exit 0
- 경계 값: `npx playwright test -c …/scratchpad/rv/pw.config.ts`(rv/edge.spec.ts, 1440×1000; 같은 폴더의 이전 spec도 돌았으나 쓰지 않음, E13f2는 시험 실수로 실패해 고친 뒤 `--grep "E13(f2|f4|m|n|o) "` 5 passed) — E13a3·E13a2·E13b·E13b2·E13c·E13d·E13e·E13g·E13h·E13i·E13j·E13k·E13m·E13n·E13o 기대대로, E13f·E13f2·E13f3 ISSUE-014, E13f4 focusin 기록 `BUTTON#palette-button <- null`
- 실행·검증 명령: 볼 것에 없어 대조하지 않음

발행한 ISSUE: ISSUE-014(차단)

## 서브 에이전트 6차

대상 커밋: 2484c73 (리뷰: 서브 에이전트)

R별 판정:
- R4 거짓: ISSUE-014 경로(E14a~c), 설정 패널 Esc(E14e), 독 Esc(E14h), 독 `이름 바꾸기`·`태그`가 입력란을 엶(E14g-open, E14m-open)은 창 활성 유지. 창에서 Shift+Tab(E14i), 갤러리 안 방향키(E14j2), 창 타일에서 `/`(E14k), 입력란에서 Tab(E14n), 갤러리 타일에서 F2(E14o)는 갤러리 활성, 앞 포커스가 없을 때 `/`(E14k2)는 창 활성 그대로. 독이 연 갤러리 입력란을 Esc·Enter로 끝내면 창 활성 그대로(E14g-esc, E14g-enter, E14m-esc)인데 DESIGN 41줄은 "편집을 끝냄"을 갤러리 활성으로 적음(ISSUE-015).
- R9 참: `npm run build` 통과, `npm run check` exit 0(tsc, 단위 29파일 331개, 브라우저 192개 6.3m), HANDOFF·IMPLEMENTATION의 192와 같음.
- 그 밖의 R: 이번 diff의 코드 변경은 folder-windows.ts focusin 조건 한 곳, 전체 시험 통과만 확인.

볼 것의 ISSUE:
- ISSUE-014 고쳐짐(예): E14a·E14b·E14c 모두 front=window, 활성 `folder-window`, 포커스 `#palette-button`, focusin `palette-button <- null`, spec(folder-windows.spec.ts:384) 통과.

실행한 확인:
- 다시 읽기: DESIGN·IMPLEMENTATION 읽음. `ls branches/056-feature-folder-windows/ && git log --oneline -12 && git status --short` → 문서 5개, HEAD b6a4ec6, 깨끗함. ISSUES·FIXES의 ISSUE-014, folder-windows.ts·shortcuts-window.ts·inline-edit.ts·tag-editor.ts·gallery.ts 편집 끝·dock.ts·palette.ts·index.html·시험·fixtures 읽음. DECISIONS 056 절에 포커스 규칙 문장 없음. `closePanelOnEscape` 제외 조건이 main과 같음
- diff: `git diff 6598417...2484c73 --stat && git diff 6598417...2484c73` → 8개 파일 +71 −15. `git diff 2484c73 HEAD --stat` → 기록 문서 3개만. `git diff --name-status main...2484c73` → 19개, 변경 표 파일 모두 있음
- 빌드·시험: `rm -rf dist && npm run build 2>&1 | tail -5` → `built dist/`. `npm run check > <S>/check.log 2>&1` → exit 0, Test Files 29, Tests 331, 192 passed (6.3m)
- 경계 값: `npx playwright test --config <S>/pw.config.ts`(r6.spec 13 passed, r6b.spec 5 passed, 기록용) — E14a~c·E14e·E14g-open·E14m-open·E14h·E14i·E14j2·E14k·E14k2·E14n·E14o 기대대로, E14g-esc·E14g-enter·E14m-esc ISSUE-015(focusin `A.card-link <- null`), E14l2(다른 탭에 갔다 옴) window, E14j·E14k-afterHeader/fromNowhere·E14l은 준비 잘못으로 판단에 쓰지 않음
- 실행·검증 명령: 볼 것에 없어 하지 않음

발행한 ISSUE: ISSUE-015(차단) — 기록 폴더 안 DESIGN만 고쳐 다시 읽고 확인됨(FIXES 참고)
작업 밖 원인: 단축키 창(설정이나 `?`로 연 것)을 Esc로 닫으면 활성 폴더 창도 함께 닫힘(E14d·E14f). `closePanelOnEscape` 제외 조건이 main과 같고 shortcuts-window.ts는 이 작업에서 바뀌지 않아 코드로는 기본 브랜치에서도 같음(기본 브랜치에서 실행하지는 않음). 브라우저 UI(주소창 등)에서 Tab으로 페이지에 들어오는 포커스는 Playwright로 재현할 수 없어 확인 못함. 둘 다 문제로 쓰지 않음.
A 확인: `git diff --name-only 2484c73 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: 2484c73

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
