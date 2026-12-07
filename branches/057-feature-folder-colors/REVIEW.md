# 057 폴더 색
상태: 병합 가능

## 서브 에이전트 1차

대상 커밋: 10c92ca (리뷰: 서브 에이전트)

R별 판정:
- R1 참: e2e 1번(독 단추 순서, 창 제목, 견본 9개, 기본 골라짐). E: 기타 북마크 독 ["열기","색 바꾸기"], 창 제목 ‘기타 북마크’ 폴더 색. K: 영어 "Change color", Color of “A”, Default (by name)·Red….
- R2 거짓: 보통 입력(누르기·기본·방향키·Enter·Esc, A1~A3 빠른 연속 키)은 맞으나 방향키를 1분 안에 120번 넘게(키를 4~5초 누름) 누르면 색이 적용되지 않음(ISSUE-001).
- R3 참: 새로 고친 뒤 유지, `fc` 하나·8자리 키, 기본이면 항목 없음, 다른 PC 값 바로 보임, J 잘못된 `fc`는 오류 없이 무시. 지운 폴더 색이 남음(ISSUE-002).
- R4 참: 단위 시험, F 빈 이름·2000자·특수문자 이름도 8자리 키·새로 고친 뒤 유지.
- R5 참(확인한 경우): e2e 2번, I 색 있는 하위 폴더의 부모를 옮기거나 닫힌 동안 부모 이름을 바꿔도 따라감. 지운 폴더 색 자리로 이름을 바꾸면 남은 색을 받음(ISSUE-002).
- R6 참: e2e 창·하위 폴더 종이 `data-color`, K 계산값(라이트 색 있음 64/80/66 vs 기본 42/80/66, 다크 56/47/31 vs 36/30/15), M 창 아이콘 빨강 rgb(228, 93, 88)·색 없음 rgb(93, 156, 255).
- R7 참: H1(용량 102,388B)·H2(항목 496개) 모두 `폴더 색을 저장하지 못했습니다: 폴더 색을 더 저장할 자리가 동기화 저장 공간에 없습니다.`, 타일 색·`fc` 그대로.
- R8 참: `npm run build`, `npm run check` 통과(타입 검사, 단위 339, 브라우저 196).

실행한 확인:
- 다시 읽기: `ls branches/057-feature-folder-colors/ && git status --short && git log --oneline -3 && ls` → 문서 3개, 깨끗함, HEAD 10c92ca. DESIGN·IMPLEMENTATION·PROJECT_CONTEXT 읽음, 코드 읽기(gallery.ts 불러오기·색, topLevel, css 색 값, 저장소, 시험)
- diff: `git diff --name-status main...10c92ca && git diff --stat main...10c92ca && cat package.json && ls docs README* CONTRIBUTING* CHANGELOG* 2>/dev/null` → 19개 파일(831+/25−), `CONTRIBUTING*` glob 없음으로 종료 코드 1(출력 정상). `git diff main...10c92ca`(77.7KB 전체), `git diff main...10c92ca -- src/ | head -700` → 읽음. 변경 표 파일 모두 있음, 규칙 문서 없음
- 빌드·시험: `npm run build 2>&1 | tail -20` → `built dist/`. `npm run check > …/check.log 2>&1; echo "exit $?"` → tsc 통과, Test Files 30, Tests 339, 브라우저 196 passed (6.5m), exit 0
- 경계 값: 스크래치 e2e(A1~A3, B, C, E, F, H1, H2, I, J, K, L, M, N, N0, N2, O) — 위 판정과 ISSUE-001~006
- 실행·검증 명령: §17 명령이 package.json scripts와 모두 맞음

발행한 ISSUE: ISSUE-001~003(차단), ISSUE-004~006(권고)

## 서브 에이전트 2차

대상 커밋: 3dc2232 (리뷰: 서브 에이전트)

R별 판정:
- R2 참: O(방향키 140번, 40ms 간격) 창이 열린 동안 타일 teal, `fc` 쓰기 0번, 닫으면 1번, 알림 없음. P(저장된 색과 같은 색, 갔다가 돌아온 뒤 Esc) 쓰기 0번. e2e 통과.
- R3 참: O·N3 `fc` 한 항목·8자리 키, 다른 PC 변경 반영(N2, N3, D는 편집·끌기가 끝난 뒤). folder-colors e2e 7개 통과.
- R5 거짓: 이름 바꾸기·옮기기(e2e), C(닫힌 동안 지운 색 자리로 이름 바꾸기), S4(열린 상태에서 하나씩 맞바꾸기)는 맞음. 이름을 맞바꾸거나 연달아 바꾼 것이 한 번의 불러오기에 함께 잡히면(닫힌 동안이거나 한꺼번에) 한 색이 사라지고 남은 색이 다른 폴더로 감(S1, S2, S3, U, ISSUE-007).
- R5b 참: N2·N3·D 칸과 끌기 그대로, 끝난 뒤 새 색.
- R6 참: M 라이트·다크 활성 창 아이콘 rgb(228, 93, 88), 활성이 아닌 창 rgb(167, 101, 98).
- 참고: R7(Q 용량 가득에서 알림, 색 그대로), R8(build·check 통과).

볼 것의 ISSUE:
- ISSUE-001 고쳐짐(예): `colorTrial` 미리 보기, 닫을 때 한 번 저장(`gallery.ts:1606` `keepColorTrial`). O, P, Q(실패 시 알림·저장된 색 red로 돌아감).
- ISSUE-002 고쳐짐(예): 지운 폴더 색을 남기는 것·되돌리기가 DESIGN에 적힘. B, L이 설계와 같고 C는 열린·닫힌 상태 모두 빨강. 이 수정(`colorMoves` holders 규칙)으로 새 문제(ISSUE-007).
- ISSUE-003 고쳐짐(예): `showColors`가 편집·끌기 중이면 `reloadPending`(`gallery.ts:1593`). N2, N3, D.
- ISSUE-004 고쳐짐(예): `color.list` 없음, 남은 `color.*` 키는 모두 쓰임.
- ISSUE-005 고쳐짐(예): `docs/STORE.md:49`.
- ISSUE-006 고쳐짐(예): `gallery.css:2211`(특이도 0,4,1)이 056 규칙(0,3,1)보다 우선. M.

실행한 확인:
- 다시 읽기: `ls branches/057-feature-folder-colors/ && git log --oneline -8 && git status --short` → 문서 5개, HEAD b8071e1, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음. `cat src/storage/folder-color-store.ts && cat src/gallery/folder-colors.ts`, gallery.ts grep·sed
- diff: `git diff --stat 10c92ca...3dc2232 && git diff 10c92ca...3dc2232 -- src tests` → 13개 파일 +246/−30. `git diff 10c92ca...3dc2232 -- docs branches/057-feature-folder-colors/DESIGN.md branches/057-feature-folder-colors/IMPLEMENTATION.md`, `git diff 10c92ca...3dc2232 | wc -l` → 480줄 모두 읽음. `git diff --name-status 3dc2232 b8071e1 && git diff --name-status main...3dc2232 && cat vitest.config.ts playwright.config.ts` → HEAD는 FIXES.md만 다름, 변경 표 파일 모두 있음
- 빌드·시험: `npm run build` → `built dist/`. `npm run check` → tsc 통과, 단위 30파일 339개, 브라우저 199개(6.6m), exit 0
- 경계 값: `npx playwright test --config …/scratchpad/boundary/pw.config.mjs`(첫 실행은 ESM 설정으로 불러오기 실패, `package.json` `"type":"module"`을 만든 뒤 14개 실행), esbuild로 묶은 `moves.ts`를 node로 실행(U) — O·P·Q·C·B·L·T·S4·N2·N3·D·M 기대대로, S1·S2·S3·U ISSUE-007
- 실행·검증 명령: 볼 것에 없어 하지 않음. `grep -rn "color.list" src tests`와 키별 사용처 세기 → `color.list` 없음

발행한 ISSUE: ISSUE-007(차단), ISSUE-008(권고), ISSUE-009(권고)

## 서브 에이전트 3차

대상 커밋: 665c83e (리뷰: 서브 에이전트)

R별 판정:
- R5 참: `folder-color-store.ts:74-84` `move`가 원래 색을 먼저 모두 읽고 옮기는 키를 지운 뒤 함께 적용, `folder-colors.ts:77-94` `colorMoves`가 맞바꾸기·사슬에서 두 옮기기를 모두 냄. e2e `folder-colors.spec.ts:205`(닫힌 동안 맞바꾸기)·단위 `folder-colors.test.ts:108`(맞바꾸기, 사슬 두 순서) 통과, 경계 값 E2~E11 기대대로(E9 쌍둥이는 ISSUE-011).
- R8 참: `npm run check` 전체 통과.

볼 것의 ISSUE:
- ISSUE-007 고쳐짐(예): S1(e2e 55)·S2(E2)·S3(E3)·U(단위 108) 모두 각자 색. E4(열린 상태 맞바꾸기), E5(세 폴더 돌리기), E6(한쪽만 색), E7(부모 맞바꾸기 때 같은 이름 하위 폴더), E8(옮겨서 맞바꾸기), E10(지운 색 자리로 사슬)도 맞음.
- ISSUE-008 고쳐짐(예): `docs/DECISIONS.md:316-318`에 세 가지.
- ISSUE-009 고쳐짐(예): `folder-color-store.ts:3-5`, `:60`, `:69-73`, `gallery.ts:1547-1548`, `DESIGN.md:30`이 바뀐 동작과 맞음.

실행한 확인:
- 다시 읽기: `ls branches/057-feature-folder-colors/ && git log --oneline -8 && git status --short` → 문서 5개, HEAD 204e5dd, 깨끗함. 코드·문서 읽기(gallery.ts, playwright 설정, fixtures, 단위 시험, HANDOFF, DECISIONS)
- diff: `git diff 3dc2232...665c83e --stat && git diff 3dc2232...665c83e` → 9개 파일 +74 −27. `git diff 665c83e 204e5dd --stat && git status --short && git rev-parse --short HEAD` → FIXES·ISSUES·REVIEW만 다름. `git diff --name-status main...665c83e` → 변경 표 파일 모두 있음
- 빌드·시험: `npm run build 2>&1 | tail -15` → `built dist/`. `npm run check > …/check.log 2>&1; echo "exit=$?"` → exit=0(tsc, 단위 30파일 340개, 브라우저 200개 6.6m, folder-colors.spec 8개 통과, HANDOFF 수와 맞음)
- 경계 값: `npx playwright test -c …/scratchpad/pw.config.mjs`(`scratchpad/e2e/r5-edges.spec.ts`, 31 passed 중 이번 시험 E2~E11 11개, 나머지 20개는 전에 있던 spec이라 근거로 쓰지 않음) — E2·E3·E4·E5·E6·E7·E8·E10·E11 기대대로, E9 쌍둥이 중 하나의 이름만 바꾸면 남은 하나가 색을 잃음(ISSUE-011). `grep -n … tests/e2e/folder-colors.spec.ts tests/unit/folder-colors.test.ts` → 사슬은 단위 `:108-121`에만 있고 e2e에는 없음(ISSUE-010)
- 실행·검증 명령: 볼 것에 없어 하지 않음

발행한 ISSUE: ISSUE-010(차단), ISSUE-011(권고) — 둘 다 기록 폴더 안 DESIGN·IMPLEMENTATION만 고쳐 다시 읽고 확인됨(FIXES 참고)
A 확인: `git diff --name-only 665c83e HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: 665c83e

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
