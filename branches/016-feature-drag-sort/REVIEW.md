# 016 끌어서 옮기기와 정렬
상태: 병합 가능

## A 1차

대상 커밋: bfecb1a (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `placementAt` 반·1/4 나누기, `dropTile`이 앞은 index, 뒤는 index+1로 `chrome.bookmarks.move`. e2e 통과, E1a(B를 A 오른쪽 → 그대로), E1b(마지막 폴더 오른쪽 1/4 → 맨 뒤), E2a·E2c(이미 그 자리·자기 자신 → 그대로).
- R2 참: 폴더 가운데 → 그 안 끝. 기타 북마크 타일 0.1(시험)·0.95(E1c) → 안, 폴더도(E1d). 경로 단추는 북마크바 쪽 시험과 기타 북마크 아래 폴더 창(E6).
- R3 참: `drop-before`·`drop-into`·`tile--dragging` 붙음(E2a·E2b), 정렬 중 북마크·자기 자신 위는 표시 없음·바뀌지 않음(E2c·E2d). 모양은 `gallery.css`를 읽어 확인(화면은 찍지 않음).
- R4 참: 최상위 폴더·편집 중 카드는 시험, 검색 화면은 `draggableId`의 `searching` 검사와 시험, 관리 항목은 `isChangeable`·`render.ts`의 `draggable`을 읽어 확인(관리 북마크는 만들 수 없음).
- R5 참: `dropPlacement`의 `isInside`·`unmodifiable`·`dragged.parentId === node.id` 검사를 읽어 확인. 폴더를 자기 자신에 → 거절(E2c), 연 폴더는 경로 단추가 아님(E5c).
- R6 참: `#sort`, `aria-label` 정렬, 선택지 4개, 기본 북마크 순서, 세 화면 적용, 크롬 순서 그대로(e2e).
- R7 참: 폴더 먼저, 이름 순(한글 앞, 숫자, 대소문자 무시), 최신부터, 같은 값은 크롬 순서, 다른 최상위 폴더는 맨 뒤. 소수점·음수 이름은 ISSUE-001.
- R8 참: 섞기 중 새 북마크로 다시 그려도 기존 순서 유지(e2e), 섞기를 고르면 `shuffleRanks.clear()`.
- R9 참: 다시 열어도 최근 추가 유지(e2e), 저장된 shuffle 유지(E5b), 틀린 저장값은 북마크 순서(E5a).
- R10 참: 정렬 중 북마크 위는 아무 일 없음, 폴더 가장자리 0.1 → 안(e2e, E2d).
- R11 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: `ls -a /Users/hyunseop/Developer/Projects/chrome-extension-project /Users/hyunseop/Developer/Projects/chrome-extension-project/.workflow`, `cat /Users/hyunseop/Developer/Projects/chrome-extension-project/playwright.config.ts /Users/hyunseop/Developer/Projects/chrome-extension-project/tests/e2e/fixtures.ts`, `cat /Users/hyunseop/Developer/Projects/chrome-extension-project/vitest.config.ts; grep -n "folder-path-step\|folder-path-current" .../src/gallery/gallery.ts; grep -n "function isChangeable" -A12 .../src/gallery/bookmarks.ts`, `sed -n 290,320p /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/gallery.ts`, `ls .../docs .../branches; git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...bfecb1a; git -C /Users/hyunseop/Developer/Projects/chrome-extension-project log --oneline main..bfecb1a` → 변경 표 10개 파일 모두 있음, 커밋 하나. 규칙 문서는 DECISIONS·HANDOFF뿐(CHANGELOG 없음)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --stat main...bfecb1a` → 13개 파일 +765 −17. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...bfecb1a` → 전체 읽음(길어 파일로 저장), `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...bfecb1a -- src docs`, `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...bfecb1a -- tests branches/016-feature-drag-sort/REVIEW.md` → 나눠 읽음
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → 타입 검사 통과, 단위 181개, 빌드 후 브라우저 67개 통과
- 경계 값: `node /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/unit-edge.mjs` → 북마크 0.5025 → after, 199.9 → before, 폴더 정확히 0.25·0.75 → into(요청이 정하지 않음), 149.99 → before, 250.01 → after, 타일 밖 왼쪽·x=−1e9 → before, x=1e9 → after, 너비 0 → 북마크 after·폴더 into(정하지 않음, 화면에서 생기지 않음), 정렬 중 북마크 → undefined, 이름 ['', a10, a2, A1, 가] → 빈 이름·가·A1·a2·a10, B·b·A·a → A·a·B·b, 항목 9·10·09 → 09·9·10, 최근 추가 같은 값·0·큰 값 → 큰 값부터·같은 값은 크롬 순서, 섞기 같은 순위 → 크롬 순서, 섞기 폴더 먼저, `isSortOrder(' name')` → false, 이름 -1·0·1.5·1.10·100 → 실제 -1·0·1.5·1.10·100(ISSUE-001). `node -e "const c=new Intl.Collator('ko',{numeric:true,sensitivity:'base'});console.log(['1','-1','-5','0.9','1.10','1.5','10'].sort(c.compare))"` → -1, -5, 0.9, 1, 1.5, 1.10, 10. `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/playwright test --config /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/e2e/pw.config.mjs --output /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/e2e/out` → 6개 통과: E1a~E1d·E2a~E2d(위), E3a 끄는 동안 대상 지움 → `옮기지 못했습니다: Can't find bookmark for id.` 후 다시 그림, E3b 끄는 북마크 지움 → 같음, E4 B 이름 바꾸는 중 A를 C 오른쪽에 → 옮겨지고 이름 칸 닫힘(요청이 정하지 않음, R4와 맞음), E5a 저장값 NAME → bookmark, E5b shuffle 유지, E5c 재즈 창 경로 단추는 음악뿐, E6 기타 북마크 › OF › OG 창에서 X를 기타 북마크 단추에 → OF, X
- 실행·검증 명령: `grep -n -A25 "실행·검증 명령" /Users/hyunseop/Developer/Projects/chrome-extension-project/.workflow/PROJECT_CONTEXT.md` → 17절 명령이 `package.json` 스크립트와 맞음
- 작업 밖 원인: 없음. 관리 북마크(정책)는 시험 환경에서 만들 수 없어 R4·R5의 관리 항목은 코드로만 확인

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고)

## A 2차

대상 커밋: e588d06 (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 bfecb1a, 볼 것 ISSUE-001, R7.

R별 판정:
- ISSUE-001 고쳐짐: DESIGN.md R7, `docs/DECISIONS.md:94`, `sort.ts`의 `sortEntries` 주석이 "숫자 덩어리는 정수 값 순(소수점·부호는 보지 않음)"으로 바뀜. 코드 동작은 그대로(diff는 주석과 문서만). `git grep`으로 옛 문구 "숫자는 값 순"이 남은 곳 없음.
- R7 참: 고친 문구(정수 값 순, 소수점·부호 무시, 대소문자 무시, 같은 값은 크롬 순서)대로 동작(경계 값).
- R11 참: `npm run check` 통과. R1~R6·R8~R10은 동작 변경이 없어 다시 판정하지 않음, 전체 시험 통과.

실행한 확인:
- 다시 읽기: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status e588d06 HEAD` → 기록 폴더 파일만 다름(작업 트리 코드 = 대상 커밋). `sed -n 1,80p /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/sort.ts`, `sed -n 18,35p /Users/hyunseop/Developer/Projects/chrome-extension-project/tests/unit/sort.test.ts` → 읽음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project grep -n -e "값 순" -e "by value" e588d06 -- docs src tests README.md` → DECISIONS.md:94(고친 문구), tests/unit/sort.test.ts:21(시험 이름, ISSUE-003)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff bfecb1a...e588d06` → `docs/DECISIONS.md` 1줄과 `src/gallery/sort.ts` 주석만
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → `built dist/`. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check 2>&1 | tail -30` → e2e 67 passed (2.1m). `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check 2>&1 | grep -E "Test Files|Tests |error|passed|failed"` → 단위 12 파일 181개 통과, e2e 67 passed (2.2m)("error"가 든 줄은 통과한 시험 이름 하나)
- 경계 값: `node --experimental-strip-types /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/r7.mts` → ["1.10","1.5"] → 1.5, 1.10. ["-1","-5"] → -1, -5. ["10","9","1","0","007","7"] → 0, 1, 007, 7, 9, 10. ["A2","a10","a1"] → a1, A2, a10. ["Video 1.10","Video 1.5","Video 1.9"] → 1.5, 1.9, 1.10. 아주 큰 수 → 2, 99999999999999999999, 100000000000000000000. ["1.5","1.05"] → 같은 값이라 크롬 순서. 모두 기대와 같음. ["","1","b","가"] → "", 1, 가, b(요청·설계가 정하지 않음, 이번 diff가 바꾼 동작 아님)
- 실행·검증 명령: `grep -n -A15 "실행·검증 명령" /Users/hyunseop/Developer/Projects/chrome-extension-project/.workflow/PROJECT_CONTEXT.md` → 확인(볼 것에 들지 않음)
- 작업 밖 원인: 없음
- A 확인: `git diff --name-only e588d06 HEAD -- . ':!branches/'` → 출력 없음(0줄)

발행한 ISSUE: ISSUE-003(권고, 반박해 철회)

## 최종 확인

대상 커밋: e588d06

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
