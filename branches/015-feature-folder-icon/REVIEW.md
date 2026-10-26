# 015 폴더 아이콘 바꾸기
상태: 병합 가능

## A 1차

대상 커밋: 1a96035 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 단위 시험 `splitFolderIcon` 4묶음, e2e 첫 시험, 경계 값(앞 nbsp·탭·ZWSP·U+3164 무시, 키캡·`©️`·`❤️`·잉글랜드 국기·ZWJ 가족 통째, FE0F 없는 `#⃣`·`✈`, `🏽` 단독, 숫자는 아이콘 없음).
- R2 참: `folderLabel`이 경로·지우기 문구에 쓰임. e2e에서 `🎵 음악` 경로·지우기 문구, 폴더 창 경로 `🎵 재즈`. 단위 시험에서 `🎵`만이면 `🎵 이름 없는 폴더`.
- R3 참: `changeable`일 때만 `✎`·아이콘·`🗑`. 버튼 이름 e2e, 최상위 폴더는 folders.spec 첫 시험.
- R4 참: 28칸, 없음이 📁·눌림·포커스, 다른 버튼 비활성(추가 시험에서 셋 다).
- R5 참: 📚·🎮·없음, Enter·Space, 같은 칸이면 쓰지 않음, 포커스 복귀, 바로 보임. `🎵음악`에 🎵 고르면 그대로.
- R6 참: 방향키·Home·End·줄 멈춤, Esc, 판 밖, 폴더 창 안 Esc, Tab으로 나가면 닫힘.
- R7 참: 단위 시험(서로 다름·한 코드 포인트·Emoji_Presentation), 27개를 하나씩 대조해 모두 Unicode 6.0 이하(⚽ 5.2, ⭐ 5.1, 그 밖 6.0).
- R8 참: 입력란 `음악`, `노래` → `🎵 노래`, 빈 이름 → `🎵`. `🎵음악`을 그대로 Enter면 쓰지 않음.
- R9 참: 서비스 워커가 `🦊여우`로 바꾸면 🦊·`여우`로 다시 그림.
- R10 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN.md·IMPLEMENTATION.md, `grep`/`sed`/`cat`/`ls`로 PROJECT_CONTEXT, package.json, bookmarks.ts, inline-edit.ts, render.ts, 설정 파일, README-workflow.md. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project rev-parse HEAD` → 1a960358…(작업 트리가 대상 커밋과 같음)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...1a96035` → 12개 파일, 변경 표 9개 모두 있음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...1a96035` → 전체 읽음(출력이 커서 파일로 저장돼 아래 둘로 나눠 다시 읽음). `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...1a96035 -- src docs`, `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...1a96035 -- tests`
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → typecheck 통과, vitest 11개 파일 168개 통과, build `built dist/`, playwright 61개 통과(1.8m)
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/esbuild <scratchpad>/edge.ts --bundle --platform=node --outfile=<scratchpad>/edge.cjs` → 성공, `node <scratchpad>/edge.cjs` → 이름 해석·붙이기 경계 값 모두 기대와 일치, 다만 `🎵︎ 음악` → 아이콘 `🎵︎`(ISSUE-003), `joinFolderIcon(🎵, '​')` → `"🎵 ​"`(ISSUE-002). `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/playwright test --config <scratchpad>/pw/pw.config.ts` → 첫 실행은 시험 파일이 CJS로 읽혀 `import.meta` 오류(리뷰 쪽 시험 파일 문제), `.mts`로 바꿔 다시 실행해 1개 통과: 🦊 폴더 판은 눌린 칸 0·포커스 0번 칸, Tab → 바꾸지 않고 닫힘, 칸 사이 여백 누름 → 열린 채 그대로, `🎵음악`에 🎵 → 그대로, 아이콘 없는 폴더를 `🎸 기타`로 → 아이콘 🎸·이름 `기타`, 판 연 동안 폴더 지우고 📚 → `아이콘을 바꾸지 못했습니다: Can't find parent bookmark for id.` 후 타일 사라짐. (`<scratchpad>` = `/private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad`)
- 실행·검증 명령: PROJECT_CONTEXT §17의 build·typecheck·test·test:e2e·check가 package.json scripts와 모두 맞음, 미정·없음 없음
- 작업 밖 원인: Windows·Linux에서 판 이모지 모양은 그 OS가 없어 확인하지 못함. 관리 폴더는 시험 Chromium에 없어 코드(`changeable` 조건)로만 확인

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고), ISSUE-003(권고)

## A 2차

대상 커밋: c9c667b (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 1a96035, 볼 것 ISSUE-002·ISSUE-003, R1·R8.

R별 판정:
- ISSUE-002 고쳐짐: `joinFolderIcon`(`src/gallery/folder-icon.ts:76`)이 `trimBlank(rest) === ''`이면 이모지만 돌려줌. `✎` 저장(`gallery.ts:454`)과 판 저장(`gallery.ts:465`) 모두 이 함수를 지남. DESIGN.md R8·설계와 이유와 맞음.
- ISSUE-003 고쳐짐: `isEmoji`가 U+FE0E를 가진 글자를 아이콘으로 보지 않음(`folder-icon.ts:51-56`). FE0F·국기·피부색·결합 이모지는 여전히 아이콘. DESIGN.md R1·설계와 이유, DECISIONS 015 절과 맞음.
- R1 참: 단위 시험과 경계 값이 R1 문장대로.
- R8 참: e2e `folder-icon.spec.ts:66` 통과, 빈 이름·보이지 않는 글자만인 이름은 이모지만.
- R10 참: `npm run check` 통과. 나머지 R은 이번 diff로 바뀐 곳 없음, 관련 e2e 통과.

실행한 확인:
- 다시 읽기: `grep -rn "joinFolderIcon\|withFolderIcon\|export function trimBlank" /Users/hyunseop/Developer/Projects/chrome-extension-project/src` → 호출은 `gallery.ts:454`·`:465`. `sed -n '90,105p;' .../src/gallery/bookmarks.ts`, `sed -n '440,470p' .../src/gallery/gallery.ts` → 읽음. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --stat c9c667b HEAD` → 기록 폴더 문서 4개뿐(작업 트리 소스 = 대상 커밋)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff 1a96035...c9c667b` → `docs/DECISIONS.md`, `src/gallery/folder-icon.ts`, `tests/unit/folder-icon.test.ts`
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → `built dist/`. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → typecheck 통과, Vitest 11개 파일 168개 통과, Playwright 61개 통과
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/vitest run --root <스크래치패드>` → 스크래치패드에 남은 `pw/edge.spec.mts`가 함께 잡혀 실패(프로젝트와 무관). `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/vitest run --root /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad --reporter=verbose --silent=false edge.test.ts` → 통과. `🎵︎ 음악`·`❤︎ 사랑`·`#︎⃣ 메모`·`  🎵︎음악`·`🎵︎` → 아이콘 없음(기대와 같음). `#️⃣ 메모`·`❤️ 사랑`·`🇰🇷 한국`·`👍🏽 좋아`·`👨‍👩‍👧 가족`·`🎵️ 음악` → 아이콘(같음). `joinFolderIcon('🎵', …)`: ZWSP·U+3164·U+2800·U+115F·U+FFA0·NBSP·태그 글자·U+FE0F·섞은 것 → `🎵`(같음), `​음악` → `🎵 ​음악`(같음). `withFolderIcon`: `🎵 ​`+📚 → `📚`, `​`+🎵 → `🎵`, `ㅤ`+🎵 → `🎵`, `🎵︎ 음악`+📚 → `📚 🎵︎ 음악`, `🎵︎ 음악`+없음 → 그대로, `🎵 ​`+없음 → `""`(모두 같음)
- 실행·검증 명령: `sed -n '/## 실행·검증 명령/,/^## [^실]/p' .../.workflow/PROJECT_CONTEXT.md` → 출력 없음(절 제목이 `## 17. 실행·검증 명령`), `grep -n "명령\|npm" .../.workflow/PROJECT_CONTEXT.md` → 절 확인. 볼 것에 들지 않아 맞춰 보지 않음
- A 확인: `git diff --name-only c9c667b HEAD -- . ':!branches/'` → 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-002·ISSUE-003 확인됨)

## A 3차

대상 커밋: b98c9cd (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 c9c667b, 볼 것은 더한 요청(분류별 목록 확대·Unicode 11 이하, 글자 없는 분류 탭, 직접 입력), R4·R5·R6·R7·R11·R12, lockCard 변경의 영향.

R별 판정:
- 더한 요청: 목록 확대·분류 탭(이모지만)·직접 입력 모두 있음.
- R4 참: 탭 8개 이모지만(이름은 `aria-label`·`title`), 7열, 분류별 21·19·21·21·21·21·21·21개, 없음과 입력 칸, 시작 위치 세 경우, `✎` 비활성(e2e, E4).
- R5 참: 칸·없음·Space 저장, 같은 칸은 쓰지 않음(`🍕 공부` 유지), 포커스 복귀, 바로 바뀜.
- R6 참: Esc·판 밖 누름은 바꾸지 않고 닫음, 폴더 창 안 Esc는 판만(E5). 격자·탭 키 이동과 멈춤, 덜 찬 마지막 줄(🥇→Up→🏄), Tab 순서, Tab·Shift+Tab으로 나가면 닫힘(E6). 판 안 빈 곳 누름은 ISSUE-004.
- R7 참: 166개, 서로 다름, 한 코드 포인트 Emoji_Presentation(단위 시험). Perl UCD 13.0 `\p{Present_In: 11.0}`로 166개 모두 11.0 이하(대조군 🥱·🪐 거짓, 🧩·🛫 참). 탭 이모지가 분류 안에 듦(단위 시험).
- R11 참: 🦖·앞뒤 공백·국기·결합 이모지 저장, 마우스로 입력 칸 포커스(E3). 글자·여러 이모지·`❤`는 경고, 판 열림, 다시 입력하면 사라짐. 빈 칸·공백만 Enter는 아무것도 안 함. 조합 중 Enter·Esc 무시(E2). 보이지 않는 글자만은 ISSUE-005.
- R12 참: 고른 직후 이름 바꾸기가 저장된 이름에서 시작(e2e, E4), 판 다시 열기도 새 아이콘의 분류·칸에서.
- R10 참: `npm run check` 통과.
- lockCard 영향 없음: 이름(`inline-edit.ts:69`)·태그(`tag-editor.ts:151`)는 자식 없는 입력란을 넘겨 `contains`와 `===`가 같음. rename·tags e2e 통과.

실행한 확인:
- 다시 읽기: `grep -rn "lockCard\|startIconPicker\|Escape\|isComposing\|keydown" /Users/hyunseop/Developer/Projects/chrome-extension-project/src`, `grep -n "dialog\|cancel\|showModal" /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/gallery.ts`, `grep -n "folderWindow" /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/gallery.ts`, `sed -n 175,220p .../tests/e2e/rename.spec.ts`, `sed -n 300,330p .../tests/e2e/folder-icon.spec.ts`, `grep ... fixtures.ts`, `cat playwright.config.ts`, `grep -n ... folder-icon.ts inline-edit.ts`, `sed -n 68,72p .../folder-icon.ts` → 줄 참조 확인(ISSUE-006). `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project status --short` → 비어 있음
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff c9c667b...b98c9cd --stat` → 14개 파일. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff c9c667b...b98c9cd -- src docs tests` → 읽음(기록 폴더 문서는 작업 트리에서). `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...b98c9cd` → 변경 표 파일 모두 있음(모두 `M`)
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → `built dist/`. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → tsc 통과, vitest 171/171, playwright 62/62
- 경계 값: `perl -CSDA -ne '...Present_In: 11.0 && Emoji_Presentation 검사...' /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/folder-icon.ts` → `count=166 bad=[] unicode=13.0.0`. `perl -CSDA -e '...대조군...'` → U+1F971=0, U+1F9E9=1, U+1F6EB=1, U+1FA90=0. `esbuild <scratchpad>/edge.ts --bundle --platform=node --outfile=<scratchpad>/edge.js`, `node <scratchpad>/edge.js` → typedIcon: ZWSP만·한글 채움만 → undefined(요청이 정하지 않음), 탭·줄바꿈 둘러싼 🦖·🦖+ZWSP·👍🏽·1️⃣·#️⃣·❤️·태그 국기·🫠 → 그대로, `❤`·🎵+FE0E·국기 둘·`🎵a`·`a🎵`·`™`·`ㅎ` → undefined, 📁 직접 입력 → `📁 공부`. `playwright test --config <scratchpad>/e2e/playwright.config.ts` → 6개 통과(처음 두 번은 임시 설정 모듈 경로 문제로 실행 안 됨). `playwright test --config <scratchpad>/e2e/playwright.config.ts -g E7` → 통과. E1 공백만 Enter → 아무것도 안 함, ZWSP만 Enter → 경고(ISSUE-005). E2 조합 중 submit·Esc 무시, 조합 뒤 Enter → `🦖 공부`. E3 경고 문구·탭 줄 아래 여백 누름 → 닫힘(ISSUE-004), 판 바깥 여백 → 열림, 입력 칸 누름 → 포커스, 판 밖 → 닫힘. E7 격자 칸 사이 틈 → 닫힘(ISSUE-004). E4 고른 직후 다시 열기 → 음식 탭·피자 눌림, 같은 칸 → 쓰지 않음, 이름 바꾸기와 없음 → `수학`. E5 폴더 창 안 Esc → 판만 닫음, 🐙 → `🐙 재즈`. E6 🦖 넣고 Tab → 바꾸지 않고 닫힘, 첫 탭 Shift+Tab → 닫힘, 첫 탭 ArrowLeft → 멈춤, 운동 End→Up → 🏄, Down 두 번 → 🥇. (`<scratchpad>` = `/private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad`)
- 실행·검증 명령: `grep -n -A15 "실행·검증 명령" /Users/hyunseop/Developer/Projects/chrome-extension-project/.workflow/PROJECT_CONTEXT.md` → 읽음(볼 것에 들지 않음)
- 작업 밖 원인: 없음. 실제 한글 입력기의 Enter·Esc 순서는 Playwright로 재현할 수 없어 CompositionEvent 보내기로만 확인

발행한 ISSUE: ISSUE-004(차단), ISSUE-005(권고), ISSUE-006(권고)

## A 4차

대상 커밋: 9880796 (리뷰: 서브 에이전트)

다시 하는 리뷰: 이전 대상 커밋 b98c9cd, 볼 것 ISSUE-004·ISSUE-005, R6·R11. ISSUE-006은 기록 폴더 문서만 고쳐 A가 다시 읽고 확인됨.

R별 판정:
- ISSUE-004 고쳐짐: `icon-picker.ts:217-219`가 판 안에서 `button, input` 밖의 mousedown 기본 동작을 막음. 경고 문구·칸 사이·줄 사이·탭 줄 아래·없음과 입력 칸 사이·판 아래 여백 누름 모두 판 열림, 포커스 유지, 이름 그대로. 폴더 창 안도 같음. 판 밖 누름은 닫고, 입력 칸 마우스 포커스·탭·칸 동작은 그대로.
- ISSUE-005 고쳐짐: submit이 `trimBlank(input.value) === ''`(`icon-picker.ts:172`). 보이지 않는 글자 12종 Enter → 경고 없이 열린 채.
- R6 참: 판 안 빈 곳 누름은 닫지 않고, 판 밖·Esc는 닫음. 키보드 이동 e2e 통과.
- R11 참: 빈 칸·보이지 않는 글자만 Enter는 경고 없이 무시, 이모지 앞뒤 보이지 않는 글자는 빼고 저장, 입력 칸 마우스 포커스.
- R10 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status 9880796 HEAD` → 기록 폴더 문서 4개뿐(작업 트리 소스 = 대상 커밋). `grep -n -A8 "export function trimBlank" /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/bookmarks.ts`, `grep -n "BLANK\|INVISIBLE\|TAG_CHAR =" /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/bookmarks.ts` → trimBlank 범위 확인. `sed -n 1,40p /Users/hyunseop/Developer/Projects/chrome-extension-project/tests/e2e/fixtures.ts; grep -n "folder-icon-picker\|folder-icon-tabs\|folder-icon-grid\|folder-icon-own\|folder-icon-warning" -A6 /Users/hyunseop/Developer/Projects/chrome-extension-project/src/gallery/gallery.css` → 읽음. A: `grep -n 'joinFolderIcon' branches/015-feature-folder-icon/DESIGN.md` → 50줄이 함수 이름을 가리킴(ISSUE-006)
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff b98c9cd...9880796` → `src/gallery/icon-picker.ts`, `tests/e2e/folder-icon.spec.ts`. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...9880796` → 변경 표 파일 모두 있음
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run build` → `built dist/`. `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → typecheck 통과, 단위 11 파일 171개, e2e 62개 통과
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/playwright test --config /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/edge.config.mjs` → ISSUE-005 시험 통과, ISSUE-004 시험 1개 실패(리뷰 쪽 스크립트가 탭 사이 틈을 노렸으나 실제로 탭 버튼에 맞음, 구현 결함 아님). 같은 명령에 `-g "ISSUE-004"` → 1개 통과. 판 모서리(`ARTICLE.folder-card`)·탭 줄 아래(`DIV.folder-icon-tabs`)·격자 줄 사이(`DIV.folder-icon-grid`)·없음과 입력 칸 사이(`FORM.folder-icon-own`)·판 아래(`DIV.folder-icon-picker`) → 모두 열린 채·포커스 유지(기대와 같음), 이름 `공부`. 입력 칸 포커스 중 칸 사이 누름 → 포커스 유지, 🦖 Enter → `🦖 공부`. 판 밖 (4,4) → 닫힘. 탭 고른 뒤 여백 누르고 피자 → `🍕 공부`. 폴더 창 안 여백·경고 문구 → 판·창 열린 채, `재즈`. 보이지 않는 글자 12종(탭, NBSP, U+3000, BOM, ZWNJ+ZWJ, U+2060, U+3164, U+FFA0, U+2800, U+00AD, LRM, U+FE0F 단독) Enter → 경고 없음·열린 채. 경고 뒤 ZWSP Enter → 경고 없음. `​ㅤ🦖　​` Enter → `🦖 공부`
- 실행·검증 명령: `grep -n -A20 "실행·검증 명령" /Users/hyunseop/Developer/Projects/chrome-extension-project/.workflow/PROJECT_CONTEXT.md` → 확인(볼 것에 들지 않음)
- 작업 밖 원인: 없음
- A 확인: `git diff --name-only 9880796 HEAD -- . ':!branches/'` → 출력 없음(0줄)

발행한 ISSUE: 없음(ISSUE-004·ISSUE-005 확인됨)

## 최종 확인

대상 커밋: 9880796

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
