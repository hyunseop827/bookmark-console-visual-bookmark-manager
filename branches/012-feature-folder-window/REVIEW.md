# 012 폴더 창과 폴더 관리, 삭제 확인
상태: 병합 가능

## A 1차

대상 커밋: ffd4f55 (리뷰: 서브 에이전트)

- R1 참: `src/gallery/bookmarks.ts`의 `topLevel`과 `gallery.ts`의 `load`·`tilesOf`가 북마크바 내용을 크롬 순서로 놓고 그 뒤에 비어 있지 않은 다른 최상위 폴더를 둔다. 요약은 `folderSummary`. folders.spec:44 통과, E6에서 `폴더 2`, `북마크 1,001`. 모바일 북마크 부분은 사용자가 뺀 확인.
- R2 참: `renderFolderWindow`·`openFolder`·`folderTrail`과 `index.html`의 `<dialog>`. folders.spec:66 통과, E4에서 `기타 북마크 › M폴더`, E5에서 옮기면 경로가 바뀜.
- R3 거짓: 검색어가 없을 때와 폴더 창에서는 동작(folders.spec:110 통과). 검색 중 `+ 새 폴더`는 폴더만 만들고 타일·입력란이 나오지 않음(ISSUE-001).
- R4 참: `openEditor`의 `kind === 'folder'`, 버튼은 `isChangeable`. folders.spec:44·:138 통과. 관리 폴더는 사용자가 뺀 확인(코드의 `unmodifiable` 검사만 봄).
- R5 참: `confirmDelete`·`deleteFromButton`과 확인 창(`autofocus` 취소). folders.spec:153 통과, E2·E6 문구가 R5대로, E2에서 확인 창 Esc는 확인 창만 닫고 지우지 않음.
- R6 참: `render`와 `applyFilter`. folders.spec:240과 tags.spec 통과.
- R7 참: folders.spec:266 통과, E5에서 옮기면 경로가 바뀌고 지우면 창이 닫힘.
- R8 참: rename.spec, tags.spec, folders.spec:203 통과. `refreshTags`는 문서 전체에서 카드를 찾음.
- R9 참: `npm run check` exit 0.

실행한 확인:

- 다시 읽기: `ls; ls branches/012-feature-folder-window/; cat branches/012-feature-folder-window/DESIGN.md branches/012-feature-folder-window/IMPLEMENTATION.md; git diff --name-status main...ffd4f55; git diff --stat main...ffd4f55` → 문서를 읽음, 14개 파일, 992줄 추가·45줄 삭제. `cat -n src/gallery/gallery.ts | sed ...`, `cat src/gallery/inline-edit.ts`, `grep -rn "이름 없는" ...`, `cat playwright.config.ts; ls tests/e2e; sed -n ... tests/e2e/folders.spec.ts`, `cat tests/e2e/fixtures.ts` → 코드를 읽음. `git log --oneline -8 -- docs/HANDOFF.md; git log --oneline -8 -- docs/DECISIONS.md; head -30 docs/HANDOFF.md; ls *.md; grep ...` → 규칙 문서는 `docs/DECISIONS.md`만 해당, "폴더 (012)" 절이 있음, CHANGELOG 없음
- diff: `git diff main...ffd4f55 -- src docs` → 본문을 읽음. 경로 없는 `git diff main...ffd4f55`는 실행하지 않고 `--name-status`·`--stat`(경로 없음)과 시험 파일 읽기로 대신함. 변경 표 11개 파일이 모두 `--name-status`에 있음
- 빌드·시험: `git rev-parse --short HEAD && npm run check` → ffd4f55, exit 0, typecheck 통과, 단위 10개 파일 159개 통과, e2e 53개 통과(1.5분, folders.spec 8개 포함). `git status --short` → 깨끗함
- 경계 값: `npx playwright test -c <scratchpad>/r012/edge.config.mjs` → 처음 두 번은 설정 문제로 실행되지 않음, 세 번째는 id 3(모바일 북마크)이 없어 5개 실패, 기타 북마크(id 2)로 바꾼 뒤 6개 실행. E1 검색어 `x`에서 `+ 새 폴더` → 입력란이 열려야 함 → 입력란 0개, 타일 0개, 폴더는 생성됨(틀림). E2 폴더 창 안 폴더 🗑에서 Esc → `‘재즈’ 폴더와 안의 북마크 1개를 모두 지울까요?`, 지워지지 않음 → 그대로, 폴더 창은 열린 채(맞음). E3 이름 `"   "`인 폴더와 빈 이름으로 바꾸기 → 정하지 않음 → `이름 없는 폴더`로 보이고 크롬 제목 `""`. E4 이름 편집 중 흐린 배경 누름 → 저장되고 닫힘 → `바뀜` 저장, 창 닫힘(맞음). E5 열린 `재즈`를 다른 곳에서 옮긴 뒤 지움 → 경로가 바뀌고 창이 닫힘 → `음악›재즈`가 `기타 북마크›재즈`, 지운 뒤 닫힘(맞음). E6 하위 폴더만 있는 폴더와 북마크 1001개 폴더 → 0인 부분 뺀 문구 → `폴더 2`, `북마크 1,001`, `‘F’ 폴더와 안의 폴더 2개를 모두 지울까요?`, `‘Big’ 폴더와 안의 북마크 1,001개를 모두 지울까요?`(맞음). 작업 밖 원인: 시험용 Chromium에 모바일 북마크(id 3)가 없음(`Can't find parent bookmark for id`), 관리자가 관리하는 북마크는 시험 환경에서 만들 수 없음 → 사용자 결정: 두 확인을 뺌("응 일단 PC만 하고, 개인 사용자로만 국한합니다.")
- 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md; cat package.json; ls docs` → §17 명령(`npm ci`, `build`, `typecheck`, `test`, `test:e2e`, `check`)이 package.json과 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단)

## A 2차

대상 커밋: a863eac (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 ffd4f55, 볼 것: ISSUE-001, ISSUE-002, 더한 요청(새 폴더 이름 입력 창)

- ISSUE-001 고쳐짐: `새 폴더`가 이름 입력 창(`askFolderName`, `#folder-name-dialog`)을 먼저 띄움. 검색 중에 만들면 검색어가 남고 `‘공부’ 폴더를 북마크바에 만들었습니다.`가 1.5초 뒤에도 남음(경계 H), "new folder while searching" 통과 → 확인됨
- ISSUE-002 고쳐짐: DESIGN.md 설계와 이유에 "이름 없는 폴더" 항목, `docs/DECISIONS.md`에도 적힘, "a folder with a blank name" 통과 → 확인됨
- R3 거짓: 이름 창의 처음 값·선택, 취소·Esc, 빈·공백 이름 막기, 앞뒤 공백 자르기, Enter, 폴더 창 안, 검색 중 안내는 맞음. "만든 뒤에는 그 폴더 타일에 포커스가 간다"가 잠깐만 참(ISSUE-003)
- R1·R2·R4(이름 없는 폴더 부분) 참: DESIGN과 맞음
- R9 참: `npm run check` 통과
- 사용자가 뺀 확인(모바일 북마크 타일, 관리자가 관리하는 북마크·폴더)은 하지 않고 판정에서 뺌

실행한 확인:

- 다시 읽기: `git log --oneline -8` → HEAD 4dddf23, 그 아래 a863eac. `git diff --stat a863eac 4dddf23` → FIXES.md, ISSUES.md만 바뀜. `grep -n ... gallery.ts`, `sed -n 85,130p`·`580,610p`, `grep -n "입력란을 연다" DESIGN.md` → 코드·문서 확인. `sed -n 1,240p tests/e2e/folders.spec.ts` → 시험 diff 읽음
- diff: `git diff --stat ffd4f55...a863eac` → 9개 파일, 237줄 더함·25줄 뺌. `git diff ffd4f55...a863eac -- src docs` → 읽음. `git diff --name-status main...a863eac` → 변경 표의 파일이 모두 있음
- 빌드·시험: `git rev-parse --short HEAD && git status --short && npm run check` → 종료 코드 0, typecheck 통과, vitest 10개 파일 159개 통과, build 뒤 Playwright 55개 통과(1.5분)
- 경계 값: `npx playwright test -c <scratchpad>/edge/edge.config.ts` → 처음 두 번은 시험을 불러오지 못함(모듈을 못 찾음, ES 모듈 아님), 임시 폴더에 `node_modules` 링크와 `package.json`을 두고 다시 실행. E1 `   앞뒤   ` → `앞뒤` → `["앞뒤"]`(통과). E2 전각 공백 `　　`만 → 만들기 불가·Enter로 안 만듦 → disabled=true, 창 열린 채, `[]`(통과). E3 빈 값으로 Esc 뒤 다시 열기 → `새 폴더` 선택, 만들기 가능, 안 생김 → `["새 폴더",0,4]`, disabled=false, `[]`(통과). E4 한글 조합 중 Enter → 만들지 않음 → 창 열린 채, `[]`(통과). E5 1000자 이름, 이름 `0` → 그대로 만듦 → 길이 [1000, 1], `0` 생성(통과, 포커스는 BODY). F·F2 `0`, 1000자, `공부`, 잇달아 `x`·`y` → 1초 뒤 포커스가 새 타일에 → 모두 BODY(실패). G 포커스 기록 → 새 타일에 머묾 → 67ms에 새 타일, 209ms에 다시 그리기로 빠짐, 이후 BODY(실패). E7 폴더 창에서 취소 → 창 열린 채, 포커스 `folder-new` → 맞음. E7 폴더 창에서 ` 하위 ` Enter → `하위` 생성 → `["하위"]`(통과). H 검색 중 만들기 뒤 1.5초 → 안내와 검색어 `x` 남음 → 맞음. H 폴더 창 안 만들기 → 포커스가 새 타일에 머묾 → 약 100ms에 `폴더 열기: 하위`, 약 1300ms에 BODY(실패). E6(검색 중 이름 편집이 열린 채 새 폴더)은 시험을 잘못 짜 시간 초과, 판정에서 뺌. 사용자가 뺀 확인(모바일 북마크 타일, 관리 북마크)은 하지 않음
- 실행·검증 명령: 없음

발행한 ISSUE: ISSUE-003(차단), ISSUE-004(차단)

## A 3차

대상 커밋: 52e4f98 (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 a863eac, 볼 것: ISSUE-003, ISSUE-004

- ISSUE-003 고쳐짐: `src/gallery/gallery.ts:137-163`의 `render`가 다시 그리기 전에 포커스를 기억했다가 되돌림. 경계 F11·F12a·F12b에서 1.5초 뒤에도 새 타일에 포커스, `folders.spec.ts`의 1초 대기 뒤 `toBeFocused` 두 곳 통과 → 확인됨
- ISSUE-004 고쳐짐: `DESIGN.md:57`이 실제 흐름과 맞음 → 확인됨
- R3 참: 만든 뒤 포커스가 새 폴더 타일에 가고 1.5초 뒤 다시 그린 다음에도 그대로(바깥 화면 `0`, `x`→`y`, 폴더 창 안 1000자 이름)
- R7 다시 그리기 자체는 참. DESIGN "다시 그릴 때 포커스"의 "같은 버튼에 되돌린다"는 `✎`·`🗑`에서 거짓(ISSUE-005)
- R9 참: `npm run check` 종료 코드 0
- 사용자가 뺀 확인(모바일 북마크 타일, 관리자가 관리하는 북마크·폴더)은 하지 않고 판정에서 뺌

실행한 확인:

- 다시 읽기: `git status --short && git log --oneline -3` → 깨끗함, HEAD 1916b1c, 그 아래 52e4f98. `ls branches/012-feature-folder-window/ && cat .../DESIGN.md .../IMPLEMENTATION.md && cat .../ISSUES.md .../FIXES.md` → 읽음. `grep -n "function tileOf" -A15 src/gallery/gallery.ts && grep -n "className\|classList.add" src/gallery/render.ts | head -50 && grep -n "render()" src/gallery/gallery.ts` → 동작 버튼은 모두 `className = "card-action <종류>"`(`render.ts:29`). `sed -n 20,160p src/gallery/render.ts`, `cat playwright.config.ts tests/e2e/fixtures.ts`, `grep -n ... src/gallery/index.html` → 읽음
- diff: `git diff a863eac...52e4f98 --stat && git diff a863eac...52e4f98 && sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md` → 7개 파일, 80줄 더함·5줄 뺌, 코드는 `gallery.ts`(+19)와 `folders.spec.ts`(+5)뿐. `git diff --name-status main...52e4f98` → 변경 표의 파일이 모두 있음
- 빌드·시험: `npm run check` → 종료 코드 0, typecheck 통과, vitest 10개 파일 159개 통과, build 뒤 Playwright 55개 통과(1.6분)
- 경계 값: `npx playwright test -c edge.config.ts` → 지난 리뷰의 edge2~4.spec.ts까지 함께 실행되어 17개 통과, 1개 실패(지난 리뷰의 E6b, 시험을 잘못 짠 것이라 판정에서 뺌). `npx playwright test -c edge.config.ts edge.spec.ts` → 11개 실행. 기대값은 DESIGN `:58`(같은 타일의 같은 버튼). 북마크 A 버튼에 포커스 두고 다른 곳에서 북마크를 만들어 1.5초: F2 `✎` → `✎` → `#`(틀림), F3 `🗑` → `🗑` → `#`(틀림), F4 `#` → `#` → `#`, F5 카드 링크 → 카드 링크 → 카드 링크. 폴더 `음악`: F6 `✎` → `✎` → `✎`, F7 `🗑` → `🗑` → `✎`(틀림), F8 폴더 열기 → 폴더 열기 → 폴더 열기. F9 폴더 창 안 `재즈`의 `🗑` → `🗑`, 창 열린 채 → `✎`, 창 열린 채(틀림). F10 포커스가 있던 카드 A를 다른 곳에서 지움 → 되돌리지 않음 → BODY. F11 `x`→`y` → `y` 타일 → `폴더 열기: y`. F12a 이름 `0` → `0` 타일 → `폴더 열기: 0`. F12b 폴더 창 안 1000자 → 그 타일, 창 열린 채 → 맞음. 사용자가 뺀 확인은 하지 않음
- 실행·검증 명령: 없음

발행한 ISSUE: ISSUE-005(차단)

## A 4차

대상 커밋: 971cc63 (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 52e4f98, 볼 것: ISSUE-005

- ISSUE-005 고쳐짐: `src/gallery/gallery.ts:152-164`의 `rememberFocus`가 모든 클래스로 선택자를 만들어(`.card-action.card-delete` 등) 같은 타일의 같은 버튼으로 돌아감. 버튼 클래스는 `card-tags-edit`, `card-edit`, `card-delete`로 서로 다르고 고정(`render.ts:26-29, 86-89, 146-147`). 경계 G1~G7, W1~W5 모두 맞음, `folders.spec.ts:366` 통과 → 확인됨
- R3 참: 새 폴더 뒤 포커스 시험이 `npm run check` 안에서 통과
- R7 참: 다시 그리기와 같은 버튼으로의 포커스 되돌리기 모두 맞음(G1~G7, W1~W5)
- R9 참: `npm run check` 종료 코드 0
- R1, R2, R4, R5, R6, R8: 이번 diff에서 바뀐 곳 없음, 전체 시험 통과
- 사용자가 뺀 확인(모바일 북마크 폴더 타일, 관리자가 관리하는 북마크·폴더)은 하지 않고 판정에서 뺌

실행한 확인:

- 다시 읽기: `cd /Users/hyunseop/Developer/Projects/chrome-extension-project && ls branches/012-feature-folder-window/ && cat branches/012-feature-folder-window/DESIGN.md branches/012-feature-folder-window/IMPLEMENTATION.md && sed -n '/ISSUE-005/,/^## ISSUE-006/p' branches/012-feature-folder-window/ISSUES.md && sed -n '/## ISSUE-005/,$p' branches/012-feature-folder-window/FIXES.md` → 읽음, ISSUE-005 `수정됨`. `git status --short; git log --oneline -1; cat playwright.config.ts; sed -n 1,60p tests/e2e/fixtures.ts; grep -n "className\|classList" src/gallery/render.ts src/gallery/gallery.ts | head -60; sed -n 1,60p tests/e2e/folders.spec.ts; ls edge* 2>/dev/null` → 깨끗함, HEAD 7d17d10, `ls edge*`는 일치 파일이 없어 종료 코드 1(결과에 영향 없음). `grep -n "actionButton(doc" src/gallery/render.ts` → 버튼 클래스 `card-tags-edit`, `card-edit`, `card-delete`
- diff: `git diff 52e4f98...971cc63 && sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` → 코드는 `gallery.ts`(+4, -3)와 `folders.spec.ts`(+19, 시험 1개)뿐, 나머지는 기록 문서. `git status --short; git diff --name-status main...971cc63` → 깨끗함, 변경 표의 파일이 모두 있음
- 빌드·시험: `npm run check` → EXIT 0, typecheck 통과, Vitest 10개 파일 159개 통과, build 뒤 Playwright 56개 통과(1.6분, `folders.spec.ts:366` 포함)
- 경계 값: `npx playwright test -c .../scratchpad/edge/edge.config.ts` → 설정의 `__dirname` 오류(ESM)로 실행되지 않음. `__dirname`을 절대 경로로 바꾼 뒤(`sed -i '' ...`) `npx playwright test -c /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/200a07af-73d8-4082-8db9-23bd8e1dd4c0/scratchpad/edge/edge.config.ts` → 1 passed(13.7초). 포커스를 둔 뒤 다른 곳에서 북마크를 만들어 0.8초, 기대는 같은 타일의 같은 버튼. 바깥: G1 카드 `✎` → `card-edit`, G2 카드 `🗑` → `card-delete`, G3 카드 `#` → `card-tags-edit`, G4 카드 링크 → `card-link`, G5 폴더 `✎` → `card-edit`, G6 폴더 `🗑` → `card-delete`, G7 폴더 열기 → `folder-open`(모두 맞음). 폴더 창 안: W1 `재즈` `🗑` → `card-delete`, W2 `재즈` `✎` → `card-edit`, W3 `재즈` 열기 → `folder-open`, W4 카드 H `🗑` → `card-delete`, W5 카드 H `✎` → `card-edit`(모두 맞음, 창 열린 채). 사용자가 뺀 확인은 하지 않음
- 실행·검증 명령: 없음
- A 확인: `git diff --name-only 971cc63 HEAD -- . ':!branches/'` → 비어 있음

발행한 ISSUE: ISSUE-006(권고)

## 최종 확인

대상 커밋: 971cc63

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
