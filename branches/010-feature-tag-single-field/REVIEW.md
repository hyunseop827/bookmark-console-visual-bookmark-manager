# 010 태그 편집기를 입력란 하나 모양으로와 Backspace 두 번 삭제
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
