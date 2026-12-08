# 059 검색창 안의 보기와 목록 보기 독
상태: A 작업

## 서브 에이전트 1차

대상 커밋: 6b4646b (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 보기별 그림 규칙이 `.cards` 안으로(gallery.css:2603, 2618, 2654~2680, 2744), 독은 `.card-thumb`만 복사(dock.ts:117). search-scope.spec "the dock shows…" 통과.
- R2 참: 알약 안 `#scope`, `.rail-category` 없음, 태그가 없으면 레일 숨김(home.spec, keyboard.spec). B8에서 320~800px, ko·en 범위 이름 보임.
- R3 참: 범위 안 검색, 폴더 이름·위 폴더, `#` 낱말, 중복 순서, 검색어 유지, 범위 안 개수 낭독, 빈 범위(B1, B2, B5, B9, home.spec). 표기 차이는 ISSUE-004.
- R4 참: 결과를 폴더 창·폴더 타일·경로 단계에 놓으면 옮겨지고 결과 사이·목록 끝은 그대로(search-scope.spec, B6).
- R5 참: 결과·이름 정렬에서 안내가 보이고 끝나면 숨음, 홈·폴더 창에서는 안 보임(search-scope.spec, B6).
- R6 거짓(경계 값): 공백만 있는 검색창에서 첫 Esc에 홈으로 가지 않음(ISSUE-002).
- R7 참: tags.spec, B5(폴더 범위에서 칩 → 범위 전체, `#메모`).
- R8 참: keyboard.spec, home.spec 휠 시험, B7.
- R9 참: messages.ts ko·en, 단위 사전 시험, 영어 e2e.
- R10 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: `ls branches/059-feature-search-scope/ && git log --oneline -3 && git status --short && ls` → DESIGN·IMPLEMENTATION·REVIEW, HEAD 6b4646b, 깨끗함. `cat branches/059-feature-search-scope/DESIGN.md && echo ======= && cat branches/059-feature-search-scope/IMPLEMENTATION.md` → 읽음. 그 밖에 코드 읽기(`git show 6b4646b:src/gallery/gallery.css | grep -n "data-view"`, `… | sed -n 2590,2780p`, `git show 6b4646b:src/gallery/index.html | grep -n …`, `grep -n "clone\|card-thumb\|cloneNode\|card-title\|card-rename\|tags-form" src/gallery/dock.ts` → dock.ts:117만, `git show 6b4646b:tests/e2e/search-scope.spec.ts`, `git show 6b4646b:src/gallery/gallery.ts > S/gallery.ts` 뒤 grep·sed, `grep -n "live\|placement(" src/gallery/drag.ts`, `sed -n 150,360p src/gallery/drag.ts`, `grep -rn -e "card-thumb" -e "card-initial" -e "folder-thumb" -e "folder-paper-initial" src | grep -v "gallery.css"` → render.ts·dock.ts만(앞선 같은 grep은 zsh "no matches found"), `grep -n "cloneNode\|folder-window-cards\|className" src/gallery/folder-windows.ts`, `cat playwright.config.ts && sed -n 1,80p tests/e2e/fixtures.ts`, `grep -n "hidden" src/gallery/dock.ts`, `grep -n "export function parseSearch" -A30 src/gallery/search.ts`, `sed -n 1,45p tests/e2e/home.spec.ts …`, `sed -n 838,880p gallery.ts && grep -n "function rememberFocus" -A30 gallery.ts`, `grep -n "className = \|classList.add(" src/gallery/render.ts` → 폴더 타일 안에 `.card` 없음, 여는 것은 button, `ls *.md docs; ls | grep -i -E "change|contrib|readme"; head -40 README-workflow.md` → CHANGELOG·CONTRIBUTING 없음, 규칙 위반 없음, `git show efdf837 -- docs/HANDOFF.md | grep "^[+-]2026" | cut -c1-80` → HANDOFF "병합됨" 표기는 058과 같은 관례, `git grep -n -e "tag-all" -e "rail-category" -e "rail-separator" -e "rail.categories" -e "focusCategory" -e "setCategory" 6b4646b -- src tests scripts; git grep -n "category" 6b4646b -- src/gallery/gallery.ts` → 남은 참조는 시험의 "없음" 확인뿐, `grep -n "locator\|querySelector\|#[a-z-]*'" scripts/screenshots.mjs; ls scripts` → 영향 없음). `sleep 60; …`은 도구가 막아 실행 안 됨
- diff: `git diff --name-status main...6b4646b && git diff --stat main...6b4646b && cat .workflow/PROJECT_CONTEXT.md && cat package.json && ls docs` → 17개 파일(803+/253-), 변경 표 파일 모두 있음. `git diff main...6b4646b -- src/gallery/gallery.ts`, `git diff main...6b4646b -- src/gallery/index.html src/gallery/messages.ts src/gallery/rail.ts .workflow/PROJECT_CONTEXT.md docs/`, `git diff main...6b4646b -- src/gallery/index.html src/gallery/messages.ts src/gallery/rail.ts && git diff main...6b4646b -- docs/ | grep '^[+-]' | cut -c1-600`, `git diff main...6b4646b -- src/gallery/gallery.css`, `git diff main...6b4646b -- tests/e2e/home.spec.ts tests/e2e/keyboard.spec.ts tests/e2e/tags.spec.ts tests/e2e/drag-sort.spec.ts tests/e2e/edit-flow.spec.ts`, `git diff main...6b4646b > S/full.diff; wc -l S/full.diff; grep -n "^diff --git" S/full.diff` → 1847줄, 17개 파일, 전체 diff 읽음
- 빌드·시험: `npm run check > S/check.log 2>&1; echo "EXIT $?" >> S/check.log` → tsc 통과, vitest 30 files·340 passed, playwright 205 passed(5.4m), EXIT 0(`until grep -q "^EXIT" S/check.log; …`, `head -30 check.log; grep -n "Test Files\|Tests \|passed\|failed\|flaky\|skipped\|✘\|EXIT" check.log`로 확인)
- 경계 값: `npx playwright test --config S/pw.config.mjs`(41 passed, B5~B8이 이번 시험, 나머지는 S/e2e에 있던 임시 spec), `npx playwright test --config S/pw.config.mjs boundary.spec.ts -g "B1|B2|B3|B4"`(4 passed), `boundary2.spec.ts`(1 passed). 중복 "x" → 범위 순서 그대로 [zeta, x site, y, y copy], 제목 "중복 · ‘x’", 낭독 "중복 4개 중 4개"(전체 "x"는 맞는 정도 순); 중복 "copy" → [y copy]; 폴더 "음악 재즈"·"재즈 음악" → [재즈]; "공부 음악" → [] + 안내; "  재즈  " → [재즈], "폴더 · ‘재즈’"; "#" → 검색어 없음; "M1"·"example" → []; 폴더 범위 "재즈" + 검색창 Enter → 폴더 창이 열림 기대, 아무 일 없음(ISSUE-001); 태그 없음 "   " + Esc → 범위 전체 기대, 값만 지워지고 범위 그대로, 두 번째 Esc에 전체(ISSUE-002); 전체 "   " → 홈, × 없음; 태그 없음 "a.example" → "태그 없음 3개 중 1개", [A]; "b.example" → 맞는 것 없음 글, 0; 빈 중복 "zzz" → 빈 글만, 낭독 "중복 0개 중 0개"; 폴더 범위 칩 → 범위 전체, "#메모"; 칩이 눌린 채 태그 없음·중복 → "태그 없음 · #메모", "중복 · #공부"(ISSUE-004); 폴더 범위 "M1" 맞는 것 없음 → "‘M1’에 맞는 북마크가 없습니다."(ISSUE-005); 결과 A를 목록 끝·B 가장자리(95%) → 그대로; 음악을 자기 안 재즈에, 재즈를 이미 든 음악에 → 안 옮겨짐; 결과 A를 경로 단계 '음악'에 → [M1, 재즈, A]; 결과일 때 폴더 창 끌기 → 안내 없음; 결과 + 이름 정렬 → 결과 안내; Tab 홈 범위 → 검색창 → 설정, 결과 범위 → 검색창 → × → 설정, Shift+Tab 검색창 → 범위; ×에서 Enter → 홈, 포커스 검색창; 320·400·720·721·800px, ko·en, 중복 + 검색어 → 넘침 없음(en 320 글 칸 104px, en 721 136px); 폴더 300자 검색어(800 en) → 가로 스크롤 없음
- 실행·검증 명령: package.json scripts와 맞음. `npm run icons`·`package`·`screenshots`는 관련 없어 실행 안 함

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단), ISSUE-004(권고), ISSUE-005(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
