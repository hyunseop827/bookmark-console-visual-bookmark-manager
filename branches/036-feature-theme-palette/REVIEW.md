# 036 테마 팔레트 미리보기
상태: 병합 가능

## A 1차

- 대상 커밋: 398392a (리뷰: 서브 에이전트)
- R별 판정:
  - R1 거짓: 열기·닫기·`aria-expanded`·밖 누르기·처음 포커스는 맞으나, Esc 리스너가 `#palette`에만 있어 패널 빈 곳을 눌러 포커스가 body로 가면 Esc로 닫히지 않음(ISSUE-001).
  - R2 참: 다크 페이지에서 라이트 미리보기 rgb(237, 241, 248)·다크 rgb(6, 9, 20), 시스템 미리보기 2개, 점 다섯 이름·색 맞음(palette.spec), `previewsOf` 단위 통과.
  - R3 참: 남색 견본 다크 rgb(11, 18, 41)·라이트 rgb(230, 235, 247), 기본 견본 radial-gradient, 시스템이 바뀌어도 따라감, `solid-theme` 라이트 rgb(237, 241, 248).
  - R4 참: 누르면 고르고 `aria-checked`, Tab은 묶음마다 한 번, 방향키 돌아감(시스템에서 ↑ → 다크, 기본 배경에서 ← → 먹색), Home·End.
  - R5 참: theme.spec의 다른 탭 `localStorage.clear`, backdrop.spec의 다른 탭 따라가기 통과, 시스템 색 변경도 따라감.
  - R6 참: `grep -rn "#theme\|#backdrop" src tests` 없음(exit 1), theme.spec·backdrop.spec 통과.
  - R7 거짓: 패널 안 포커스의 Esc는 폴더 패널을 닫지 않고 600·360px 폭은 창 안이나, 낮은 창(360×500·360×600·600×450)에서 패널 아래가 창 밖으로 나가고 마지막 배경 줄이 잘림(ISSUE-002).
  - R8 참: `npm run check` exit 0.
- 실행한 확인:
  - 다시 읽기: `ls branches/036-feature-theme-palette/ && cat …/DESIGN.md …/IMPLEMENTATION.md` → 읽음.
  - diff: `git diff --name-status main...398392a` → 15개, 변경 표 12개가 모두 있음. `git diff main...398392a` → 읽음.
  - 빌드·시험: `npm run check > <scratchpad>/check.log 2>&1; echo EXIT $?` → EXIT 0, 23 files·281 passed, 114 passed (3.3m).
  - 경계 값: `npx playwright test --config <scratchpad>/pw.config.ts`(첫 실행은 config의 모듈 경로 오류, 고친 뒤 8 passed; 이전부터 남은 `edge2.spec.ts` 1개는 없어진 `#sound`를 찾다 실패, 이 작업과 무관), `… edge3` → 1 passed. 360×800 → 창 안 → [16,144,344,619] 통과. 600×800 → [16,144,436,619] 통과. 360×500 → 창 안 → bottom 524, 마지막 견본 509 실패. 360×600 → bottom 619, 견본 604 실패. 600×450 → bottom 474, 견본 459 실패. 1280×400 → [828,60,1248,340] 통과. 폴더 패널 연 채 팔레트 → 가려지지 않음 통과. 1500px 스크롤 뒤 열기 → 버튼 bottom 52·패널 top 60 통과. 제목을 눌러 포커스 body 뒤 Esc → 닫힘 → 닫히지 않음. 같은 조작에 폴더 패널 열림 → 팔레트만 닫힘 → 팔레트 남고 폴더 패널 닫힘. 테마 누른 뒤 Esc → 닫히고 버튼 포커스 통과. Enter로 열기 → 고른 테마 포커스 통과. 테마 누른 뒤 → (정하지 않음) → 열린 채. Tab 두 번으로 떠남 → (정하지 않음) → 열린 채. Home → system. 첫 항목 ↑ → dark. Shift+↓ → (정하지 않음) → system으로 움직임(029 라디오와 같아 문제 아님). `gallery.theme`='bogus' → system 하나 통과. 연 채 시스템 다크 → 남색 rgb(11, 18, 41) 통과.
  - 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md; cat package.json` → §17이 scripts와 모두 맞음. `grep -n "theme\|backdrop" scripts/screenshots.mjs` → `#theme`을 쓰지 않음. STORE·PRIVACY 문안은 메뉴 형태를 말하지 않음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단), ISSUE-004(권고)

## A 2차

- 대상 커밋: d7cc806 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 398392a, 볼 것 ISSUE-001~004
- ISSUE별: ISSUE-001 예(body 포커스에서 Esc → 팔레트만 닫히고 버튼 포커스, 검색어 그대로, 다시 Esc는 폴더 패널을 닫음 — `palette.ts:208`, `gallery.ts:513`). ISSUE-002 예(360×500·360×600·600×450 패널 bottom 484·584·434, 마지막 견본 469·569·419 — `palette.ts:171`). ISSUE-003 일부(고른 뒤 열림은 DESIGN에 적힘, 앞쪽 Tab으로 나가면 닫힘. 뒤쪽 Shift+Tab으로 버튼을 거쳐 나가면 닫히지 않음 → 다시 열림). ISSUE-004 예.
- R별 판정: R1 거짓(테마 → Shift+Tab → 버튼 → Shift+Tab → `#view`인데 패널이 열린 채; `palette.ts:222` focusout이 패널에만 있음). R7 참(볼 것 범위: 폴더 패널과 Esc·빈 여백, 360×500·360×600·600×450·1280×300·320×480·열린 채 줄이기에서 bottom이 창 높이−16, 마지막 견본 창 안, 가로 스크롤 없음). R8 참. R2~R6은 볼 것이 아니라 따로 보지 않음(전체 시험 통과).
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음.
  - diff: `git diff 398392a...d7cc806 --stat` → 8개, +131 −25. `git diff 398392a...d7cc806 -- src docs tests ':!branches'` → 읽음. `git diff 398392a...d7cc806 | wc -l` → 291. `git diff --name-status main...d7cc806` → 16개, 변경 표의 파일 모두 있음.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → exit 0, 23 files·281 passed, 117 passed (3.0m). `npm test` → 281 passed.
  - 경계 값: `NODE_PATH=$PWD/node_modules npx playwright test -c <scratchpad>/e2e/pw.config.ts <scratchpad>/e2e/edge.spec.ts` → 3 passed(첫 실행은 창 크기 바꾼 직후 재서 값이 섞여 200ms 기다리게 고쳐 다시 함; 이전 세션의 edge2.spec.ts는 `#sound`를 써서 실패, 무관). 검색어 abc·body 포커스 Esc → 닫힘·버튼 포커스·abc 그대로 → 같음. 폴더+팔레트 빈 여백 누름 → 둘 다 열림 → 같음. 이어 Esc → 팔레트만 닫힘 → 같음. 다시 Esc → 폴더 닫힘 → 같음. 닫힌 상태 Esc → 변화 없음 → 같음. 패널 안에서 `#search.focus()` → 닫힘 → 같음. 테마에서 Shift+Tab → 버튼·열림 → 같음. 한 번 더 Shift+Tab → 닫힘 → `#view`·열린 채(실패). 버튼에서 Tab → 첫 테마·열림 → 같음. 1280×300 → 창 안 → top 60·bottom 284·견본 269. 600×700 → top 144·bottom 619. 320×480 → top 188·bottom 464·견본 449·scrollWidth 320. 360×300 → bottom 284·견본 269. 360×200 → 최소 120px(설계대로) → bottom 264(창 밖 64px, 설계대로라 문제 아님). 1280×800에서 연 뒤 360×500 → 다시 맞춤 → bottom 484·right 344.
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-003 다시 열림(Shift+Tab으로 버튼을 거쳐 나가면 닫히지 않음)

## A 3차

- 대상 커밋: 808d7b6 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 d7cc806, 볼 것 ISSUE-003
- ISSUE-003 아니오(일부): Shift+Tab으로 버튼을 거쳐 나가면 닫힘은 고쳐짐(`palette.ts:223`~`:228`, E2·E3). 그러나 패널 뒤에 포커스 받을 것이 없으면(타일 0개) 마지막 견본에서 Tab으로 페이지 밖으로 나가도(`document.hasFocus()` false) 열린 채 남음 → 다시 열림. 원인: `relatedTarget` null을 모두 패널 안 빈 곳 누르기로 다룸.
- R별 판정: R1 거짓(위 한 경우). R2~R7은 이번 diff가 손대지 않음(전체 시험 통과). R8 참.
- 실행한 확인:
  - 다시 읽기: `ls branches/036-feature-theme-palette/ && cat …/DESIGN.md …/IMPLEMENTATION.md …/ISSUES.md …/FIXES.md` → 읽음. IMPLEMENTATION의 `:223`~`:228`과 FIXES는 코드와 맞음.
  - diff: `git diff d7cc806...808d7b6 && git diff --name-status main...808d7b6 && sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` → focusout을 버튼에도 걺, palette.spec Shift+Tab 두 번, 기록 문서. 변경 표 12개가 name-status 17개 안에 있음. `git rev-parse --short HEAD` → 5a43be5(808d7b6 뒤는 기록 커밋뿐).
  - 빌드·시험: `npm run check > <scratchpad>/check.log 2>&1; echo EXIT $?` → EXIT 0, 23 files·281 passed, 117 passed (3.0m).
  - 경계 값: `npx playwright test --config <scratchpad>/pw.config.ts` → edge 1 passed, edge3 1 passed(360×500·360×600·600×450 bottom 484·584·434, 폴더 패널+body 포커스 Esc → 팔레트만 닫힘), edge2는 이전 세션의 `#sound` 사본이라 실패(무관). `… edge.spec` → 1 passed. `… edge4.spec` → 2 passed(관찰용). E1 열기·Shift+Tab·Tab → 열림·테마 → 통과. E2 Shift+Tab 두 번 → 닫힘·#view → 통과. E3 Enter로 열기·Shift+Tab·Shift+Tab → 테마·버튼 열림·닫힘 → 통과. E4 연 채 버튼 Enter → 닫힘·버튼 포커스 → 통과. E8 닫힌 채 버튼 Tab → 변화 없음·#search → 통과. E9 제목 누름·Shift+Tab → 열림·버튼 열림 → 통과. 타일 1개 Tab 두 번 → 닫힘·card-link, Shift+Tab → 버튼 → 통과. 타일 0개 Tab 두 번 → 닫힘 → 열린 채(BODY, hasFocus false) 실패. (E6·E7은 조작이 뜻대로 되지 않아 판정에 쓰지 않음)
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-003 다시 열림(페이지 밖으로 나갈 때)

## A 4차

- 대상 커밋: 6d2b4cf (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 808d7b6, 볼 것 ISSUE-003
- ISSUE-003 예: `relatedTarget` null이면 바로 앞 패널 안 pointerdown이 있었을 때만 열어 둠(`palette.ts:224`~`:234`, `pressInside`를 setTimeout으로 되돌림). 타일 없이 Tab으로 페이지 밖에 나가는 경우는 `palette.spec.ts:193`이 확인(통과). 동작은 DESIGN R1·설계와 이유에 있음. IMPLEMENTATION의 `:222`~`:234`, FIXES의 ac2c5aa, HANDOFF 118개가 실제와 맞음.
- R별 판정: R1 참, R8 참(`npm run check` exit 0, 118 passed). 나머지 R은 이번 차이에서 관련 코드가 바뀌지 않음(전체 시험 통과).
- 실행한 확인:
  - 다시 읽기: `cat branches/036-feature-theme-palette/DESIGN.md …/IMPLEMENTATION.md …/ISSUES.md …/FIXES.md` → 읽음.
  - diff: `git diff 808d7b6...6d2b4cf --stat` → 8개(기록 문서 외 docs/HANDOFF.md, src/gallery/palette.ts, tests/e2e/palette.spec.ts). `git diff 808d7b6...6d2b4cf -- . ':!branches'` → 읽음. `sed -n '160,260p' src/gallery/palette.ts`·`sed -n '100,160p' …` → `show()`는 항목을 다시 만들지 않아 포커스 요소가 없어지지 않음. `git show 6d2b4cf:src/gallery/palette.ts | sed -n '220,235p' | cat -n` → 줄 번호 맞음. `git diff --name-status main...6d2b4cf` → 변경 표 12개 모두 있음. `git status --short` → 깨끗함.
  - 빌드·시험: `npm run check 2>&1 | tail -25` → exit 0, 118 passed (3.2m).
  - 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs`(첫 실행은 ESM 설정 문제로 시험을 못 찾음, `package.json` type module을 두고 다시 → 2 passed). E1 제목 누름 → 열림 → 열림(body 포커스). E2 이어 Tab → 열림 → 열림·배경 항목. E3 버튼에서 제목 누름 → 열림 → 열림. E4 여백 누른 뒤 Tab 세 번 → 안에서 열림·타일로 나가면 닫힘 → 같음(3번째 `A.card-link`에서 닫힘). E5 밖 (5,5) 누름 → 닫힘 → 닫힘. E7 누르기 없이 `blur()` → 닫힘 → 닫힘. E8 pointerdown 50ms 뒤 blur → 닫힘 → 닫힘. E9 배경 누름 → 열림 → 열림. E10 연 채 버튼 → 닫힘 → 닫힘. S1 360×500 패널 오른쪽 끝 누름 → 열림 → 열림. S2 이어 휠 → 열림 → 열림.
  - 작업 밖 원인: E6(다른 탭·창으로 바꿀 때 닫힘)은 Playwright에서 `bringToFront`로도 원래 페이지 `document.hasFocus()`가 true로 남아 흉내 낼 수 없음(측정: 열림, hasFocus true). 같은 경로(null, 누르기 없음)는 E7로 확인. 사용자 결정: "모든 작업은 알아서 처리합니다"에 따라 E6은 빼고 E7로 대신함.
  - 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md`·`grep -n '"check"\|"build"\|"test' package.json` → 맞음(볼 것 아님).
  - A 확인: `git diff --name-only 6d2b4cf HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 6d2b4cf

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
