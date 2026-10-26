# 009 태그 칩 입력과 깜빡임 없는 태그 반영
상태: 병합 가능

## A 1차

대상 커밋: 3ca5e7b (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `tag-editor.ts:21-82`가 칩·`×`(`태그 삭제: <태그>`)를 그리고 입력란에 포커스, e2e 통과. 경계 값: 태그 없는 카드 칩 0개, 태그 40개 카드에서 입력란이 보이게 스크롤
- R2 참: `tags.ts`의 `TAG_SEPARATOR` `[\s,，、]`·`splitTypedTags`, `tag-editor.ts`의 `takeTyped`가 조합 중엔 나누지 않고 `compositionend` 뒤 나눔, 조합 중 submit 무시. 단위·e2e·경계 값 맞음
- R3 참: keydown(Backspace)·list click(`×`), `lockCard`의 mousedown 막기로 포커스 유지. 경계 값(칩 없을 때 Backspace, 글자 있을 때 `×`) 맞음
- R4 참: 칩 변화마다 `options.save` → `store.setTags`(`gallery.ts` `openEditor`), e2e에서 `storedTags` poll, 새로 고침 뒤 유지
- R5 참: `finish`가 남은 글자를 `addTags` 후 닫음, Escape면 `returnFocusTo` 포커스. Tab으로 나가도 남은 글자 저장
- R6 참: 공백이 구분자라 새 태그에 띄어쓰기 없음, 원격 저장한 `lo fi`는 보이고 `×`로 지워짐(e2e)
- R7 참: `refreshTags`·`setCardTags`(`dataset.tags` 비교), e2e에서 카드·썸네일 요소 표시가 편집·원격 저장·필터 뒤에도 같음
- R8 참: 편집 중 `tagsPending` → 끝난 뒤 `refreshTags`, rename·tags·storage 시험 통과. 편집 중 필터는 미루고 닫은 뒤 적용
- R9 참: `npm run check` exit 0

실행한 확인:
- 다시 읽기: `ls branches/009-feature-tag-chip-input/ && cat …DESIGN.md …IMPLEMENTATION.md && ls && git diff --name-status main...3ca5e7b` → 11개 파일(기록 3, src 6, tests 2), 변경 표 8개 파일 모두 포함. `grep -n "normalizeTags" -A25 src/storage/metadata-store.ts; head -60 docs/HANDOFF.md; grep -n "태그" docs/DECISIONS.md; cat README-workflow.md | head -30`, `sed -n 1,12p docs/DECISIONS.md; sed -n 40,75p docs/DECISIONS.md`, `cat playwright.config.ts; sed -n 1,40p tests/e2e/fixtures.ts; sed -n 1,15p tests/e2e/tags.spec.ts; sed -n 240,330p src/gallery/gallery.ts; grep -n "card-tags-form\|card-rename-input" -A12 src/gallery/gallery.css` → 읽음
- diff: `git diff main...3ca5e7b -- src`, `git diff main...3ca5e7b -- tests branches`(출력 잘림), `git diff main...3ca5e7b -- tests` → 읽음
- 빌드·시험: `npm run check > …/scratchpad/check.log 2>&1` → exit 0, tsc 통과, Vitest Test Files 10 / Tests 153 통과, Playwright 37 통과
- 경계 값: `npx esbuild src/gallery/tags.ts --bundle --format=esm --outfile=$S/tags.mjs --log-level=warning && node $S/unit.mjs` → `#`·`##` → [], `#힙#합` → [힙#합], `C#` → [C#], `a A a` → [a], e+결합 악센트 → [é], 가×51 → 50자, 😀×60 → 50 코드포인트, NBSP·전각 공백 → [a,b], `0 -1 1.5 1e9` → 4개 그대로, split `# 힙합` → [] / `힙합`, `a,b,` → [a,b] / ``, `ab cd` → [ab] / `cd`, ` ` → [] / ``, `#` → [] / `#` 모두 기대대로. 정하지 않은 입력(ZWSP → [], `＃태그` → [＃태그], `a;b` → [a;b])은 007과 같은 처리. `npx playwright test --config=$S/e2e/pw.config.mjs` → 1회차 ESM 로드 오류, scratchpad에 package.json(type module) 더해 다시 실행 → 1 실패(리뷰 스크립트가 저장 전 원격 저장을 해 005의 미저장 편집 보호에 걸림), 3.5초 기다리게 고쳐 → 1 통과. `npx playwright test --config=$S/e2e/pw.config.mjs many` → 1 통과. e2e 경계 값: 태그 없는 카드 칩 0, 칩 없을 때 Backspace 아무 일 없음, `,,,  ，、` → 칩 없음·입력란 빔, `#` 뒤 Enter → 칩 없음·편집기 유지, 가×60+스페이스 → 50자 칩, `abcd` 커서 b 뒤 스페이스 → `ab` 칩·`cd` 남음, `cd` 있을 때 `×` → 칩만 지워짐·포커스 유지, Tab 나감 → `cd` 칩 저장, 바꾸지 않고 Escape → `#` 버튼 포커스·저장 없음, `cd` 검색 중 `cd` 칩 지움 → 편집 중 카드 보임·닫은 뒤 숨김, 편집 중 같은 카드 원격 저장 뒤 `로컬` 추가 → 편집기 쪽이 이김, 칩 40개 붙여넣기 → 편집기 안 스크롤·빈 곳 눌러도 안 닫힘, 태그 40개 카드 열기 → 입력란 보임, 옛 `lo fi` 카드에 `#LO`+NBSP+`FI,#lo` 붙여넣고 Escape → [lo fi, LO, FI], 새로 고침 → 유지. 모두 기대대로. ($S = 세션 scratchpad). 실제 한글 입력기 조합은 도구가 없어 흉내 낸 조합 이벤트로만 확인(병합 뒤 사용자 시험에서 확인)
- 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md; cat package.json; ls docs; ls *.md` → §17 명령이 package.json scripts와 맞음. `git status --short && git rev-parse --short HEAD` → 깨끗, 3ca5e7b

발행한 ISSUE: ISSUE-001(권고)

## A 2차

대상 커밋: bcafa0a (리뷰: 서브 에이전트)

R별 판정:
- R1~R8: 3ca5e7b...bcafa0a에서 소스·시험 코드가 바뀌지 않아(docs 2개와 IMPLEMENTATION.md만) 1차 판정 그대로
- R9 참: bcafa0a와 기록 폴더 밖 내용이 같은 HEAD(2922fa9)에서 `npm run check` 통과
- ISSUE-001 고쳐짐: `docs/DECISIONS.md:62-65` "태그 칩 입력 (009)" 절과 `:55` 바뀜 표시가 DESIGN.md R1~R7·구현(`tag-editor.ts:51` `tabIndex = -1`, `:103`·`:119` Escape 포커스)과 맞음, `docs/HANDOFF.md:51`의 `lockCard`(`inline-edit.ts:30`)·`tag-editor.ts` 위치 맞음, 변경 표의 두 docs가 `git diff --name-status main...bcafa0a`에 M

실행한 확인:
- 다시 읽기: `git rev-parse --short HEAD` → 2922fa9, `git status --short` → 비어 있음, `git diff bcafa0a HEAD --stat` → FIXES.md·ISSUES.md·REVIEW.md만, `grep -n "lockCard" src/gallery/*.ts | head; grep -n "openEditor" src/gallery/gallery.ts | head -3; grep -n "tabIndex\|tabindex\|Escape\|focus()" src/gallery/tag-editor.ts` → 위 근거의 줄, `ls README* CONTRIBUTING* CHANGELOG*` → zsh `no matches found: CONTRIBUTING*`(ISSUE-001과 무관해 다시 하지 않음)
- diff: `git diff 3ca5e7b...bcafa0a` → IMPLEMENTATION.md, docs/DECISIONS.md, docs/HANDOFF.md만(같은 호출 끝 `echo ===`가 zsh `(eval):1: == not found`로 exit 1, diff 출력은 온전), `git diff --name-status main...bcafa0a` → A 4개(기록 3, tag-editor.ts), M 9개, 변경 표 파일 모두 포함
- 빌드·시험: `npm run build` → `built dist/`, `npm run check`(두 번) → 두 번 모두 Test Files 10 / Tests 153 통과, Playwright 37 통과
- 경계 값: 없음(ISSUE-001은 문서 문제)
- 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` → 확인만(볼 것 아님)
- A 확인: `git diff --name-only bcafa0a HEAD -- . ':!branches/'` → 비어 있음

발행한 ISSUE: 없음

## 최종 확인

대상 커밋: bcafa0a

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
