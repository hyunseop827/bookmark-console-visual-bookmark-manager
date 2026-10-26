# 010 태그 편집기를 입력란 하나 모양으로와 Backspace 두 번 삭제
상태: 병합 가능

## A 1차

대상 커밋: 060649a (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `tag-editor.ts:33-46` 칩 목록과 입력란을 `.card-tags-form-field`에 담음, `gallery.css:221-231` 상자 테두리·flex-wrap·칩 목록 `display: contents`, `:272-281` 입력란 테두리·배경 없음·`width:0; flex:1 0 4em`. 경계 값 L0·L1 위치 측정에서 여러 줄이어도 입력란이 마지막 칩과 같은 줄 오른쪽
- R2 참: `tag-editor.ts:140-145` 빈 입력란·칩 있음에서 첫 Backspace `mark(true)`, 두 번째 `setTags`로 삭제·저장, `setTags`의 `mark(false)`(78행)로 다음 칩은 강조 없음. e2e와 경계 값 S2로 저장 확인
- R3 참: 보조 키 아닌 keydown(146행), input(113행), compositionstart(104-107행), ×(`setTags` 78행)에서 풂. E2(Delete)·E3(Ctrl·Alt 유지, Ctrl+A 풂)·E4(insertText)·E6(Enter)·E7(Tab) 모두 지움 없음
- R4 참: 기존 tags·rename e2e 통과, Enter·Escape·포커스 이탈 닫기와 바로 저장을 경계 값으로 확인
- R5 참: `npm run check` 통과

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN.md(R 5개)·IMPLEMENTATION.md, `.workflow/PROJECT_CONTEXT.md` §17, package.json, docs/DECISIONS.md. 규칙 문서(CHANGELOG·CONTRIBUTING) 없음
- diff: `git diff --name-status main...060649a` → branches/010 문서 3개(A), docs/DECISIONS.md·src/gallery/gallery.css·src/gallery/tag-editor.ts·tests/e2e/tags.spec.ts(M), 변경 표 4개 파일 모두 있음. `git diff main...060649a`(길어 파일로 저장해 전체 읽음), `git diff main...060649a -- src docs`, `git diff main...060649a -- tests`(나눠 다시 읽음)
- 빌드·시험: `git rev-parse --short HEAD && git status --short && npm run check 2>&1 | tail -40` → HEAD 060649a, 깨끗, e2e 39 passed (58.4s). `npm run typecheck` → 오류 없음. `npm test` → Test Files 10 passed, Tests 153 passed
- 경계 값: `npx playwright test -c /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/200a07af-73d8-4082-8db9-23bd8e1dd4c0/scratchpad/e2e/playwright.config.ts`(첫 실행 `@playwright/test`를 못 찾아 실패, 임시 폴더에 node_modules 심볼릭 링크 뒤 통과, 같은 폴더의 전 boundary.spec.ts·many.spec.ts도 통과했으나 판정에 안 씀), 같은 설정에 `store.spec.ts` 더해 다시 실행 → 통과. 스크린샷이 프로젝트 루트 `out/l2.png`에 생겨 본 뒤 `rm out/l2.png && rmdir out`, `git status --short` 깨끗. E1 "xy"에서 Backspace → 값 "x"·강조 0·칩 그대로, 한 번 더 → "", 강조 0 / E2 강조 중 Delete → 풀림·지움 없음 / E3 Control·Alt만 → 유지, Ctrl+A → 풀림 / E4 insertText "p " → 풀림, 칩 p 추가 / E5 강조 중 상자 빈 곳 클릭(정하지 않음) → 포커스 입력란·강조 유지, 다음 Backspace에 p 삭제 / E6·S1 강조 중 Enter → 닫힘, 저장소 ['a','b','c'] / E7 강조 중 Tab → 닫힘·지움 없음, 다시 열면 강조 0 / E8·S3 강조 중 카드 밖 클릭 → 닫힘·지움 없음 / S2 Backspace 두 번 → 저장소 ['a','b'] / E9 "ab" 뒤 Backspace 누르고 있기(정하지 않음) → 값 ""·칩 c 삭제 / E10 강조 중 Alt+Backspace → b 삭제 / L1 긴 칩 7개 → 마지막 칩 x47~150·y296, 입력란 x154·y294.7 / L2 60자 태그(정하지 않음) → 칩 381px가 상자 211px 밖으로, ×는 가로 스크롤 없이 안 보임
- 실행·검증 명령: §17 build·typecheck·test·test:e2e·check가 package.json scripts와 맞음

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고), ISSUE-003(권고)

## A 2차

대상 커밋: 8388a02 (리뷰: 서브 에이전트)

R별 판정:
- R6 참: `tag-editor.ts:108-115` `addTags`(`room = max(10, 현재 개수)`, 넘친 것 돌려줌), `:117-123`·`:165` 돌려받은 것을 입력란에 남김, `:55-64` 안내(`role="status"`, 3초), `:151` 닫을 때 버림. e2e "a bookmark takes up to ten tags…"·"tags saved over the limit elsewhere…" 통과, 경계 값 E1~E4 기대대로
- R7 참: `:47-50` aria-label "빈 칸에서 Backspace를 두 번 누르면 마지막 태그 삭제, 10개까지", `:172` `!event.repeat`로 반복은 강조만, `gallery.css` 칩 `max-width:100%`·`min-width:0`·span 말줄임·`×` `flex:none`, 칩 `title`. e2e 2건과 E5·E6 통과
- R1·R2·R3·R4 참: 관련 e2e(33~37번, rename.spec 전부) 통과
- R5 참: `npm run check` 통과
- ISSUE-001 고쳐짐(예): `tag-editor.ts:49`, E5d 실제 값, e2e `/Backspace를 두 번/` 검사
- ISSUE-002 고쳐짐(예): `tag-editor.ts:172`, E5에서 반복 3회 뒤 강조만, 실제 누름에 삭제, 다음 칩 강조 풀림
- ISSUE-003 고쳐짐(예): `gallery.css:242-243`·`:251-256`·`:264`, E6(폭 360px, 한글·영문 50자 칩) 상자 오른쪽 321.1, 칩 313.9, `×` 311.8, `×` 폭 18.5px

실행한 확인:
- 다시 읽기: `git rev-parse --short HEAD` → 3b0f40e, `git status --short` → 변경 없음, `git diff --stat 8388a02 3b0f40e` → FIXES.md·ISSUES.md만, `git log --oneline main..8388a02` → 커밋 4개, `ls`, `ls docs` → 규칙 문서 없음, docs/DECISIONS.md는 이번 작업에 맞게 고쳐짐
- diff: `git diff 060649a...8388a02 --stat` 및 `git diff 060649a...8388a02` → 8개 파일, +260/-20, `git diff 060649a...8388a02 -- src docs` → 다시 읽음, `git diff --name-status main...8388a02` → 추가 기록 문서 4개, 수정 docs/DECISIONS.md·src/gallery/gallery.css·src/gallery/tag-editor.ts·tests/e2e/tags.spec.ts, 변경 표와 일치
- 빌드·시험: `npm run check` → 타입 검사·단위·e2e 43개 통과(1.2분), `npm run typecheck` → 통과, `npm test` → 파일 10개·시험 153개 통과
- 경계 값: `npx playwright test --config $TMPDIR/rv010/pw.config.mjs`(첫 실행 ESM 설정 없어 불러오지 못함, 폴더에 package.json `type: module` 넣고 다시 실행 6개 통과, 끝난 뒤 지움). E1 빈 편집기에 15개 붙여넣기 → 칩 10·입력란 "p11 p12 p13 p14 p15"·안내 / E2a 9개에서 "a b c " → 칩 10·입력란 "b c"·안내 / E2b 10개에서 기존 "t3"+Enter → 입력란 ""·안내 없음 / E2c 10개에서 "x," → "x" / E2g 10개에서 기존 "t1 " 한 글자씩 → "" / E3a 9개·입력란 "x y"·Escape → t1~t9와 #x / E3b 10개·"z"·밖 누름 → 10개·z 없음 / E4 첫 초과 2초 뒤 다시 초과 → 첫 초과 약 5.3초 뒤 사라짐 / E5 a·b에서 반복 3번 → 실제 누름 → 한 번 더 → 강조 1 → ["#a"] 강조 0 → 강조 1 / E6 위 수치 / E2d 10개에서 "#x " → 문구 그대로면 "#x", 결과 "x" / E2e 10개에서 60자+공백 → 문구 그대로면 60자, 결과 50자 / E2f 10개에서 "Xy xY " → 문구 그대로면 "Xy xY", 결과 "Xy"
- 실행·검증 명령: 볼 것 아님(쓴 명령은 모두 그 절의 것이고 동작함)
- A 확인: `git diff --name-only 8388a02 HEAD -- . ':!branches/'` → 비어 있음

발행한 ISSUE: ISSUE-004(권고)

## 최종 확인

대상 커밋: 8388a02

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
