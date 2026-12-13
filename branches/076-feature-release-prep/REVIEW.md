# 076 출시 전 정리
상태: A 작업

## A 1차

대상 커밋: fb13858 (리뷰: 서브 에이전트)

### R별 판정

- R1 거짓: 끄기와 onRemoved 때 대기·진행 중 요청이 멈추고 끊기며, 캐시에 남지 않는다(단위 경계 11–13, 브라우저 경계 23–25, e2e 통과). 그러나 끄기 단추를 누른 뒤 `permissions.remove`가 끝나기 전에는 새 요청이 나간다(ISSUE-002).
- R2 참: 경계 16–22. 열 때 한 화면(H=800) 안의 31/150개만 요청한다. 폴더 종이, 스크롤, 검색, 폴더 창 목록 높이도 맞다. 캐시에 있는 것은 요청 없이 보인다.
- R3 참: 결과는 이름 색인(`k:<urlKey>`/`p:<id>`, preview-watch.ts)으로 해당 타일에만 붙는다(코드로 확인). 캐시 쓰기를 모은다: 34개 열쇠를 한 번에, 결과 50개를 쓰기 1번에(경계 15·18). 다만 이 모아 쓰기 때문에 066 '모두 초기화'가 깨진다(ISSUE-001).
- R4 참: 경계 1–9 모두 통과, 1MB 상한 그대로. ISSUE-004 참고.
- R5 거짓: 동기화 저장소 실패와 첫 그리기 실패는 안내를 보인다(boot.spec 통과). 그러나 `storage.local` 읽기가 실패하면 안내 없이 그대로 열린다(ISSUE-003).
- R6 참: 경계 29와 boot.spec.
- R7 참: `src/manifest.json:7` 116, `scripts/build.mjs:55` chrome116, `tests/unit/manifest.test.ts:15` 116, PROJECT_CONTEXT §8(154줄) 116+, `DECISIONS.md:24` 116, dist 매니페스트의 최소 크롬 116.
- R8 참: LICENSE는 PolyForm Noncommercial 1.0.0과 저작권 줄을 갖췄고, README는 한국어·영어로 요구한 절을 모두 갖췄다. ISSUE-007 참고.
- R9 참: `messages.ts:164-165`에 '소스 공개'/'Source available'과 비상업 이용 문구가 있고 링크는 그대로다.
- R10 참: ROADMAP에서 075 항목이 [x](075), 076 항목 일곱 개가 [x](076)이고, DECISIONS에 076 절이 있다.
- R11 참: `npm run check` EXIT=0.
- R12 참: `npm run screenshots` EXIT=0. 네 장 모두 예시 타일에 그림이 보이고 바깥 요청은 0이며, 한국어·영어와 다크·라이트를 갖췄다. 네 장과 홍보 타일을 눈으로 확인했다.
- R13 참: localStorage 열쇠, 대표 이미지 호스트, 다시 확인 주기(웹 30일/7일/1일, 재생목록 30일/1일), 보이는 것만 요청이 코드와 맞다. STORE.md와도 어긋나지 않는다. 다만 PRIVACY의 '모두 지움' 문장은 ISSUE-001 때문에 늘 맞지는 않는다.

### 실행한 확인

아래에서 `W `는 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 && `를 줄인 것이다(리뷰가 돌려준 그대로). heredoc 본문은 '(스크립트 원문 제외)'.

- 다시 읽기: Read 도구로 `DESIGN.md`, `IMPLEMENTATION.md`, `.workflow/PROJECT_CONTEXT.md`, 임시 폴더의 `full.diff` 전체(1–3491줄), `release/`의 PNG 다섯 장, 임시 폴더의 명령 목록 파일. 명령:
  - `W git status --short && git log --oneline -8 && ls branches/076-feature-release-prep/ && ls` → 작업 트리 깨끗, HEAD 79a7974
  - `W ls -la .workflow docs && ls .workflow/agents && wc -l .workflow/PROJECT_CONTEXT.md README.md README-workflow.md docs/*.md && cat package.json` → scripts: build, typecheck, test, test:e2e, check, icons, package, screenshots. §17과 맞음
  - `W ls -a && find . -maxdepth 3 -iname '*CONTRIBUTING*' -not -path './node_modules/*' ; find . -maxdepth 3 -iname '*CHANGELOG*' -not -path './node_modules/*'; cat README-workflow.md` → CONTRIBUTING·CHANGELOG 없음
  - `W cat playwright.config.ts vitest.config.ts && cat scripts/build.mjs && node --version && ls tests/e2e tests/unit` → node v26.15.0
  - `W sed -n 1,80p src/gallery/web-previews.ts && grep -n 'head' src/gallery/web-previews.ts`, `W sed -n 80,232p src/gallery/web-previews.ts` → 읽음
  - `W grep -n 'syncPreviewPermission\|previewsOn\b\|navigator.onLine\|addEventListener(.online\|keysByUrl = \|keysByUrl.set\|keysByUrl.clear\|itemsById.set\|itemsById.clear\|function render\b\|function render(' src/gallery/gallery.ts | head -60` → 읽음
  - `W sed -n 225,300p src/gallery/gallery.ts && echo ----- && sed -n 480,560p src/gallery/gallery.ts && echo ---- && sed -n 1800,1830p src/gallery/gallery.ts`, `W sed -n 975,1100p src/gallery/gallery.ts` → 읽음
  - `W grep -n 'signature\|export function renderTiles\|export function renderCards\|replaceChildren\|function reconcile\|reuse' src/gallery/render.ts | head -50` → 타일 서명에 url 포함. `W sed -n 560,740p src/gallery/render.ts` → 읽음
  - `W grep -n '^const .*await\|^let .*await\|^await \|^  await\|^try {' src/gallery/gallery.ts | head -40; grep -n 'await' src/gallery/gallery.ts | awk -F: '$1<420' ` → 최상위 await 목록
  - `W sed -n 293,330p src/gallery/gallery.ts && grep -n 'async function previewsGranted' -A8 src/gallery/gallery.ts && grep -rn 'storage\.local\|storage\.sync' src/gallery/thumbnail-store.ts src/gallery/folder-colors.ts src/gallery/folder-look-store.ts src/gallery/folder-shape-store.ts src/storage/*.ts 2>/dev/null | head -20; ls src/gallery src/storage` → 읽음
  - `W grep -rn 'chrome.storage.local' src/ | grep -v '^\s*//' | head -30` → storage.local 사용처
  - `W cat .gitignore && git check-ignore -v release/screenshot-1.png dist/manifest.json test-results/x; git ls-files release | head; ls -la release` → dist/·release/·test-results/는 무시 대상, release는 추적하지 않음
  - `W sed -n 1,200p tests/e2e/fixtures.ts` → 읽음
  - `W node -e "console.log(require('os').tmpdir())"; echo "TMPDIR=$TMPDIR"; grep -rn "localStorage\.\(getItem\|setItem\|removeItem\)\|'gallery\.[a-zA-Z]*'" src --include=*.ts | grep -o "'gallery\.[a-zA-Z.]*'" | sort | uniq -c` → tmpdir /var/folders/l1/…/T
  - `W grep -rnoh "'gallery\.[a-zA-Z.]*'" src | sort | uniq -c; grep -rn "localStorage" src | grep -v "^\s*//" | grep -o "localStorage\.[a-zA-Z]*([^)]*)" | sort | uniq -c | head -40` → localStorage 열쇠
  - `W grep -rn "'gallery.folderShape'\|'gallery.languageReopen'\|'gallery.resetDone'\|'gallery.importDone'\|'gallery.shortcutHint'\|'gallery.recentFolders'\|'gallery.folderWindow'" src | head; sed -n 1,80p src/gallery/reset.ts` → SETTINGS_KEYS에 언어 없음, 폴더 창 있음
  - `W sed -n 25,60p src/gallery/folder-shape.ts; grep -n "sessionStorage" -r src | head; grep -n "'gallery.languageReopen'" -A3 src/gallery/palette.ts | head` → 읽음
  - `W cat docs/PRIVACY.md` → R13 대조
  - `W grep -n "loading\|decoding\|referrerPolicy" src/gallery/render.ts | head -20` → lazy loading
  - `W grep -n "export function setCardThumbnail\|export function setPaperThumbnail" -A30 src/gallery/render.ts | head -80` → 읽음
  - `W sed -n 1,35p src/gallery/playlist-thumbnails.ts | grep -n "TTL\|MAX_REQUESTS"; cat src/manifest.json; grep -rn "114" --include=*.md . 2>/dev/null | grep -v node_modules | grep -v "^./branches/0[0-6]" | head -20` → TTL 30일/1일, 최소 크롬 116, 낡은 114 없음
  - `W cat docs/ROADMAP.md | head -40; git show main:docs/ROADMAP.md | grep -n "075\|076" ` → R10 확인
  - `W sed -n 60,112p src/gallery/photo-store.ts && sed -n 160,215p src/gallery/photo-store.ts` → open은 실패를 던지지 않음
  - `W sed -n 1,75p tests/e2e/web-previews.spec.ts && grep -n "folder-open\|#search\|'#search'\|search.fill\|locator('#search')" tests/e2e/*.spec.ts | head -5 && grep -n "playlist?list\|PLgood\|oembed" tests/e2e/youtube.spec.ts | head -10` → 읽음
  - `W grep -n "export function isYouTubeImageUrl" -A12 src/gallery/youtube.ts` → 읽음
  - `W grep -n "naturalWidth\|isPlaceholder\|120" src/gallery/render.ts src/gallery/youtube.ts | head; cat tests/e2e/png.ts | head -40` → 자리표시 규칙
  - `W sed -n 1,26p docs/DECISIONS.md | cut -c1-200 && grep -n "^### " docs/DECISIONS.md | tail -5` → 002 항목 116, 076 절 있음
  - `W sed -n 1,24p src/gallery/folder-shape.ts; grep -n "'shape\.\|view\.small\|view\.medium\|view\.large\|view\.list" src/gallery/messages.ts | head -12; sed -n 90,96p docs/HANDOFF.md | cut -c1-160` → README 기능 대조
  - `W grep -n "RECENT\|withRecent" -A6 src/gallery/move-picker.ts | head -30; grep -n "개인정보\|Privacy\|privacy" docs/STORE.md | head; sed -n '/### 개인정보/,/### 배포/p' docs/STORE.md | head -40` → 최근 폴더 5개
  - `W sed -n 68,114p docs/STORE.md` → PRIVACY와 맞음
  - `W sed -n 2125,2145p src/gallery/gallery.ts; sed -n 3285,3300p src/gallery/gallery.ts; grep -n "togglePreviews\|setPreviewsOn\|requestPreviewsNear\|stopPreviewRequests" src/gallery/gallery.ts` → 읽음
  - `W grep -rn "permissions.remove\|permissions\.request" src | grep -v "^\s*//"` → 읽음
  - `W sed -n 2325,2365p src/gallery/gallery.ts` → reset 읽음
  - `W grep -n "모두 초기화\|everything\|reset-all\|confirm" tests/e2e/reset.spec.ts | head -30`, `W sed -n 1,60p tests/e2e/reset.spec.ts` → 읽음
  - `W grep -n "pagehide" src/gallery/gallery.ts; grep -n "storage.local.clear\|chrome.permissions.remove({ origins: PREVIEW_ORIGINS }).catch" src/gallery/gallery.ts; grep -n "write(key\|async flush\|setTimeout(() => void this.flush" src/gallery/cache-writer.ts; grep -n "function togglePreviews\|function requestPreviewsOf\|if (!previewsOn || !element.isConnected)\|chrome.permissions.onRemoved.addListener" src/gallery/gallery.ts; grep -n "HEAD_END" src/gallery/web-previews.ts; grep -n "단위 419개" docs/HANDOFF.md; grep -n "사진 저장소" docs/DECISIONS.md; grep -n "22.12" README.md; grep -n "R5:" branches/076-feature-release-prep/DESIGN.md | head -2` → 위치 줄 번호
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/edge && grep -n "REVIEW\|clearedAt\|writesAfterClear\|ogKeysBeforeReset\|answered.push\|waitForTimeout\|pagehide" reset-edge.mjs | head -40; W sed -n 1,40p src/gallery/cache-writer.ts; grep -n "cancelAll\|flush()" src/gallery/web-previews.ts | head; grep -n "function stopPreviewRequests" -A 12 src/gallery/gallery.ts` → cancelAll은 쓰지 않은 결과를 버리지 않음
  - `W grep -n "모두 초기화\|Reset everything\|reset everything" PRIVACY.md README.md docs/DECISIONS.md docs/STORE.md 2>/dev/null | head -20; grep -n "초기화\|reset" branches/076-feature-release-prep/DESIGN.md | head` → DESIGN에 초기화와 캐시 쓰기 관계 없음
  - `W sed -n 410,425p docs/DECISIONS.md; grep -n "storage.local" PRIVACY.md | head; grep -rn "everything\|모두" PRIVACY.md | head -8` → 066 기록(PRIVACY.md는 루트에 없음)
  - `W ls; ls docs; grep -rln "개인정보\|Privacy" --include=*.md . 2>/dev/null | grep -v node_modules | head` → docs/PRIVACY.md
  - `W grep -n "초기화\|Reset\|reset\|지우\|delete\|erase" docs/PRIVACY.md | head -20; git diff --name-status main...fb13858 -- docs/PRIVACY.md; ls test-results | head; git status --short --ignored test-results release dist | head` → PRIVACY.md:18/:54, M
  - `W grep -n "opening(" src/gallery/gallery.ts | head -20; sed -n 236,310p src/gallery/gallery.ts` → opening 대상과 storage.local의 try/catch
  - `python3 -I - <<'EOF' (스크립트 원문 제외) EOF` → 대화 기록에서 실행한 도구 목록 뽑기. `python3 -I - <<'EOF' > /private/tmp/claude-501/s/111819006897/scratchpad/transcript-extract.txt (스크립트 원문 제외) EOF` 다음 줄 `wc -c /private/tmp/claude-501/s/111819006897/scratchpad/transcript-extract.txt` → 19365 바이트. `python3 -I - <<'EOF' (스크립트 원문 제외) EOF` → 긴 명령 원문. `python3 -I - <<'EOF' > /private/tmp/claude-501/s/111819006897/scratchpad/commands.txt (스크립트 원문 제외) EOF` 다음 줄 `wc -l /private/tmp/claude-501/s/111819006897/scratchpad/commands.txt; grep -c "^\[" /private/tmp/claude-501/s/111819006897/scratchpad/commands.txt` → 명령 목록
  - `W sed -n 1783,1802p src/gallery/gallery.ts; sed -n 3388,3410p src/gallery/gallery.ts; grep -n "CacheWriter\|writer" src/gallery/playlist-thumbnails.ts | head -5; grep -n "초기화\|reset" branches/076-feature-release-prep/IMPLEMENTATION.md | head` → ISSUE-001·002 위치
  - `W grep -n "R1\b\|R1:" branches/076-feature-release-prep/DESIGN.md | head; sed -n 36,60p branches/076-feature-release-prep/DESIGN.md` → R 문장
  - `W sed -n 1,33p branches/076-feature-release-prep/DESIGN.md; grep -n "head" branches/076-feature-release-prep/DESIGN.md` → 요청과 R4
  - `W grep -n "head\|1MB\|미리보기" docs/ROADMAP.md | head -12; sed -n 62,80p branches/076-feature-release-prep/DESIGN.md` → 읽음
  - `W git log --oneline -S "단위 419개" -- docs/HANDOFF.md | cat; git log --oneline -3 main -- docs/HANDOFF.md | cat; git diff --stat $(git log --format=%h -1 -S "단위 419개" -- docs/HANDOFF.md) main -- tests | tail -3` → ffaf9f3(075)
  - `W grep -n "사진\|PhotoStore\|opening\|start-failure\|시작 실패\|storage.local" branches/076-feature-release-prep/DESIGN.md | sed -n 1,40p; grep -n "R5\|start-failure\|opening" branches/076-feature-release-prep/IMPLEMENTATION.md | head` → 읽음
  - `W sed -n 80,99p branches/076-feature-release-prep/DESIGN.md` → 설계와 이유 R1–R5
  - `W grep -n "async function syncPreviewPermission" -A 8 src/gallery/gallery.ts; grep -n "async function previewsGranted" -A 8 src/gallery/gallery.ts; sed -n 1764,1782p src/gallery/gallery.ts; sed -n 1720,1751p src/gallery/gallery.ts` → previewsOn 게이트
  - `W grep -n "116" .workflow/PROJECT_CONTEXT.md tests/unit/manifest.test.ts scripts/build.mjs src/manifest.json | head; sed -n 24p docs/DECISIONS.md | cut -c1-160; grep -n "소스 공개\|Source available\|비상업\|noncommercial\|non-commercial" src/gallery/messages.ts | head -6; head -3 LICENSE; git status --short; git rev-parse --short HEAD` → R7·R8·R9 근거, 깨끗, 79a7974
  - `W grep -n "async function keptFolders\|await playlistThumbnails.load\|await webPreviews.load\|^const thumbnailStore\|^const photos" src/gallery/gallery.ts; grep -n "HEAD_END.test\|HEAD_END.lastIndex\|MAX_BYTES\|async function readStart\|function readStart" src/gallery/web-previews.ts; grep -n "static async open\|static open" src/gallery/photo-store.ts src/gallery/thumbnail-store.ts 2>/dev/null | head; grep -rn "storage.sync\|storage.local" src/gallery/thumbnail-store.ts 2>/dev/null | head -3; ls src/gallery | grep -i thumb` → 위치 줄 번호
  - `W grep -rn "class ThumbnailStore" src | head -2; f=$(grep -rln "class ThumbnailStore" src | head -1); grep -n "static async open\|storage\.\(sync\|local\)" "$f" | head -5; git status --short; git rev-parse --short HEAD` → ThumbnailStore는 storage.sync, 깨끗, 79a7974
- diff:
  - `W git branch --show-current && git rev-parse HEAD && git worktree list && echo ---- && git diff --name-status fb13858 HEAD && echo ---- && git log --oneline main..HEAD | cat && echo ---- && git merge-base main fb13858 && git rev-parse main` → feature/076-release-prep. fb13858..HEAD는 DESIGN.md·IMPLEMENTATION.md만 다름. merge-base 35b51fd(그때 main과 같음)
  - `W git diff --stat main...fb13858 | cat && git diff --name-status main...fb13858 | cat` → 37 files, +2427 −219. IMPLEMENTATION 표의 34개와 기록 문서 3개가 모두 들어 있음
  - `W git diff main...fb13858 > /private/tmp/claude-501/s/111819006897/scratchpad/full.diff; wc -l /private/tmp/claude-501/s/111819006897/scratchpad/full.diff; grep -n '^diff --git' /private/tmp/claude-501/s/111819006897/scratchpad/full.diff` → 3491줄, 37개. 전체를 읽음
  - `W git show main:src/gallery/web-previews.ts | grep -n "area.set" ; git show main:src/gallery/playlist-thumbnails.ts | grep -n "area.set"; git show main:src/gallery/gallery.ts | grep -n "pagehide"; git status --short; git rev-parse HEAD` → main은 322·102줄에서 바로 씀, pagehide는 3307(태그만). 깨끗, 79a7974ce5cb3c635a878c315b0a84c93e52231e
  - `W sed -n 2325,2370p src/gallery/gallery.ts; echo ----MAIN----; git show main:src/gallery/gallery.ts | grep -n "storage.local.clear" ; git show main:src/gallery/gallery.ts | sed -n "$(git show main:src/gallery/gallery.ts | grep -n 'storage.local.clear' | head -1 | cut -d: -f1 | awk '{print $1-25}'),+40p"` → reset()은 main과 같음
  - `W git rev-parse main; git log --oneline 35b51fd..main | cat; git merge-base main fb13858; git diff --stat ffaf9f3 35b51fd -- tests | tail -3; git show main:docs/HANDOFF.md | grep -n "단위 [0-9]*개"` → 리뷰 중 main이 94bdd5c로 나아감(077 병합: 1dd6034·c87ae79·94bdd5c), merge-base는 그대로 35b51fd라 리뷰한 diff는 같음. 병합 전에 main을 받아야 하고 gallery.ts·messages.ts·HANDOFF가 겹칠 수 있음(DESIGN에 예상돼 있음)
  - `W grep -n "^## " .workflow/PROJECT_CONTEXT.md | head -20; git diff main...fb13858 -- .workflow/PROJECT_CONTEXT.md | grep "^[-+]" | grep -v "^+++\|^---" | cut -c1-200` → §8(137–156)의 154줄이 116+
- 빌드·시험:
  - `W npm run check > /private/tmp/claude-501/s/111819006897/scratchpad/check.log 2>&1; echo "EXIT=$?" >> /private/tmp/claude-501/s/111819006897/scratchpad/check.log` → EXIT=0. tsc 통과, Test Files 34 passed (34), Tests 441 passed (441), built dist/, Playwright 259 passed (7.1m), test-results/.last-run.json은 passed
  - `W grep -n "zip\|release" scripts/package.mjs | head -8; tail -5 /private/tmp/claude-501/s/111819006897/scratchpad/check.log` → release/bookmark-console-<version>.zip, EXIT=0
  - `W head -40 /private/tmp/claude-501/s/111819006897/scratchpad/check.log; grep -n "Test Files\|Tests \|passed\|failed\|flaky\|skipped\|built dist\|error" /private/tmp/claude-501/s/111819006897/scratchpad/check.log | head -20; grep -n "boot.spec\|web-previews.spec\|welcome.spec" /private/tmp/claude-501/s/111819006897/scratchpad/check.log` → 실패·flaky 없음
  - `W node -e "const m=require('./dist/manifest.json'); console.log('min', m.minimum_chrome_version)" && grep -c "" dist/gallery/gallery.js && ls dist dist/gallery | head -30` → min 116
  - `W timeout 600 npm run screenshots 2>&1 | tail -20; echo "EXIT=${pipestatus[1]}"; ls -la release; git status --short` → EXIT=0, 네 장 모두 "answered 12 example pages and 12 pictures, cut off 0 other web requests", promo-small.png 저장, PNG 다섯 개, git status 빈 출력
  - `W ls -la test-results | head -20; find test-results -type f | head -20; grep -n "retries\|outputDir\|trace\|screenshot" playwright.config.ts` → backup 시험 출력 파일
  - `W cat test-results/.last-run.json; echo; date; grep -n "testInfo.outputPath\|outputPath(" tests/e2e/backup.spec.ts | head -5` → passed, failedTests []
  - `grep -n "Test Files\|Tests \|passed\|failed\|flaky\|skipped\|built dist\|EXIT\|tsc" /private/tmp/claude-501/s/111819006897/scratchpad/check.log | head -20; head -8 /private/tmp/claude-501/s/111819006897/scratchpad/check.log` → 34/441, built dist/, 259 passed, EXIT=0
- 경계 값: Write·Edit 도구로 임시 스크립트 셋을 만듦(원문 생략): `/private/tmp/claude-501/s/111819006897/scratchpad/edge/unit-edge.mjs`, `browser-edge.mjs`, `reset-edge.mjs`. 명령:
  - `mkdir -p /private/tmp/claude-501/s/111819006897/scratchpad/edge && W npx esbuild src/gallery/web-previews.ts src/gallery/playlist-thumbnails.ts src/gallery/request-limiter.ts src/gallery/cache-writer.ts --bundle --format=esm --platform=neutral --outdir=/private/tmp/claude-501/s/111819006897/scratchpad/edge/lib --out-extension:.js=.mjs --log-level=warning && ls /private/tmp/claude-501/s/111819006897/scratchpad/edge/lib` → 4개 묶음(실제 순서는 `mkdir -p … && cd <워크트리> && npx esbuild …`)
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/edge && node unit-edge.mjs /private/tmp/claude-501/s/111819006897/scratchpad/edge/lib` → 14/14 PASS와 INFO 1개
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/edge && timeout 600 node browser-edge.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 2>&1 | tail -60` → 두 번 실행, 둘 다 12/13(FAIL 1개는 시험 그림 탓, 경계 24)
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/edge && python3 - <<'EOF' (스크립트 원문 제외) EOF` 다음 줄 `grep -n "BIG_PNG\|crc32" browser-edge.mjs | head; timeout 300 node browser-edge.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 playlists 2>&1 | tail -8` → 2/2 PASS
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/edge && timeout 400 node reset-edge.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 3 2>&1 | tail -10` → 1·2회 0개, 3회 4개 남음
  - `W npx esbuild src/storage/url-key.ts --bundle --format=iife --global-name=urlKeyModule --target=chrome116 --outfile=/private/tmp/claude-501/s/111819006897/scratchpad/edge/url-key.iife.js --log-level=warning && cd /private/tmp/claude-501/s/111819006897/scratchpad/edge && python3 - <<'EOF' (스크립트 원문 제외) EOF` 다음 줄 `timeout 600 node reset-edge.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 4 2>&1 | tail -10` → 경계 30
  - 단위(076 모듈을 esbuild로 묶어 실행, 14/14 통과). 입력 → 기대 → 결과:
    1. 조각 `</head`|빈 조각|`>` → `>` 조각에서 멈춤 → 3조각에서 멈추고 찾음
    2. `<`|`/head>` → 2조각 → 2
    3. `</hEaD>` → 1 → 1
    4. `</head\t>` → 1 → 1
    5. `</headline>` → 끝까지 읽음 → late.png, 3
    6. 끝이 `</head`(닫는 `>` 없음) → 끝까지 → 2, 찾음
    7. 400KB×3 → 4번째 조각 안 읽음 → 3
    8. 이미지가 1MB 뒤에만 → '없음' 캐시 → null, {u:null,t:0}
    9. 빈 페이지 → null → null
    10. head의 `<script>` 문자열 속 `</head>` + 다음 조각에 og:image → (DESIGN에 정의 없음, 결과만 기록) → null, 1조각, '없음' 캐시(ISSUE-004)
    11. 진행 중인 요청 없이 cancelAll 뒤 요청 → 이미지 → 이미지
    12. 요청 10개 중 cancelAll 두 번 → 모두 null, 캐시 없음 → null×10, fetch 4번, 캐시 {}
    13. 재생목록: 멈춘 요청은 기억하지 않고, 실패는 cancelAll을 넘어 forgetFailures까지 기억 → 기대와 같음(calls 3, cache [ytpl:PLa])
    14. CacheWriter 쓰기 실패 → 버리고 다음은 따로 씀, 빈 flush는 쓰지 않음 → [{og:c:3}]
    15. 지연 안의 결과 50개 → 쓰기 1번 → 1번, 25 열쇠, 마지막 값 49
  - 브라우저(dist를 Playwright Chromium 1000x800에 올림). 입력 → 기대 → 결과:
    16. 북마크 150개로 열기 → 위아래 한 화면 안만 요청 → 31개(/p0–/p30), 정확히 같음
    17. 폴더 종이 → f0–f2 → 같음
    18. 캐시 쓰기 → 결과 수보다 적게 → 34 열쇠를 1번에
    19. scrollY=800 → 빠짐 0, 넘침 0 → 같음
    20. 검색 'P14' → 보이는 결과 11개 모두 요청 → 빠짐 0
    21. 폴더 창(목록 높이 301) → f0–f7 → 같음
    22. 캐시된 P0를 다시 열기 → 요청 없이 그림 → 그림 보임, 요청 0
    23. 재생목록 4개 진행 중에 끄기 → 4개 끊김, 캐시 없음 → 같음
    24. 다시 켜기 → 12개 요청, 8개 보임, 8개 캐시 → 같음(첫 실행은 shown 0이었음. 시험 그림이 1×1이라 render.ts의 YouTube 자리표시 규칙(너비 120 이하)에 걸림. 480×360으로 바꿔 다시 실행, 제품 결함 아님)
    25. onRemoved 흉내 → 4개 끊김, 캐시 없음, '미리보기 켜기' → 같음
    26. remove가 1.5초 걸리는 동안 스크롤 → 새 요청 0 → 30개, 캐시 62(ISSUE-002)
    27. 열 때 storage.local.get 실패 → R5 안내 → 안내 없이 정상으로 열림(ISSUE-003)
    28. 첫 그리기 뒤의 load 실패 → 안내 없음, 그린 화면 유지 → 같음
    29. 사진 IndexedDB 열기 실패 → 사진 없이 열고 알림 한 번 → '이 PC의 사진을 읽지 못해 사진 없이 열었습니다.', 오류 표시
    30. 미리보기 결과가 계속 들어오는 중 모두 초기화(북마크 40개, 결과는 600ms마다, 4회) → 다시 연 뒤 og 캐시 0 → 3회에서 4개 남음(ISSUE-001. clear 뒤의 set 호출은 페이지가 닫히는 중이라 로그에 잡히지 않았고, 다시 연 뒤 storage.local을 직접 읽어 확인)
- 실행·검증 명령: §17을 package.json의 scripts와 맞춰 봄(위 `cat package.json` 명령과 `W for p in vitest @playwright/test esbuild typescript @types/node vite; do printf "%s: " $p; node -e "const p=require('./node_modules/$p/package.json'); console.log(p.version, JSON.stringify(p.engines||{}))" 2>/dev/null || echo missing; done; ls node_modules | grep -i '^vite$\|rolldown' ` → vitest 5.0.5 `^22.12.0 || ^24.0.0 || >=26.0.0`, vite 8.3.5 `^20.19.0 || >=22.12.0`) → build, typecheck, test, test:e2e, check, icons, package, screenshots 모두 맞고 '미정' 없음. `npm run icons`(추적 파일인 src/icons PNG를 다시 씀, 076이 바꾸지 않은 명령), `npm run package`(076이 바꾸지 않아 §17 문구만 대조), `npm ci`·`npx playwright install chromium`(설치 금지, 이미 설치돼 있음)은 실행하지 않음. 크롬에 직접 올려 보기는 dist를 Playwright Chromium에 올린 실행으로 대신함. 작업 밖 원인으로 막힌 확인 없음

### 발행한 ISSUE·찾은 문제

- ISSUE-001 (차단) '모두 초기화' 뒤에도 미리보기 캐시가 storage.local에 다시 써짐
- ISSUE-002 (차단) 미리보기를 끈 뒤 권한을 돌려주는 동안 새 요청이 나감
- ISSUE-003 (차단) R5 문장의 storage.local 실패에 안내가 없음
- ISSUE-004 (권고) head 안 스크립트 문자열의 `</head>`에서도 읽기를 멈춤
- ISSUE-005 (권고) HANDOFF의 시험 수가 낡음
- ISSUE-006 (권고) DECISIONS의 시작 실패 안내 목록에 '사진 저장소'가 있음
- ISSUE-007 (권고) README의 Node 버전 문구

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
