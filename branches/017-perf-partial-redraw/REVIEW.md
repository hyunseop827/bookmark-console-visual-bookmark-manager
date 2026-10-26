# 017 북마크가 바뀔 때 다시 그리기 줄이기
상태: 병합 가능

## A 1차

대상 커밋: 5f3dd11 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: redraw.spec 1번(이름 바꾼 카드만 새로, 유튜브 썸네일 카드는 같은 요소), E4 주소 변경도 그 카드만.
- R2 참: redraw.spec 1번(생성·이동·삭제), E4 폴더 안으로 옮김.
- R3 거짓: 수가 바뀌면 다시 만들고 안의 이름만 바뀌면 그대로는 redraw.spec 2번으로 맞음. 그러나 폴더 이름이 바뀌었는데 타일을 다시 만들지 않아 틀린 이름이 남는 경우가 있음(ISSUE-001).
- R4 참: redraw.spec 3번, E4 검색 화면 전환에서 기존 카드 재사용·폴더가 바뀐 카드만 새로.
- R5 참: redraw.spec 4번(2,000개 중 1개 → 새 카드 1개).
- R6 거짓: `npm run check` 통과, 포커스 되돌리기(E2)·빈 화면 문구(E3)는 전과 같으나 ISSUE-001의 경우 화면이 전과 다름.

실행한 확인:
- 다시 읽기: `ls`, `grep`, `sed`, `cat`으로 파일 읽음. 변경 표 4개 파일이 diff에 있음, 요청에 없는 새 동작 없음(빈 문구·숨김 풀기는 DESIGN.md에 있음), CHANGELOG·형식 규칙 문서 없음
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...5f3dd11` → A branches/017 DESIGN·IMPLEMENTATION·REVIEW, M docs/DECISIONS.md, M docs/HANDOFF.md, M src/gallery/render.ts, A tests/e2e/redraw.spec.ts. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...5f3dd11` → 읽음
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → tsc 통과, Vitest 12개 파일 181개, 빌드 뒤 Playwright 71개 통과(2.4분), exit 0
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/playwright test --config /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/e2e/pw.config.mjs` 3번(1차는 리뷰 쪽 스크립트 선택자·문구 실수로 E1·E4 실패, 2차 E1 실패·E2~E4 통과, 3차 `-g E1` E1 실패). E1 폴더 X→Y 저장 뒤 다시 그리기 전에 크롬이 X로 돌아옴 → 기대 X → Y로 남음(ISSUE-001). E2 태그 버튼에 포커스가 있는 카드 C를 맨 앞으로 → 같은 요소 [C,A,B], 포커스 유지. E3 폴더 창 마지막 북마크 지움 → `빈 폴더입니다.` 하나, 다시 추가 → 카드 하나, 바깥 화면 모두 지움 → `북마크가 없습니다.` 하나, 다시 추가 → 카드 하나. E4 주소 변경·빈 제목(호스트 표시)·폴더 안으로 옮김·검색 화면 전환(메타 `c.example · 북마크바 / F`) 모두 맞음
- 실행·검증 명령: PROJECT_CONTEXT §17 명령(npm ci, build, typecheck, test, test:e2e, check)이 package.json scripts와 맞음
- 작업 밖 원인: 없음. E1의 017 전 동작은 main을 실행하지 않고 코드(`replaceChildren`으로 전부 다시 그림)로 판단

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## A 2차

대상 커밋: b5c13a6 (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 5f3dd11, 볼 것 ISSUE-001, R3·R6.

R별 판정:
- ISSUE-001 고쳐짐: `gallery.ts:551`이 `setFolderCardTitle` 바로 뒤에 `delete card.dataset.signature`. `render.ts:232`는 서명이 같을 때만 다시 써서, 서명이 없으면 다음 다시 그리기에서 크롬 제목으로 새로 만든다. 새 시험 `redraw.spec.ts:145` 통과. 이름을 바꾸지 않고 저장하면 `inline-edit.ts:85`가 commit하지 않아 서명을 쓸데없이 지우지 않음.
- R1·R2·R4·R5 참: `redraw.spec.ts:39`·`:105`·`:125` 통과.
- R3 참: `redraw.spec.ts:79` 통과. E3 이름을 바꾼 뒤 다시 그리면 서명이 `["folder","🎵 노래",1,1,true]`로 다시 생기고, 그 뒤 안의 북마크 이름만 바꾸면 폴더 타일은 같은 요소. E2 폴더 창 안 하위 폴더도 크롬 이름으로 맞춰짐.
- R6 참: `npm run check` 통과(타입 검사, 단위 181/181, 브라우저 72/72). 그 자리에서 고친 폴더 타일도 크롬과 같은 이름.

실행한 확인:
- 다시 읽기: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...b5c13a6` → 변경 표 5개 파일 모두 있음
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff 5f3dd11...b5c13a6` → `docs/HANDOFF.md`(브라우저 시험 수 71 → 72), `src/gallery/gallery.ts`(서명 지우기 3줄), `tests/e2e/redraw.spec.ts`(시험 1개)
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → `built dist/`. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → tsc 통과, vitest 181 passed, playwright 72 passed (2.8m)
- 경계 값: `npx --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project playwright test --config /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/e2e/pw.config.mjs` → 4개 통과. E1 아이콘 🎵→🎮 저장과 동시에 다른 카드 태그 버튼으로 다시 그리기를 미룸, 그 사이 크롬에서 `🎵 음악`으로 되돌리고 새 북마크, Esc → 기대 🎵·`음악` → 🎵·`음악`. E2 폴더 창 하위 폴더 `재즈`→`블루스` 뒤 같은 방식으로 되돌림 → 기대 `재즈` → `재즈`. E3 `노래`로 바꾸고 다시 그린 뒤 안의 북마크 이름 바꿈 → 기대 같은 요소 → `["5","6"]` 같은 요소. E4 `노래`로 바꾸고 미루는 사이 크롬에서 `📚 책` → 기대 `책`·📚 → `책`·📚
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인: 없음

발행한 ISSUE: ISSUE-003(권고)

## A 3차

대상 커밋: 21af5e2 (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 b5c13a6, 볼 것 ISSUE-003, R3.

R별 판정:
- ISSUE-003 고쳐짐: `docs/DECISIONS.md:101`의 017 절에 그 자리에서 고친 폴더 타일 규칙이 더해짐. 코드(`gallery.ts:544-551`, `committed && forFolder`에서 `setFolderCardTitle` 다음 `delete card.dataset.signature`)와 DESIGN.md 설계와 이유, `IMPLEMENTATION.md:10`과 맞음.
- R3 참: `redraw.spec.ts:79`·`:145` 통과, 결정 기록이 설계와 맞음.
- R1·R2·R4·R5·R6 참: 이번 diff는 기록 문서만 바꿈(`src`·`tests`는 대상 커밋과 같음), `npm run check` 전체 통과.

실행한 확인:
- 다시 읽기: `ls /Users/hyunseop/Developer/Projects/chrome-extension-project/branches/017-perf-partial-redraw/` → DESIGN.md, FIXES.md, IMPLEMENTATION.md, ISSUES.md, REVIEW.md. DESIGN·IMPLEMENTATION·ISSUES·FIXES를 Read 도구로 읽음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --stat 21af5e2 HEAD` → branches/017의 FIXES·IMPLEMENTATION·ISSUES·REVIEW만 다름(4개 파일, +34 −2). `grep -n -B8 -A6 "signature" /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/gallery.ts` → 549-551줄 서명 지우기 확인
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff b5c13a6...21af5e2` → branches/017 문서와 `docs/DECISIONS.md`(+1줄)만, src·tests 변경 없음
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → exit 0, tsc 통과, Vitest 12개 파일 181개, 빌드(`built dist/`) 뒤 Playwright 72개 통과(2.7분)
- 경계 값: 없음(문서만 바꿈, 관련 동작은 `redraw.spec.ts:145`로 확인)
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인: 없음
- A 확인: `git diff --name-only 21af5e2 HEAD -- . ':!branches/'` → 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-003 확인됨)

## 최종 확인

대상 커밋: 21af5e2

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
