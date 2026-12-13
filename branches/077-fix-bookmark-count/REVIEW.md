# 077 전체 북마크 제목 옆 숫자를 북마크 수로
상태: 병합 가능

## A 1차

대상 커밋: 1dd6034 (리뷰: 서브 에이전트)

### R별 판정

- R1 참: `src/gallery/gallery.ts:1494`는 검색어가 없으면 `scopeCount()`를 쓰고, `:1504-1506`은 `전체`이면 `items.length`다. `items`는 트리 전체에서 주소가 있는 노드를 모은 목록이고(`src/gallery/bookmarks.ts:19-40`), 숨은 `#count`도 같은 목록으로 센다(`gallery.ts:1437-1440`). `folders.spec.ts:58`(타일 3개일 때 `4`) 통과. 경계 값 B1~B6, B11, B13에서 모두 `#count`의 N과 같음.
- R2 참: 북마크가 바뀌면 다시 읽기를 거쳐 숫자를 다시 정함(load → render → applyFilter → showSection). `folders.spec.ts:379`(`5`)와 `:385`(`2`) 통과. 경계 값 B10도 맞음.
- R3 참: 검색 중에는 전처럼 `shown`을 쓰고, 다른 범위는 `scopeCount`의 else 분기로 전과 같은 타일 수. `keepHeadingRoom`은 `모두 정리`가 보일 때(`중복`)만 재므로 값이 그대로. 기대값을 바꾸지 않은 기존 시험 `home.spec.ts`:174·185·273·515, `tags.spec.ts`:162·612·615, `folders.spec.ts`:356, `duplicates.spec.ts`:120·244·261 통과. `folders.spec.ts:362`(검색어를 지우면 `4`)와 경계 값 B7~B9가 맞음.
- R4 참: `gallery.css:1284`가 `inline-block`이고 `folders.spec.ts:60`이 이를 확인해 통과. 제목 칸 폭을 1px씩 바꿔 봐도 숫자가 일부만 보이는 폭이 없음(경계 값). 600px에서 inline과 inline-block 스크린샷이 바이트까지 같고, 제목 높이는 둘 다 40px, 숫자의 x(192.48)와 폭(37.62)도 같음. 제목 폭 시험 `home.spec.ts:1058`, `duplicates.spec.ts:396` 통과.
- R5 참: `npm run check` 통과(타입 검사 오류 없음, 단위 419개, 브라우저 253개, EXIT=0. 빌드는 test:e2e 안에서 실행).
- 기록 문서와 규칙: IMPLEMENTATION 변경 표의 파일 6개가 모두 `git diff --name-status`에 있고 적힌 줄 번호도 맞음. 요청에 없어 정한 동작(폴더만 있으면 0, 같은 주소는 따로 셈, 새 폴더·옮기기는 그대로, `num()` 형식, 숫자 통째로 말줄임)은 모두 DESIGN에 있음. DESIGN이 076에 대해 한 말은 076 DESIGN.md 77·80줄과 맞고, `gallery.ts` hunk도 겹치지 않음. HANDOFF에 병합 전부터 "077 병합됨"이라고 쓴 것은 075와 같은 관례. README·CONTRIBUTING·CHANGELOG는 없음. "실행·검증 명령" 절(§17)은 package.json 스크립트 8개, scripts/*.mjs, .gitignore와 모두 맞음.

### 실행한 확인

- 다시 읽기: `Read`는 Read 도구. 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && git branch --show-current && git log --oneline -5 && ls branches/077-fix-bookmark-count/` → 변경 없음, fix/077-bookmark-count, DESIGN.md·IMPLEMENTATION.md·REVIEW.md
  - Read: DESIGN.md, IMPLEMENTATION.md, `.workflow/PROJECT_CONTEXT.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls -la && ls docs/ && cat package.json && ls tests tests/e2e tests/unit 2>/dev/null | head -80` → README.md·CONTRIBUTING·CHANGELOG 없음
  - Read: `gallery.ts` 440-559, 556-805, 800-1039, 1340-1539, `bookmarks.ts`, `folders.spec.ts` 1-110, 310-389
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "section-count\|sectionCount\|section-name\|sectionName\b" src/gallery/*.ts src/gallery/*.html src/gallery/*.css | head -40; echo ----; grep -n "let scope\|scope = \|const CATEGORIES\|CATEGORIES" src/gallery/gallery.ts | head -30` → 숫자를 쓰는 곳은 showSection과 keepHeadingRoom뿐
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "^function render\b\|^function render(\|function render()" src/gallery/gallery.ts` → 975
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "section-count" tests/e2e/*.ts; echo ----; grep -n "a Korean or a Latin search word\|중복’s rule\|rule.*in English" tests/e2e/home.spec.ts tests/e2e/duplicates.spec.ts` → 확인문 위치를 찾음(folders 356), 시험 1058·396
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 150,190p tests/e2e/home.spec.ts; echo ----; sed -n 255,276p tests/e2e/home.spec.ts; echo ----; sed -n 495,518p tests/e2e/home.spec.ts` → 모두 폴더 범위·태그 칩·중복 범위
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "export function num\|function num" src/gallery/*.ts; sed -n 215,228p design/console-ui/Home.dc.html; echo ----; sed -n 1255,1300p src/gallery/gallery.css` → 시안 222줄은 SITES.length, `.section-title`은 높이·줄 높이 40px에 nowrap·ellipsis
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 80,100p src/gallery/i18n.ts; grep -n "allTitle\|count.bookmarks\|count.found\b\|'count.found'\|count.foundIn" src/gallery/i18n.ts src/gallery/*.ts src/_locales/*/messages.json 2>/dev/null | head -20; grep -rn "section-name\|section-title" src/gallery/gallery.css | head`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "^#" README-workflow.md | head -40; echo ----; grep -n "^#" docs/ROADMAP.md | head -40; echo ----; grep -n "숫자\|개수\|section\|구역 제목\|북마크 수" docs/ROADMAP.md | head -20` → 관련 규칙 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,70p docs/HANDOFF.md | cut -c1-400 | sed -n 1,60p`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git log --oneline -8 -- docs/HANDOFF.md && git show 3f99953 --stat | head -20 && git log --format='%h %s' --first-parent main -6`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git show d3b27f4:docs/HANDOFF.md | head -3 | cut -c1-120; echo ----; git branch -a; echo ----; git worktree list`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git show ffaf9f3:docs/HANDOFF.md | head -3 | cut -c1-120; echo; git show 267c30b:docs/HANDOFF.md | head -3 | cut -c1-120; echo; git log --oneline main -3 -- docs/HANDOFF.md` → 075도 병합 전부터 "001~075 병합됨"으로 씀
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git ls-tree --name-only 1dd6034 && cat playwright.config.ts && sed -n 1,80p tests/e2e/fixtures.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git show main:tests/e2e/folders.spec.ts | sed -n 352p; git show 1dd6034:tests/e2e/folders.spec.ts | sed -n '352p;356p'; git show 1dd6034:docs/DECISIONS.md | sed -n 261p | cut -c1-200; git show 1dd6034:docs/HANDOFF.md | sed -n '1p;53p' | cut -c1-150; git show 1dd6034:docs/HANDOFF.md | sed -n 8p | grep -o "구역 제목([^)]*)[^)]*)" | head -2` → main 352 = 확인문, 1dd6034 352 = `fill('재즈')`, 356 = 확인문(권고의 근거)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 150,170p tests/e2e/tags.spec.ts; echo ----; sed -n 600,618p tests/e2e/tags.spec.ts; echo ----; sed -n 110,122p tests/e2e/duplicates.spec.ts` → 모두 검색 중이거나 중복 범위
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "타일 수\|구역 개수\|구역 제목\|section-count\|제목 옆 숫자\|찾은 수" docs/DECISIONS.md | cut -c1-400` → 062의 "구역 개수는 보이는 타일 수"(364줄)는 중복 범위 이야기라 그대로 맞음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,80p src/gallery/i18n.ts | grep -n "localStorage\|KEY\|key\|navigator\|getUILanguage" ; grep -n "export function parseSearch" -A 30 src/gallery/search.ts | head -50` → `   `와 `#`은 검색어 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 76,100p src/gallery/index.html`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "undo\b\|'undo'\|status-undo\|undo-button\|toast-action\|status-action" src/gallery/index.html src/gallery/gallery.ts | head -10; grep -n "되돌리기" tests/e2e/edit-flow.spec.ts | head -5`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 30,75p tests/e2e/edit-flow.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,12p docs/DECISIONS.md | cut -c1-300; grep -n "^### " docs/DECISIONS.md | tail -8` → 기록 방식을 정한 규칙 없음
- diff:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --name-status main...1dd6034 && echo ---- && git diff --stat main...1dd6034` → 9개 파일(M 6, A 3), +166 −10
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...1dd6034` → 전체를 읽음(출력이 길어 저장된 파일로 읽음)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git rev-parse main 1dd6034 HEAD && git merge-base main 1dd6034 && wc -l src/gallery/gallery.ts src/gallery/gallery.css src/gallery/bookmarks.ts && grep -n "showSection\|scopeCount\|keepHeadingRoom\|sectionCount\|let items\|items = \|const items\|#count\|countEl\|function num\b\|function num(" src/gallery/gallery.ts | head -80` → main=35b51fd(병합 기준), HEAD=1dd6034
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git ls-tree --name-only feature/076-release-prep branches/ | grep 076; git log --oneline main..feature/076-release-prep | head; git diff --name-status main...feature/076-release-prep | head -40`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git show feature/076-release-prep:branches/076-feature-release-prep/DESIGN.md | grep -n "HANDOFF\|PROJECT_CONTEXT\|상태 줄\|DECISIONS\|구역\|section" | cut -c1-300; echo ----; git diff main...feature/076-release-prep -- .workflow/PROJECT_CONTEXT.md | cut -c1-200; echo ----; git diff main...feature/076-release-prep -- src/gallery/gallery.css | grep -n "^@@" ` → 076 DESIGN 77·80줄이 077 DESIGN의 말과 맞음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --check main...1dd6034; echo "diff-check exit=$?"; git log -1 --format='%H %an %s%n%b' 1dd6034` → exit=0, `[fix] 077 …`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...feature/076-release-prep -- src/gallery/gallery.ts | grep "^@@" | cut -c1-120; echo ----; git diff main...1dd6034 -- src/gallery/gallery.ts | grep "^@@" | cut -c1-120; echo ----; git status --short` → hunk가 겹치지 않음, 변경 없음
- 빌드·시험:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node --version && npx playwright --version && ls ~/Library/Caches/ms-playwright 2>/dev/null | head && cat scripts/build.mjs | head -60` → Node v26.15.0, Playwright 1.64.1, chromium-1248
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npm run build 2>&1 | tail -20; echo "exit=$?"; ls dist dist/gallery | head -30` → "built dist/", exit=0(이 값은 tail의 종료 코드. 빌드 성공은 아래 test:e2e 안 빌드로도 확인)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad && (npm run check > /private/tmp/claude-501/s/782379623709/scratchpad/check.log 2>&1; echo "EXIT=$?" >> /private/tmp/claude-501/s/782379623709/scratchpad/check.log)` (백그라운드)
  - 위 결과(Monitor 명령 `until grep -q "^EXIT=" /private/tmp/claude-501/s/782379623709/scratchpad/check.log; do sleep 5; done; grep -E "^EXIT=|passed|failed|flaky|skipped" /private/tmp/claude-501/s/782379623709/scratchpad/check.log | tail -8`, 확인 명령 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -nE "^EXIT=|Test Files|Tests  |passed|failed|flaky|skipped|error TS|✘|×" /private/tmp/claude-501/s/782379623709/scratchpad/check.log | tail -20; echo ----; sed -n 1,12p /private/tmp/claude-501/s/782379623709/scratchpad/check.log`) → tsc 오류 없음, Test Files 33 passed, Tests 419 passed, 253 passed (6.7m), EXIT=0
  - `sleep 1; tail -5 /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → 진행 중(100번째 시험)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short; git stash list | head -3; echo "---"; grep -c "✓" /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → 변경 없음
  - `grep -nE "home.spec.ts:1058|duplicates.spec.ts:396|folders.spec.ts:(44|336|365)" /private/tmp/claude-501/s/782379623709/scratchpad/check.log | cut -c1-220; grep -nE "^ +✓ +[a-z]|Test Files|Tests " /private/tmp/claude-501/s/782379623709/scratchpad/check.log | head -3; grep -cE "^\s+✓\s+[0-9]+ tests/e2e" /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → 5개 모두 ✓, 브라우저 ✓ 253
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short; echo "status-exit=$?"; ps -axo pid,command | grep -E "ms-playwright|playwright test" | grep -v grep | wc -l` → 변경 없음, 남은 브라우저 0
- 경계 값: 임시 스크립트를 heredoc·Write로 만듦(원문 생략). 명령:
  - `mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad/boundary/shots && cat > /private/tmp/claude-501/s/782379623709/scratchpad/boundary/pw.config.mjs <<'EOF' …(본문 생략)… EOF` 와 `echo ok`. 그다음 Write: `boundary.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npx playwright test --config /private/tmp/claude-501/s/782379623709/scratchpad/boundary/pw.config.mjs > /private/tmp/claude-501/s/782379623709/scratchpad/boundary/run.log 2>&1; echo "exit=$?"; grep -E "RESULT|✓|✘|passed|failed|Error|expect|Expected|Received" /private/tmp/claude-501/s/782379623709/scratchpad/boundary/run.log | cut -c1-600 | head -120` → exit=1, `Cannot use 'import.meta' outside a module`, No tests found. 원인은 임시 폴더에 ESM 설정이 없던 것. 그 폴더에 리뷰가 만들지 않은 `b077.spec.ts`(16:08)가 이미 있어 같이 잡혔고, 둘 다 불러오지 못해 시험은 하나도 돌지 않음
  - `ls -la /private/tmp/claude-501/s/782379623709/scratchpad/ /private/tmp/claude-501/s/782379623709/scratchpad/boundary/; sed -n 1,40p /private/tmp/claude-501/s/782379623709/scratchpad/boundary/run.log`
  - `ps -axo pid,etime,command | grep -E "playwright|vitest|scripts/build.mjs|npm run" | grep -v grep | cut -c1-250; echo ----; head -5 /private/tmp/claude-501/s/782379623709/scratchpad/boundary/b077.spec.ts; ls -la /private/tmp/claude-501/s/782379623709/scratchpad/077 | head -20; cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git log -1 --format='%ci' 1dd6034` → 같이 도는 시험 없음
  - `S=/private/tmp/claude-501/s/782379623709/scratchpad; R=$S/rv077-sub; mkdir -p $R/shots && mv $S/boundary/boundary.spec.ts $R/boundary.spec.ts && mv $S/boundary/pw.config.mjs $S/boundary/run.log $R/ && rm -rf $S/boundary/shots $S/boundary/test-results && printf '{ "type": "module" }\n' > $R/package.json && cat > $R/pw.config.mjs <<'EOF' …(본문 생략)… EOF` 와 `sed -i '' "s#scratchpad/boundary/shots#scratchpad/rv077-sub/shots#" $R/boundary.spec.ts && grep -n "SHOTS =" $R/boundary.spec.ts && ls -la $S/boundary $R` → 리뷰가 만든 파일만 옮기고 지움. `b077.spec.ts`는 손대지 않음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npx playwright test --config /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/pw.config.mjs > /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run.log 2>&1; echo "exit=$?"; grep -E "RESULT|✓|✘|passed|failed|Error:|Expected|Received|SyntaxError" /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run.log | cut -c1-700 | head -150` → 11개 통과, 2개 실패(둘 다 리뷰 스크립트 탓). B3은 제목 기대를 `중복`으로 잘못 씀(실제 `중복된 북마크`). B5는 부모 '3'이 없음(`Can't find parent bookmark for id.`)
  - sed·python으로 B3·B5 고침(본문 생략). 그다음 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npx playwright test --config /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/pw.config.mjs -g "B3|B5" > /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run2.log 2>&1; echo "exit=$?"; grep -E "RESULT|✓|✘|passed|failed|Error:|Expected|Received" /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run2.log | cut -c1-400` → exit=0, 2개 통과. 뿌리 폴더는 `["1:북마크바","2:기타 북마크"]`
  - `grep "RESULT B6 geometry" /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run.log | sed 's/^RESULT B6 geometry //' | python3 -c "…(본문 생략)…"; ls -la /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/shots` → R4 수치. Read로 `shots/sheet.png`를 봄
  - `cat > /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/sweep.spec.ts <<'EOF' …(본문 생략)… EOF` 와 `sed -i '' 's#testMatch: /boundary\\.spec\\.ts$/#testMatch: /(boundary|sweep)\\.spec\\.ts$/#' /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/pw.config.mjs; cat /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/pw.config.mjs; cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npx playwright test --config /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/pw.config.mjs sweep > /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run3.log 2>&1; echo "exit=$?"; grep -E "RESULT|✓|✘|passed|failed|Error" /private/tmp/claude-501/s/782379623709/scratchpad/rv077-sub/run3.log | cut -c1-300` → exit=0, 3개 통과. Read로 `sweep-*.png` 세 장을 봄(R4)
  - 결과(입력 → 기대(출처) → 결과):
    - B1 북마크·폴더 없음 → 0, `북마크 0개`(요청) → 0 / `북마크 0개`
    - B2 폴더만 있음(F1, F2/[F3], 기타/OF), 폴더 타일 3개 → 0(요청·DESIGN) → 0 / `북마크 0개` / 폴더 타일 3
    - B3 같은 주소 3개(D1·D2, X/[D3]) → 3(DESIGN) → 3 / `북마크 3개`. `중복` 범위 → 타일 수 3(R3) → 3
    - B4 7단계 아래(T, L1/…/L6/[DEEP]) → 2(DESIGN) → 2 / `북마크 2개`
    - B5 북마크바는 비고 기타 북마크에 O1·O2 → 2, 폴더 타일 1(DESIGN) → 2 / `북마크 2개` / 1
    - B6 1,234개(Big 1000·기타 200·북마크바 34): 한국어 → `1,234`, `북마크 1,234개` → 같음. 영어 → `All bookmarks`, `1,234`, `1,234 bookmarks` → 같음
    - R4 1px마다 제목 칸 폭(inline-block, 기대: 숫자가 일부만 보이는 폭 없음, 다 들어가면 전과 같음): 한국어 1,234, 136~184px는 136~152 `전체 북마…`, 153~182 `전체 북마크…`, 183~184 `전체 북마크 1,234`. 한국어 19, 136~162px는 160까지 말줄임, 161부터 `전체 북마크 19`. 영어 1,234, 176~224px는 222까지 `All bookmar…`/`All bookmark…`/`All bookmarks…`, 223부터 숫자 전체. inline으로 되돌려 비교: 170px에서 inline은 `전체 북마크 1…`, inline-block은 `전체 북마크…`. 150·185·195·205·215·230·600px는 둘의 PNG 크기가 같고, 600px는 바이트가 같음(true)
    - B7 `전체`에서 검색: `   ` → 4, 제목 `전체 북마크`(R1) → 같음. `#` → 4 → 4. `zzzz` → 0(R3) → 0. `example` → 4 → 4. `j1` → 1 → 1. 빈 값 → 4 → 4
    - B8 태그 칩 `#t1` → 1, 제목 `#t1` → 같음. ×로 지우면 → 4, `전체 북마크` → 같음
    - B9 범위별: 폴더 → 타일 수 3 → 3. 태그 없음 → 4 → 4. 중복 → 0 → 0. 전체 → 4 → 4
    - B10 바꾸기(R2): J1을 북마크바로 옮김 → 4 → 4. 새 빈 폴더 → 4 → 4. 갤러리에서 A 지우기 → 3 → 3. 되돌리기 → 4 → 4. 기타 북마크의 하나뿐인 O1을 지움(기타 타일 사라짐) → 3 → 3. 북마크바를 모두 지움 → 0 → 0
    - B11 `javascript:void(0)`·`chrome://settings/`·`file:///tmp/x.html`·`about:blank`·`data:text/plain,hi`·`https://ok.example/`(6개 모두 만들어짐) → 6 → 6 / `북마크 6개`
    - B12 폴더 창을 연 채로 → 4 → 4
    - B13 영어, 북마크 1개 → `All bookmarks` / `1` / `1 bookmark` → 같음
  - 작업 밖 원인으로 막힌 확인(서브 에이전트): 모바일 북마크(시험용 Chromium 프로필에 뿌리 폴더 '3'이 없어 만들 수 없음. 대신 기타 북마크로 확인, B5), 관리 북마크(기업 정책. 확장 API로 만들 수 없음). 사용자 결정(2026-12-13): 실제 크롬에서 직접 확인하기로 함. 사용자 답: "맞게 나옴".
- 실행·검증 명령: 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls scripts/ && cat vitest.config.ts && cat .gitignore && grep -n "release\|zip\|bookmark-console" scripts/package.mjs | head -10 && grep -n "screenshot-\|promo-small\|release/" scripts/screenshots.mjs | head -10 && grep -n "icon-\|icon.svg\|icon-small" scripts/icons.mjs | head -8` → §17과 맞음
  - 작업 밖 원인으로 막힌 확인(서브 에이전트): 실제 크롬에 직접 올려 보는 확인(`chrome://extensions`에서 로드)은 하지 않음. §17대로 자동 확인은 브라우저 시험 253개로 함. 사용자 결정(2026-12-13): A가 `npm run build`(exit=0)로 1dd6034의 `dist/`를 다시 만들고, 사용자가 실제 크롬에 올려 직접 확인. 사용자 답: "맞게 나옴".
- A 확인: `git diff --name-only 1dd6034 HEAD -- . ':!branches/'` → 출력 없음(비어 있음)

### 발행한 ISSUE·찾은 문제

- ISSUE-001 (권고) DESIGN의 R3 검증 방법에 적힌 시험 줄 번호가 대상 커밋과 다름: 기록 폴더 안 DESIGN.md만 고치고 다시 읽어 확인됨

## 최종 확인

대상 커밋: 1dd6034

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
