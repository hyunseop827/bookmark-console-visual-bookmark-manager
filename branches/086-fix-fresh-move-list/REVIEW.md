# 086 옮긴 직후에 여는 폴더 목록
상태: A 작업

## A 1차

대상 커밋: be0bb7c (리뷰: 서브 에이전트)

차단 2, 권고 0. 문제 1·2는 ISSUE-001·002다. 아래는 리뷰가 돌려준 말을 옮긴 것이다. R1·R2의 글은 이 차수 뒤에 고쳐 썼으므로, 여기의 R은 be0bb7c의 `DESIGN.md`의 것이다.

**차단 2건, 권고 없음.** R1·R3·R4는 참, R2는 거짓, R5는 전체 시험이라 판정하지 않았습니다.
- 바뀐 직후의 폴더 목록은 돌려 본 모든 경우에 크롬의 폴더와 같았습니다.
- 문제 둘은 모두 창이 열리기 전에 북마크를 읽는 동안(`src/gallery/gallery.ts:4066`) 생깁니다.
- 빌드, 타입 검사, 단위 시험, 관련 브라우저 시험은 모두 통과했습니다.
- main은 실행하지 않았습니다. "전에는"은 main의 코드를 읽고, `moveToFolder`가 부르는 `getTree`만 갤러리가 마지막에 읽은 것으로 같은 차례에 답하게 바꾼 실행(아래 "흉내")으로 판단했습니다.

### R별 판정

- **R1 참.**
  - 086 시험이 통과합니다. 같은 시험을 옛 목록 흉내로 돌리면 `find-sort.spec.ts:333`에서 실패하므로 이 결함을 잡습니다.
  - 시험에 없는 변경 15가지, 폴더 창과 타일의 단추, 북마크바가 둘일 때, 변경 뒤 0~300ms(보통·4배 느린 CPU, 60번)에서 목록이 모두 맞았습니다. 옮겨 본 경우에는 알림도 그 이름을 말했습니다.
- **R2 거짓.**
  - 그 사이 열린 다른 창 6가지 위에는 열리지 않고, 080 시험 둘도 통과합니다.
  - "080의 동작은 그대로다"가 맞지 않습니다. 080 ISSUE-028이 든 "페이지가 바쁠 때 몰아서 처리되는 키"에서 결과가 달라집니다(문제 1).
- **R3 참.** (GitHub에서 통과하는지는 전체 시험이라 뺐습니다.)
  - 시험이 통과하고, 끝났을 때 열린 탭은 `about:blank`와 갤러리뿐입니다. 234줄을 `click()`으로 되돌린 사본에서는 탭이 하나 더 열렸습니다(`chrome-error://chromewebdata/`).
  - 옛 목록 흉내에서는 236줄의 '맨 위' 누르기가 시간 초과로 실패합니다. run 51608599789의 실패(당시 234줄)와 같은 증상이라 DESIGN의 원인 설명과 맞습니다.
- **R4 참.** `CHANGELOG.md:13`, `docs/ROADMAP.md:27`, `docs/DECISIONS.md:44`·`:78`·`:825`.
- **R5 판정하지 않음.** 담당이 GitHub의 확인으로 봅니다.

IMPLEMENTATION.md 변경 표의 11개 파일은 `git diff --name-status`와 같습니다. 문서 규칙(변경 내역, DECISIONS 표, HANDOFF 코드 지도)과 커밋 메시지도 지켰습니다.
- R5를 마저 판정함(A): **참.** GitHub의 확인이 be0bb7c에서 통과했다(아래 `빌드·시험:`).

### 실행한 확인

모두 작업 트리 루트 `/Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/webstore-publisher-setup-4628a9`에서 돌렸고, 앞의 `cd <루트> && `와 임시 시험을 만드는 스크립트 원문만 뺐습니다. `$W`는 그 루트, `$S`는 `/private/tmp/claude-501/s/621537764460/scratchpad/r086`입니다(copy-find-sort 명령만 `$S`가 한 단계 위 폴더). 임시 시험은 `$S/specs`에 남아 있어, 문제 1은 `d-busy`·`f-compare`·`k-keys`로, 문제 2는 `c-windows`로 다시 볼 수 있습니다.

- 다시 읽기: (Read 도구로는 DESIGN.md, IMPLEMENTATION.md, PROJECT_CONTEXT.md, find-sort.spec.ts를 읽음. 이 밖에 제 임시 시험 파일과 이 보고서의 명령 목록을 뽑는 읽기가 있었음)

```
git status --short && git log --oneline -8 && git branch --show-current && ls -la && ls -la branches/086-fix-fresh-move-list/ && ls .workflow .workflow/agents
sed -n 3940,4260p src/gallery/gallery.ts | cat -n | sed 's/^ *\([0-9]*\)/\1/' | awk '{n=$1+3939; $1=""; print n":"$0}' | head -340
cat -n src/gallery/move-picker.ts && cat -n src/gallery/bookmarks.ts
cat package.json playwright.config.ts vitest.config.ts tsconfig.json .gitignore && ls tests tests/e2e tests/unit scripts && cat -n tests/e2e/fixtures.ts
cat -n tests/e2e/find-sort.spec.ts
grep -n "moveToFolder\|moveFromButton\|askMoveTarget\|move-dialog\|dialog:modal\|scheduleReload\|editDone\|onceClosed\|nodesOf\|readBookmarkTree\|showModal\|getTree" -r src | cat
awk 'NR>=200 && NR<=300 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=300 && NR<=720 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=2380 && NR<=2560 {print NR": "$0}' src/gallery/gallery.ts; echo -----; awk 'NR>=3130 && NR<=3260 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=3780 && NR<=3945 {print NR": "$0}' src/gallery/gallery.ts; echo -----; awk 'NR>=4480 && NR<=4700 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=1290 && NR<=1420 {print NR": "$0}' src/gallery/gallery.ts; echo -----; awk 'NR>=4880 && NR<=5010 {print NR": "$0}' src/gallery/gallery.ts
cat -n src/gallery/dock.ts
git show main:src/gallery/gallery.ts | awk 'NR>=4055 && NR<=4100 {print NR": "$0}'; grep -n "RELOAD_DELAY_MS" src/gallery/gallery.ts
cat -n docs/HANDOFF.md
cat -n CHANGELOG.md && sed -n 1,60p docs/ROADMAP.md && cat .github/workflows/check.yml
sed -n 1,30p docs/DECISIONS.md && echo ... && grep -n "폴더로 옮기기\|scheduleReload\|0.15\|150ms\|getTree\|옮길 폴더" docs/DECISIONS.md docs/HANDOFF.md docs/ROADMAP.md README.md CHANGELOG.md docs/*.md | sort -u | cut -c1-400
grep -n "폴더로 옮기기\|move-dialog\|move-list\|move-title\|move-filter\|card-move\|data-action=\"move\"" -r tests | cut -c1-260; echo; ps aux | grep -i -E "playwright|chromium|vitest" | grep -v grep | head; uptime
sed -n 560,640p tests/e2e/undo.spec.ts; echo ------; sed -n 1085,1175p tests/e2e/undo.spec.ts; echo -----; sed -n 150,200p tests/e2e/window-dock.spec.ts; echo ----; sed -n 440,480p tests/e2e/folder-looks.spec.ts
grep -n "function rememberFocus\|function wayTo\|function focusBeforeToast\|function keepPlaces\|function keepPlace\|function showStatus\|function render(" src/gallery/gallery.ts; awk 'NR>=720 && NR<=1010 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=1420 && NR<=1720 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=1010 && NR<=1290 {print NR": "$0}' src/gallery/gallery.ts
awk 'NR>=2556 && NR<=2720 {print NR": "$0}' src/gallery/gallery.ts; echo ----; sed -n 318,350p src/gallery/index.html; grep -n "<dialog" src/gallery/*.html
cat -n src/gallery/shortcuts.ts | sed -n 1,260p
grep -n "닫자마자\|바쁜\|다시 연 창\|onceClosed\|한 프레임\|프레임 늦" -r branches/080-* docs/DECISIONS.md | cut -c1-900
grep -n "matchShortcut\|shortcutFor\|globalKeys\|runShortcut\|document.addEventListener('keydown'\|window.addEventListener('keydown'\|isUndoKey" -r src/gallery | cat; awk 'NR>=2720 && NR<=2760' src/gallery/gallery.ts >/dev/null; grep -n "dialog\[open\]\|dialog:modal\|:modal" -r src | cat
sed -n 285,360p src/gallery/shortcuts-window.ts; echo -----; sed -n 250,285p branches/080-feature-finish-roadmap/ISSUES.md; echo ----; sed -n 145,165p branches/080-feature-finish-roadmap/DESIGN.md; echo -----; sed -n 105,130p branches/080-feature-finish-roadmap/FIXES.md
grep -n "이름을 고치자마자\|옮기기 창\|옮길 폴더\|폴더로 옮기기" -r branches/080-feature-finish-roadmap/*.md branches/047*/*.md branches/060*/*.md branches/085*/*.md branches/083*/*.md | cut -c1-700; git log --oneline -30 | cat
grep -n "getTree" -r tests | cut -c1-220; grep -n "'move\.\|'folder\.unnamed\|'folder.deviceOnly\|move.none\|move.failed\|'dock.move'" src/gallery/messages.ts; cat src/gallery/folder-name.ts
sed -n 495,680p tests/e2e/folders.spec.ts
sed -n 15,130p tests/e2e/boot.spec.ts; sed -n 200,260p tests/unit/bookmarks.test.ts
grep -n 'id="[a-z-]*-button"\|id="backup\|id="reset\|id="storage\|id="new-folder"\|id="shortcuts\|id="web-previews"\|id="palette' src/gallery/index.html | cut -c1-200
grep -n "getTree\|읽지 못\|읽기가 실패\|읽기 실패\|거절" -r branches --include=ISSUES.md --include=REVIEW.md --include=DESIGN.md --include=FIXES.md | cut -c1-420 | head -60
cat .workflow/agents/A.md | sed -n 1,140p
awk 'NR>=495 && NR<=560 {print NR": "$0}' tests/e2e/folders.spec.ts; grep -n "folder-open\|folder-window\|window-title\|dock-kind" tests/e2e/window-dock.spec.ts | head -40
awk 'NR>=178 && NR<=240 {print NR": "$0}' $W/tests/e2e/find-sort.spec.ts; awk 'NR>=305 && NR<=361 {print NR": "$0}' $W/tests/e2e/find-sort.spec.ts
grep -l "move-dialog\|폴더로 옮기기\|moveDialog" tests/e2e/*.spec.ts; echo ---; grep -n "move-dialog\|폴더로 옮기기" tests/e2e/*.spec.ts | grep -v "^tests/e2e/find-sort" | cut -c1-200; echo ---; grep -rn "nodesOf\|readBookmarkTree" src --include=*.ts | cut -c1-170; ls -la dist/gallery/gallery.js && git log -1 --format=%cd --date=iso
find src -newer dist/gallery/gallery.js | head; grep -rn "nodesOf" src | cut -c1-170; sed -n '425,475p' tests/e2e/folder-looks.spec.ts | grep -n "test(" ; awk 'NR<=453 && /^test\(/ {l=NR": "$0} END {print l}' tests/e2e/folder-looks.spec.ts
grep -n "실행·검증 명령" -A 45 .workflow/PROJECT_CONTEXT.md | cut -c1-420 | head -80; node -e "const p=require('./package.json');console.log(JSON.stringify(p.scripts,null,1), p.engines)"; ls .github/workflows; node -v
cat branches/086-fix-fresh-move-list/DESIGN.md; echo; echo =======; cat branches/086-fix-fresh-move-list/IMPLEMENTATION.md
sed -n '255,272p' branches/080-feature-finish-roadmap/ISSUES.md; echo ----; sed -n '150,160p' branches/080-feature-finish-roadmap/DESIGN.md; echo ----; grep -n "ISSUE-028" -A 8 branches/080-feature-finish-roadmap/FIXES.md | head -30; echo ----; awk 'NR>=255 && NR<=304 {print NR": "$0}' tests/e2e/find-sort.spec.ts; awk 'NR>=363 && NR<=420 {print NR": "$0}' tests/e2e/find-sort.spec.ts
awk 'NR>=300 && NR<=330 {print NR": "$0}' src/gallery/shortcuts-window.ts; awk 'NR>=4024 && NR<=4100 {print NR": "$0}' src/gallery/gallery.ts; grep -n "키\|단축키\|타이핑\|먼저 친\|이어 친\|빠르게" docs/DECISIONS.md | cut -c1-260 | head -40
sed -n '1,75p' src/gallery/shortcuts.ts; sed -n '253p' docs/DECISIONS.md | cut -c1-900; grep -n "브라우저 시험에서 알아 둘 것" -A 30 docs/HANDOFF.md | cut -c1-260 | head -50; grep -n "086" docs/*.md CHANGELOG.md | cut -c1-420
sed -n '823,840p' $W/docs/DECISIONS.md; sed -n '8,16p' $W/CHANGELOG.md; grep -n "getTree\|readBookmarkTree" $W/src/gallery/*.ts $W/src/*.ts | cut -c1-200; awk 'NR>=4210 && NR<=4254 {print NR": "$0}' $W/src/gallery/gallery.ts
ls scripts; ls package-lock.json; grep -c "@import" src/gallery/gallery.css; ls src/gallery/styles | wc -l; grep -n "entryPoints" -A 8 scripts/build.mjs | head -20; sed -n '1,60p' .github/workflows/check.yml
grep -n "바꾼 직후에 '폴더로 옮기기'" CHANGELOG.md | cut -c1-80; grep -n "^## " CHANGELOG.md | head -3; git show main:src/gallery/gallery.ts | awk 'NR>=4060 && NR<=4092 {print NR": "$0}' | cut -c1-170; ls /private/tmp/claude-501/s/621537764460/scratchpad/r086/specs; git status --short
```

- diff:

| 명령 | 결과 |
| --- | --- |
| `git rev-parse HEAD be0bb7c main && git merge-base main be0bb7c && git diff --name-status main...be0bb7c && git diff --stat main...be0bb7c` | HEAD = be0bb7c, merge-base = main, 11개 파일, +172/−28 |
| `git diff main...be0bb7c` | 전부 읽음 |

- 빌드·시험:
  - 전체 시험: GitHub의 확인 51649643010(be0bb7c) → success. 44개 파일 593개, 브라우저 359개 통과(11.1분), 실패·flaky 없음

| 명령 | 결과 |
| --- | --- |
| `npm run typecheck 2>&1 \| tail -20; echo "exit=${pipestatus[1]}"` | exit=0 |
| `npm test 2>&1 \| tail -70; echo "exit=${pipestatus[1]}"` | 44개 파일 593개 통과, exit=0 |
| `npm run build 2>&1 \| tail -20; echo "exit=${pipestatus[1]}"; ls -la dist dist/gallery \| head -40` | exit=0 |
| `npm run test:e2e -- tests/e2e/find-sort.spec.ts 2>&1 \| tail -40; echo "exit=${pipestatus[1]}"` | 15개 통과, exit=0(086 시험, 080 시험 둘, 실패했던 시험 포함) |
| `npx playwright test --list tests/e2e/window-dock.spec.ts tests/e2e/duplicates.spec.ts tests/e2e/quick-add.spec.ts tests/e2e/undo.spec.ts 2>&1 \| cut -c1-220` | 51개 목록 |
| `npm run test:e2e -- tests/e2e/window-dock.spec.ts tests/e2e/duplicates.spec.ts tests/e2e/quick-add.spec.ts tests/e2e/undo.spec.ts 2>&1 \| tail -75; echo "exit=${pipestatus[1]}"` | 51개 통과, exit=0 |
| `npm run test:e2e -- tests/e2e/folders.spec.ts tests/e2e/folder-looks.spec.ts -g "with two bookmark bars\|without a dock, the editor floats" 2>&1 \| tail -8; echo "exit=${pipestatus[1]}"; git status --short; git rev-parse --short HEAD` | 2개 통과, exit=0, 작업 트리 깨끗함 |
| `gh run view 51608599789 --json status,conclusion,headBranch,headSha,event,displayTitle,createdAt 2>&1 \| head -5; gh run view 51608599789 --log-failed 2>&1 \| grep -n -i -E "✘\|find-sort\|Error:\|Timeout\|expect\(\|passed\|failed\|flaky" \| cut -c1-260 \| head -40` | main ab45251에서 `find-sort.spec.ts:178`이 두 번 다 '맨 위' 누르기에서 시간 초과, 1개 실패·357개 통과 |

임시 시험:

| 명령 | 결과 |
| --- | --- |
| `npx playwright test -c $S/r086/playwright.config.ts copy-find-sort -g "the dock moves a bookmark\|not offered itself\|opened again\|pressed right after\|pressed as a name" 2>&1 \| tail -40; git -C $W status --short` | 5개 통과, `b.example` 탭 없음 |
| `npx playwright test -c $S/playwright.config.ts a-lists 2>&1 \| tail -80` | 15개 통과 |
| `npx playwright test -c $S/playwright.config.ts b-flows 2>&1 \| tail -80` | 6개 통과, 1개 실패. 실패는 제 기대값 잘못(키보드로 연 폴더 창에서는 독이 첫 타일을 보임)이라 j-rest로 다시 봄 |
| `npx playwright test -c $S/playwright.config.ts c-windows 2>&1 \| tail -100` | 6개 통과 |
| `npx playwright test -c $S/playwright.config.ts d-busy 2>&1 \| grep -v "✓" \| tail -60` | 12개 실행, 문제 1의 표 |
| `npx playwright test -c $S/playwright.config.ts e-real 2>&1 \| tail -40` | 2개 실행, 문제 1의 표 |
| `grep -c "moveToFolder" $W/dist/gallery/gallery.js`, `npx playwright test -c $S/playwright.config.ts f-compare 2>&1 \| tail -60` | 6개 실행, 문제 1의 표 |
| `npx playwright test -c $S/playwright.config.ts g-timing 2>&1 \| tail -60` | 2개 통과, 1개 실패(폴더 120겹, 작업 밖) |
| `npx playwright test -c $S/playwright.config.ts h-deep 2>&1 \| tail -30` | 80겹까지 창이 열림, 100겹부터 크롬이 답하지 않음 |
| `npx playwright test -c $S/playwright.config.ts i-read 2>&1 \| tail -20` | 아래 시간 |
| `npx playwright test -c $S/playwright.config.ts j-rest 2>&1 \| tail -50` | 2개 통과, 1개 실패. 실패는 제 기대값 잘못(마지막에 고른 폴더가 맨 앞에 옴) |
| `npx playwright test -c $S/playwright.config.ts j-rest -g "folder window’s own" 2>&1 \| tail -12` | 기대값을 고친 뒤 통과 |
| `npx playwright test -c $S/playwright.config.ts copy-click -g "the dock moves a bookmark" 2>&1 \| tail -30` | 통과, 탭이 하나 더 열림(R3의 대조) |
| `npx playwright test -c $S/playwright.config.ts copy-stale -g "\(086\)" 2>&1 \| tail -30` | 333줄에서 실패(기대한 대로) |
| `npx playwright test -c $S/playwright.config.ts copy-stale -g "the dock moves a bookmark" 2>&1 \| grep -v "^$" \| head -30; git status --short; git rev-parse HEAD; git diff --name-status main...be0bb7c \| wc -l; ps aux \| grep -i -E "playwright\|chromium" \| grep -v grep \| wc -l` | 236줄에서 실패(기대한 대로), 작업 트리 깨끗함, 11개 파일, 남은 프로세스 없음 |
| `npx playwright test -c $S/playwright.config.ts k-keys 2>&1 \| tail -50; git -C $W status --short` | 4개 실행, 문제 1의 표 |
| `npx playwright test -c $S/playwright.config.ts l-deep-open 2>&1 \| tail -12; git status --short; git rev-parse --short HEAD` | 100겹에서는 갤러리가 그려지지 않음(작업 밖) |

- 경계 값: (목록의 기대값은 앱 코드가 아니라 크롬의 트리에서 따로 계산)

변경 직후, 다시 그려지기 전에 누름. 요청과 R1이 정한 입력이고 15가지 모두 기대와 같았습니다. 마지막 줄을 고르면 그 폴더로 옮겨지고 알림도 그 이름이며 페이지 오류는 없었습니다.

| 입력 | 기대 = 결과 |
| --- | --- |
| A를 공부로 옮김 | 맨 위, 음악, 음악›재즈, 기타 북마크 |
| A를 재즈로 옮김 | 맨 위, 음악, 공부, 기타 북마크 |
| A를 기타 북마크로 옮김 | 맨 위, 음악, 음악›재즈, 공부 |
| 맨 위에 '새것'을 만듦 | 음악, 음악›재즈, 공부, 새것, 기타 북마크 |
| 재즈 안에 '깊은 것'을 만듦 | 경로와 함께 나옴 |
| 음악을 노래로 바꿈 | 노래, 노래›재즈, 공부, 기타 북마크 |
| 음악을 지움 | 공부, 기타 북마크 |
| 공부를 맨 앞으로 | 크롬의 차례대로 |
| 공부를 음악 안으로 옮기고 음악을 누름 | 기타 북마크 |
| 음악을 공부 안으로 옮기고 음악을 누름 | 맨 위, 기타 북마크 |
| 음악 안에 폴더를 만들고 음악을 누름 | 공부, 기타 북마크 |
| A의 이름을 바꿈 | 창 제목이 ‘새 이름’ |
| 두 번 잇따라 옮김 | 맨 위, 음악›재즈, 공부, 기타 북마크 |
| 옮겼다가 되돌림 | 음악, 음악›재즈, 공부, 기타 북마크 |
| HTML 꼴, 300자, 이모지, 같은 이름, 따옴표 이름 | 그대로 보임 |

그 밖:

| 입력 | 기대 | 결과 |
| --- | --- | --- |
| 빈 이름 폴더 3종류 | '이름 없는 폴더'(기존 규칙) | 같음 |
| 실제로 눌러 다섯 번 잇따라 옮김 | 매번 맞는 목록(R1) | 같음 |
| 타일의 단추(폭 1000px), 폴더 창의 단추, 그 안의 타일 | 크롬과 같은 목록(R1) | 같음 |
| 북마크바 둘(`getTree` 흉내) | 계정 바가 '맨 위', 이 기기 바는 한 번만(080) | 같음 |
| 옮길 곳이 하나뿐 | 그것만 | 기타 북마크 하나, 옮긴 뒤에는 맨 위 하나 |
| 변경 없음, 변경 뒤 0·50·100·140·150·160·180·200·300ms, 보통·4배 느린 CPU, 각 3번 | 지금 든 폴더 없이 302줄(R1) | 60번 모두 맞음 |
| 두 번 누름, A·B·A를 한 번에 누름 | 먼저 누른 것의 창 하나(DESIGN) | 같음, Esc 뒤 남는 창 없음 |
| 누르기 직전에 북마크·폴더가 지워짐 | 창을 열지 않음(DESIGN) | 같음, 알림·오류 없음 |
| 읽는 동안 단축키·백업·초기화·저장 공간·새 폴더·미리보기 설명 창을 엶 | 그 위에 열지 않음(R2) | 6가지 모두 같음 |
| 읽는 동안 이름·태그·썸네일 편집을 시작 | 편집 중에는 열지 않음(기존 조건) | 편집이 이어지고 창 없음 |
| 읽는 동안 다른 타일을 고름, 검색칸에 글자를 침, 폴더 창을 엶 | 먼저 누른 A의 창(DESIGN) | 같음 |
| 창이 열린 동안 폴더 이름이 바뀜 | 목록 그대로(DECISIONS), 알림은 창에 있던 이름(R1의 "그 이름") | 같음 |
| 창이 열린 동안 고른 폴더가 지워짐 | 옮기지 못했다고 알림(DECISIONS) | "옮기지 못했습니다: Can't find parent bookmark for id." |
| 창이 열린 동안 옮기던 북마크가 지워짐 | 정하지 않음(전과 같은 경로) | "옮기지 못했습니다: Can't find bookmark for id." |
| 페이지가 바쁠 때 바로 친 키 | 창이 받음(R2, 080) | 다름(문제 1) |
| `getTree`가 거절 | 정하지 않음 | 창도 알림도 없음(문제 2) |

시간(북마크 3,000개): 읽기 16~36ms, 4배 느린 CPU에서 40~44ms. 누른 뒤 창이 열리기까지 전체 보기 34~63ms, 북마크 보기 62~87ms(4배에서 69~144ms, 244~289ms). 다시 그리는 때(변경 뒤 150ms)와 겹치면 약 190ms, 4배에서 약 830ms입니다. DESIGN의 수치(12ms, 23~34ms)보다 길지만 조건에 따라 달라지는 값이라 문제로 쓰지 않았습니다.

- 실행·검증 명령: `.workflow/PROJECT_CONTEXT.md` 17절의 명령이 모두 `package.json`에 있고, 빠지거나 "미정"인 것은 없습니다. 진입점 넷, 스타일시트 29개, GitHub의 확인 설명도 프로젝트와 맞습니다. `npm run check`, `icons`, `package`, `screenshots`는 있는지만 보고 돌리지 않았습니다.

### 작업 밖 원인

도구나 서비스가 없어 막힌 확인은 없습니다. 아래 둘은 main에서 실행해 봐야 확정할 수 있어 문제로 쓰지 않았습니다.

- **폴더가 100겹 이상일 때:** 크롬이 `getTree`에 답하지 않아(2초 기다림) 옮기기 창이 열리지 않습니다. 이때는 새로 연 갤러리도 그려지지 않습니다(4초 기다림). main도 같은 함수로 읽으므로 전부터 있던 한계로 보입니다.
- **옮기기 창이 열린 동안 화면이 다시 그려질 때:** Esc로 닫으면 포커스가 단추로 돌아가지 않고 `body`로 갑니다. 누르기 전에 바뀐 것이 없어도 그렇고, 코드로는 이 변경과 무관해 보입니다.

저장소의 파일은 고치지 않았고, 커밋도 하지 않았습니다. 끝났을 때 `git status --short`는 비어 있었습니다.

### 발행한 ISSUE

ISSUE-001(차단), ISSUE-002(차단)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
