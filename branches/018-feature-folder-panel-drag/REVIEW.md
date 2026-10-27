# 018 폴더 옆 패널과 폴더 안팎으로 끌어 옮기기
상태: 병합 가능

## A 1차

- 대상 커밋: f515cbc (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: `show()`로 열고 `folder-panel-open`이면 머리글·`#cards`·검색 결과 문구에 `margin-right: var(--panel-width)`, backdrop 제거. e2e "the folder opens as a panel beside the gallery…" 통과(`:modal` false, 패널 오른쪽 끝 1280, 바깥 목록이 패널 왼쪽, 바깥 폴더로 바꿈).
  - R2 참: e2e "tiles move out of the panel into the gallery…" 통과.
  - R3 참: 같은 e2e 통과. 단 ISSUE-001 경계에서 틀리게 동작.
  - R4 참: 단위(gapPlacement, nearestIndex)와 e2e "a drop in the gap…" 통과. 경계 시험에서도 틈 놓기 `drop-after` 표시 확인.
  - R5 참: 단위(edgeStep)와 e2e "dragging near the bottom edge…" 통과.
  - R6 참: `.cards`에 `grid-auto-rows: max-content`·`align-content: start`. e2e "a folder with many bookmarks…" 통과.
  - R7 참: 이름 정렬에서 B를 A 앞에 놓으면 순서 그대로·알림 문구 정확. 바깥 A를 패널 M1 앞에 놓으면 음악 끝(["M1","재즈","A"]).
  - R8 참: Esc·바깥 빈 곳 누르기·편집 중 Esc 기존 시험 통과. closePanelOnEscape가 editing·confirm·name 창·defaultPrevented·조합 중이면 넘김.
  - R9 참: `npm run check` 통과(tsc, 단위 186/186, e2e 77/77).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...f515cbc`, `git diff --stat main...f515cbc` → 12개 파일. `git diff main...f515cbc -- . ':!branches' ':!tests' | head -800`(잘려서 다시 읽음), `git diff main...f515cbc -- src > <scratchpad>/src.diff` 뒤 Read, `git diff main...f515cbc` → 전체 diff 62KB. IMPLEMENTATION.md 변경 표 9개 파일 모두 `--name-status`에 있음. `ls docs; git log --oneline -3 main -- docs/HANDOFF.md; git show 108acfb --stat`로 문서 관례 확인.
  - 빌드·시험: `npm run check` → typecheck 통과, 단위 통과, `npm run test:e2e`(빌드 포함) 77 passed (2.8m). `npm run typecheck && npm test` → 12 files, 186 passed.
  - 경계 값: `npx playwright test --config <scratchpad>/pw.config.mjs`(임시 spec 4개, 처음 ESM 오류로 실패해 scratchpad에 `{"type":"module"}` package.json을 두고 다시 실행). E1 패널에 음악을 연 채 바깥 음악 타일을 패널 M1 왼쪽 0.2에 놓음 → 놓기를 받지 않음 → M1에 `drop-before` 표시, 놓으면 `옮기지 못했습니다: Can't move a folder to itself or its descendant.`, 북마크 그대로. E2 패널 음악 > 재즈에서 바깥 음악을 J1 오른쪽 0.9·옆 틈에 놓음 → E1과 같음 → 같은 오류 문구, 틈에서 `drop-after` 표시, 이동 없음. E3 이름 정렬: B를 A 앞(0.1) → 이동 없이 알림 → 일치. 바깥 A를 패널 M1 앞 → 음악 끝 → ["M1","재즈","A"] 일치. E4 패널을 연 채 검색란에 x 입력 후 Esc → (설계상 닫힘) → 패널이 닫히고 검색어도 ""로 비워짐.
  - 실행·검증 명령: PROJECT_CONTEXT §17이 package.json의 build·typecheck·test·test:e2e·check와 맞음. 빠진 명령 없음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## A 2차

- 대상 커밋: beefee4 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 f515cbc, ISSUE-001·002)
  - ISSUE-001 고쳐짐(예): dropPlacement(245~246줄)에 `placement !== 'into' && node.parentId !== undefined && isInside(node.parentId, id)` 검사. `isInside`는 자기 자신도 참이라 패널이 끄는 폴더 자신·하위를 보일 때 모두 막음. E1·E2(정렬 중 포함) 표시·이동·상태 줄 오류 없음, E3·E4로 정상 앞·뒤 놓기 유지 확인. DESIGN.md "끌어 놓을 곳 찾기"·새 e2e 있음.
  - ISSUE-002 고쳐짐(예): closePanelOnEscape(368줄)가 `input, textarea, select`의 Esc를 넘김. E5·E7a 검색란 Esc는 검색어만 비우고 패널 유지, E7b 입력란 밖 Esc는 닫힘. DESIGN.md R8·"옆 패널", DECISIONS.md 반영.
  - R2, R3 참: 자기·하위 폴더 놓기 거절(E1, E2), 다른 폴더를 패널 타일 앞에 놓으면 그 자리(E3: 음악 = [공부, M1, 재즈]), 패널 안 하위 폴더 순서 바꿈(E4: [공부, 재즈, M1]).
  - R8 참: 검색란 Esc → 검색만 비움·패널 유지, 입력란 밖 Esc → 닫힘. 기존 Esc·바깥 빈 곳 누르기 시험 통과.
  - R9 참: 빌드·타입 검사·단위 186·브라우저 78 모두 통과.
  - 기록 문서: `git diff --name-status main...beefee4`가 IMPLEMENTATION.md 변경 표와 일치, 시험 수(186, 78)가 HANDOFF.md·IMPLEMENTATION.md와 같음.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...beefee4` → 기록 문서 3개(A), docs/DECISIONS.md, docs/HANDOFF.md, src/gallery/drag.ts, gallery.css, gallery.ts, index.html, tests/e2e/drag-sort.spec.ts, tests/e2e/folders.spec.ts, tests/unit/sort.test.ts(M). `git diff f515cbc...beefee4 --stat` → 7개 파일, 54줄 추가, 9줄 삭제. `git diff f515cbc...beefee4` → 읽음. `git status --short`, `git rev-parse --short HEAD` → HEAD beefee4, 기록 폴더 문서 3개만 바뀐 상태.
  - 빌드·시험: `npm run build` → `built dist/`. `npm run check` → 타입 검사 통과, `Test Files 12 passed (12)`, `Tests 186 passed (186)`, `78 passed (2.9m)`. `npm run check 2>&1 | grep -E "Tests |Test Files|error|passed|failed" | head` → 다시 실행해도 같음(186, 78).
  - 경계 값: `npx playwright test -c <스크래치패드>/pw/pw.config.mjs`(임시 시험 4개 모두 통과). E1 바깥 음악을 음악 패널 M1 오른쪽 85%에 놓음 → 표시 없음·이동 없음 → 표시 0개, 상태 줄 "", 북마크바 [A, 음악, 공부], 음악 [M1, 재즈]. E2 이름 정렬에서 바깥 음악을 재즈 패널 J1 왼쪽 15%에 놓음 → 표시 없음·이동 없음 → 표시 0개, 상태 줄 "", 재즈 [J1]. E3 바깥 공부를 음악 패널 M1 앞 → 음악 [공부, M1, 재즈] → 같음. E4 패널의 재즈를 M1 앞 → [공부, 재즈, M1] → 같음, 상태 줄 "". E5 빈 검색란 Esc → 패널 유지 → 유지. E6 정렬 select 초점에서 Esc → (요청·설계가 정하지 않음) → 패널 유지. E7a 검색란에 "음" 넣고 Esc → 검색어 비움·패널 유지 → 값 "", 유지. E7b 검색란 초점 뺀 뒤 Esc → 닫힘 → 닫힘.
  - 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md` → 17절 확인.
- A 확인: `git diff --name-only beefee4 HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음). ISSUE-003은 DESIGN.md를 다시 읽어 R8·"옆 패널"에 select가 적힌 것을 보고 확인됨.
- 발행한 ISSUE: ISSUE-003(권고)

## 최종 확인

대상 커밋: beefee4

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
