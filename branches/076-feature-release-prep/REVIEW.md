# 076 출시 전 정리
상태: 병합 가능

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

## A 2차

대상 커밋: 57320b3 (리뷰: 서브 에이전트)

### R별 판정

- R1 참: `holdPreviews`(gallery.ts:1777-1785)가 `previewsHeld`(:264)를 올리고 요청을 먼저 멈추며, 끄기 단추(:1815)와 거둔 알림(:3424-3426)에서 쓴다. 붙잡은 동안 `requestPreviewsOf`는 바로 돌아간다(:1745). 페이지·oEmbed 요청은 `requestPreview`(:1734, :1736)에서만 나가고 그것은 `requestPreviewsOf`에서만 부른다(grep). web-previews.spec.ts:343·:406 통과, 경계 E2~E5 맞음.
- R2 참: preview-watch.ts는 이번 범위에서 바뀌지 않았고 `requestPreviewsOf`에는 붙잡음 검사만 더해졌다. web-previews.spec.ts:471 통과.
- R3 참: `CacheWriter.close`(cache-writer.ts:48-53), `WebPreviews.close`(web-previews.ts:369-373), `PlaylistThumbnails.close`(playlist-thumbnails.ts:122-126). reset이 `storage.local.clear()` 바로 앞에서 두 fetcher를 닫는다(gallery.ts:2378-2380). 결과를 이름으로 붙이는 곳(:559-564)은 그대로다. 단위 close 시험 2개와 reset.spec.ts:107 통과, 경계 C1~C6·E6·E7 맞음.
- R4 참: 새 조각에서 `</head>` 글자를 찾고 `holdsHeadEnd`도 참일 때만 멈춘다(web-previews.ts:279-282). `tags`는 주석, script·style·title·textarea 안, 속성 값 밖의 head 끝 태그만 알리고(:149-155) `findPreviewImage`는 그것을 건너뛴다(:214-215). 1MB 상한(:14, :274-277)은 그대로다. 단위 시험 통과, 경계 H1~H18 맞음.
- R5 참: R5 문장(DESIGN.md:46-47)이 코드와 맞는다. `opening()`으로 감싼 것은 동기화 저장소 다섯 개(gallery.ts:240, :274·:277-281, 모두 storage.sync 기본)이고 사진 저장소(:275)도 감쌌지만 PhotoStore.open은 던지지 않는다. storage.local 읽기는 try/catch로 감쌌다(:242-252, :301-311). boot.spec 3개 통과, 경계 E1 맞음.
- R6 참: photo-store.ts·start-failure.ts는 이번 범위에서 바뀌지 않았고, 고친 R6 문장은 gallery.ts:547의 알림 사슬과 맞는다. boot.spec.ts:115와 photo.test 통과.
- R7 참: 빌드한 dist/manifest.json의 `minimum_chrome_version` "116", build.mjs:55 target chrome116, PROJECT_CONTEXT:154·DECISIONS:24도 116. manifest.test 통과.
- R8 참: LICENSE 머리는 `Required Notice:` 줄과 `PolyForm Noncommercial License 1.0.0`이다. README의 Node 문장은 ISSUE-007로 고쳐졌다.
- R9 참: welcome.ts·messages.ts는 이번 범위에서 바뀌지 않았고 welcome.spec 통과.
- R10 참: ROADMAP:11-19에 075·076의 `[x]`, DECISIONS:513에 076 절.
- R11 참: `npm run build` exit 0, `npm run check` exit 0(tsc 오류 없음, 단위 34파일 444개, 브라우저 261개, 9.3분).
- R12 참(이번 차수에 다시 실행하지 않음): scripts/screenshots.mjs·screenshot-pictures.mjs는 이번 범위에서 바뀌지 않았다(`git diff --stat` 빈 출력). 예시 페이지는 `<head><meta charset><meta og:image></head>`(screenshots.mjs:80)라 R4를 바꿔도 같은 진짜 `</head>`에서 멈춘다.
- R13 참(이번 차수에 다시 대조하지 않음): PRIVACY·STORE·PUBLISH_GUIDE는 이번 범위에서 바뀌지 않았고, ISSUE-001·002를 고쳐 '모두 지움'과 '끄면 멈춤' 문장이 더 정확해졌다.
- 기록 문서와 규칙: IMPLEMENTATION 변경 표와 `git diff --name-status main...57320b3`이 양쪽 모두 빠짐없이 맞는다. 커밋 메시지는 `[유형] 요약` 형식이고 AI 서명이 없다.
- main 병합(e1b6a82): 부모는 dd1366e·94bdd5c(=main), merge-base 35b51fd. 병합이 더한 diff는 077의 diff와, 병합 결과가 main보다 더한 diff는 076의 diff와 같다(`index` 줄과 hunk 줄 번호만 다름). `git diff main...57320b3`에 077 코드(scopeCount, section-count, folders.spec)가 없다. folders.spec을 포함한 전체 시험 통과. 기록은 병합을 반영했다(DESIGN:79-80, IMPLEMENTATION:56-57, DECISIONS:561-562, HANDOFF:1·3·53, PROJECT_CONTEXT:8).
- 볼 것의 ISSUE
  - ISSUE-001 예: 쓰지 않은 결과가 close로 버려지고 그 뒤 write·flush는 쓰지 않는다. close한 fetcher는 요청하지 않는다(web-previews.ts:338 null, playlist-thumbnails.ts:86 undefined). reset이 비우기 직전에 닫는다(gallery.ts:2378-2379). 경계 E6(진행 중 요청이 끊기고 storage.local `[]`), E7(재생목록 `ytpl:` 경로도 `[]`, 1차 때는 코드로만 확인한 곳), C3(이미 보낸 set만 나감).
  - ISSUE-002 예: 단추와 거둔 알림 모두 `holdPreviews`로 감쌌고 세는 수다. 붙잡은 동안 IntersectionObserver 콜백이 와도 `requestPreviewsOf`에서 막힌다. finally와 `.then` 사이에는 마이크로태스크만 돌고, MutationObserver 콜백(preview-watch.ts:103-128)은 `cameNear`를 부르지 않는다. 경계 E2·E3(붙잡은 동안 0개, 끝난 뒤 근처 30개), E4(겹친 붙잡음: 둘째가 끝날 때까지 0개, 첫 새 요청은 클릭 3543ms 뒤), E5(끄는 중 다시 불러와도 0개).
  - ISSUE-003 예: DESIGN R5(:46-47), 설계와 이유(:101), 검증 방법(:148), DECISIONS:540-541을 고쳐, 문서가 main 때부터 같은 코드와 맞는다. 경계 E1(storage.local.get이 실패해도 안내 없이 열림).
  - ISSUE-004 예: script, 주석, 속성 값(따옴표·작은따옴표·따옴표 없음), style·title·textarea 안의 `</head>`에서는 멈추지 않고, 조각 경계를 넘는 경우도 맞다(H1~H15, H18). 조각마다 다시 읽는 비용은 작다(경계 P, 최악 127ms).
  - ISSUE-005 예: HANDOFF.md:48의 "단위 444개 + 브라우저 261개"가 이번 실행 결과(444/261)와 같다.
  - ISSUE-006 예: DECISIONS.md:540 목록이 동기화 저장소만 말하고, :541에 storage.local·사진은 그것 없이 연다고 적혀 있다.
  - ISSUE-007 예: README.md:61·:151과 DECISIONS.md:523이 "22(22.12 이상)·24·26 이상"이다. 설치된 패키지 engines 가운데 가장 좁은 것이 vitest 5.0.5의 `^22.12.0 || ^24.0.0 || >=26.0.0`이고 vite·rolldown(`^20.19.0 || >=22.12.0`) 등은 더 넓다.

### 실행한 확인

아래에서 `[WT] `는 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 && `를 줄인 것이다(리뷰가 돌려준 그대로). heredoc 본문과 임시 스크립트 원문은 리뷰가 뺀 그대로 생략.

- 다시 읽기: Read 도구로 DESIGN·IMPLEMENTATION·ISSUES·FIXES, gallery.ts·cache-writer.ts·web-previews.ts 일부, 저장한 diff 출력을 읽음. 명령:
  - `[WT] git status --short && git log --oneline -15 && ls branches/076-feature-release-prep/` → 깨끗함, HEAD 0760e5e, 기록 문서 5개
  - `[WT] grep -n "previewsHeld\|holdPreviews\|stopPreviewRequests\|requestPreviewsNear\|requestPreviewsOf\|function requestPreview\|requestPreview(\|previewsOn\b\|syncPreviewPermission\|setPreviewsOn\|\.close()\|flush()\|forgetFailures\|cancelAll" src/gallery/gallery.ts | head -120` → 읽음
  - `[WT] grep -rn "\.request(\|webPreviews\.\|playlistThumbnails\.\|requestPreview" src/ | grep -v "^src/gallery/web-previews.ts\|^src/gallery/playlist-thumbnails.ts"` → 요청은 :1734, :1736에서만 나감
  - `[WT] cat -n src/gallery/preview-watch.ts` → 읽음
  - `[WT] grep -n "async function reset" src/gallery/gallery.ts` → 2359
  - `[WT] grep -n "area\.\|writer\.\|closed\|cancelAll\|forgetFailures\|failed" src/gallery/web-previews.ts src/gallery/playlist-thumbnails.ts && grep -rn "storage\.local\.\(set\|remove\)" src/ | head -20` → 미리보기 캐시는 writer로만 씀. 따로 쓰는 곳은 gallery.ts:703(폴더 기록)뿐
  - `[WT] grep -rn "startTags\|holdsHeadEnd\|HEAD_END" src tests scripts | grep -v "^src/gallery/web-previews.ts" ; cat vitest.config.ts; ls tests/unit | head -50` → 다른 사용처 없음
  - `[WT] sed -n 1,80p tests/unit/web-previews.test.ts && grep -n "function pagedPage" -A 30 tests/unit/web-previews.test.ts` → 읽음
  - `[WT] grep -n "head\|076\|075" docs/ROADMAP.md | head -40` → 읽음
  - `[WT] grep -rn "storage\.local\|storage\.sync\|chrome\.storage\[" src/gallery/*.ts | grep -v "^\s*//" | head -40; grep -n "static async open\|async open\|storage\.\(sync\|local\)" src/gallery/metadata-store.ts src/gallery/thumbnail-store.ts src/gallery/folder-colors.ts src/gallery/folder-look-store.ts src/gallery/folder-shape-store.ts 2>/dev/null | head -30; ls src/gallery` → 읽음
  - `[WT] ls src src/* -d && grep -rln "class MetadataStore\|class ThumbnailStore\|class FolderColorStore\|class FolderLookStore\|class FolderShapeStore\|class PhotoStore" src && grep -rn "chrome.storage.sync\|chrome.storage.local\|storage: " $(grep -rln "class MetadataStore\|class ThumbnailStore\|class FolderColorStore\|class FolderLookStore\|class FolderShapeStore" src) | head -20` → exit 1(`ls -d` 인자 오류), 출력으로 src/storage 위치만 확인
  - `[WT] grep -n "chrome.storage\.\(sync\|local\)\|static async open\|FolderShapeStore" src/storage/*.ts | head -30` → 다섯 저장소 모두 storage.sync 기본
  - `[WT] grep -n "### .*076" docs/DECISIONS.md && awk '/### .*076/{f=1} f{print NR": "$0} /^### / && !/076/{if(f)exit}' docs/DECISIONS.md | head -80` → 읽음
  - `[WT] for p in vitest @playwright/test playwright playwright-core typescript esbuild vite @types/chrome @types/node rolldown tinypool; do f=node_modules/$p/package.json; [ -f $f ] && node -e "const j=require('./$f');console.log(j.name, j.version, JSON.stringify(j.engines||null))"; done; ls node_modules | head -60` → 읽음
  - `[WT] find node_modules -name package.json -not -path "*/test/*" -maxdepth 4 | while read f; do node -e "try{const j=require('./$f'); if(j.engines&&j.engines.node&&j.name) console.log(j.name+'@'+j.version+'  '+j.engines.node)}catch(e){}"; done | sort -u` → 가장 좁은 것은 vitest `^22.12.0 || ^24.0.0 || >=26.0.0`
  - `[WT] grep -n "Node" README.md docs/*.md .workflow/PROJECT_CONTEXT.md | head -20` → 읽음
  - `[WT] grep -n "static async open" -A 40 src/gallery/photo-store.ts | head -70` → 던지지 않음
  - `[WT] sed -n 1,200p tests/e2e/fixtures.ts` → 읽음
  - `[WT] sed -n 1,80p tests/e2e/web-previews.spec.ts && grep -n "^async function\|^function\|^const\|^test(" tests/e2e/web-previews.spec.ts` → 읽음
  - `[WT] cat -n src/gallery/request-limiter.ts && sed -n 1,160p src/gallery/playlist-thumbnails.ts | cat -n | sed -n 25,160p` → 읽음
  - `[WT] sed -n 1,80p src/gallery/start-failure.ts && grep -n "status\b\|id=\"status\"" src/gallery/index.html | head -5` → 읽음
  - `[WT] sed -n 80,120p tests/e2e/web-previews.spec.ts && sed -n 314,406p tests/e2e/web-previews.spec.ts && cat tests/e2e/png.ts | head -20 && grep -n "playlist\|ytpl\|oembed" tests/e2e/youtube.spec.ts | head -20` → 읽음
  - `[WT] git show --stat --format='%h %s' 57320b3 | cat && git show --stat --format='%h %s' 0760e5e | cat` → 읽음
  - `[WT] grep -n "^test(" tests/e2e/boot.spec.ts tests/e2e/reset.spec.ts` → 읽음
  - `[WT] git log --format='%h %an <%ae>%n%B---' fb13858..0760e5e | grep -v "^$" | cat` → 커밋 메시지가 `[유형] 요약` 형식이고 AI 서명 없음
  - `[WT] cat .gitignore && git ls-files release | head && grep -n "og:image\|</head>\|<head>" scripts/screenshots.mjs | head && grep -n "chrome116\|target" scripts/build.mjs | head -5 && grep -n "116" .workflow/PROJECT_CONTEXT.md docs/DECISIONS.md | head -8 && head -3 LICENSE && git diff --stat fb13858...57320b3 -- scripts src/manifest.json docs/PRIVACY.md docs/ROADMAP.md docs/STORE.md docs/PUBLISH_GUIDE.md LICENSE src/gallery/welcome.ts src/gallery/messages.ts src/gallery/photo-store.ts src/gallery/start-failure.ts src/gallery/preview-watch.ts src/gallery/request-limiter.ts | cat` → 마지막 diff 빈 출력(바뀌지 않음)
  - `[WT] git show main:docs/HANDOFF.md | head -3 | cut -c1-200 && git show main:docs/HANDOFF.md | sed -n 3p | grep -o "진행 중인[^.]*\." ; git show main:docs/HANDOFF.md | sed -n 3p | tail -c 400; echo; git show 57320b3:docs/HANDOFF.md | sed -n 3p | tail -c 300; echo; git show 35b51fd:docs/HANDOFF.md | head -1` → 077도 병합 전에 "병합·push됨"으로 미리 쓰는 같은 관례
  - `[WT] grep -n "단위 444개\|077 이후\|001~077\|다음은 078" docs/HANDOFF.md | cut -c1-120 && grep -n "R3\|R4\|R5" branches/076-feature-release-prep/DESIGN.md | head -12 | cut -c1-80` → 읽음
  - `[WT] git status --short && git rev-parse --abbrev-ref HEAD && git rev-parse --short HEAD` → 깨끗함, feature/076-release-prep, 0760e5e
- diff:
  - `[WT] git merge-base fb13858 57320b3 && git diff --stat fb13858...57320b3 && git diff --name-status fb13858...57320b3` → merge-base fb13858, 23개 파일
  - `[WT] git diff fb13858...57320b3 -- . ':(exclude)branches' | head -1500` → 기록 폴더 밖 diff를 읽음
  - `[WT] mkdir -p /private/tmp/claude-501/s/111819006897/scratchpad && git diff fb13858...57320b3 > /private/tmp/claude-501/s/111819006897/scratchpad/rediff.txt; wc -l /private/tmp/claude-501/s/111819006897/scratchpad/rediff.txt; grep -n '^diff --git' /private/tmp/claude-501/s/111819006897/scratchpad/rediff.txt` → 경로 없이 받은 전체 diff 1461줄, 기록 폴더 부분도 읽음
  - `[WT] git log --oneline --graph -12 && git show --stat e1b6a82 && git log --oneline main -5 && git rev-parse main 94bdd5c && git log --oneline dd1366e..e1b6a82` → main은 94bdd5c
  - `[WT] MB=$(git merge-base dd1366e 94bdd5c); echo "merge-base: $MB"; git log --oneline -1 $MB; echo "--- compare (077 changes on main) vs (what merge added to 076 side)"; diff <(git diff $MB 94bdd5c) <(git diff dd1366e e1b6a82) && echo "IDENTICAL: merge added exactly main's 077 changes"; echo "--- compare (076 side changes) vs (what merge has over main)"; diff <(git diff $MB dd1366e) <(git diff 94bdd5c e1b6a82) && echo "IDENTICAL: merge keeps exactly 076 changes over main"` → exit 1이지만 차이는 `index` 줄과 hunk 줄 번호뿐
  - `[WT] cat package.json && cat playwright.config.ts && node --version && git rev-parse HEAD && git diff 57320b3 HEAD --stat` → node v26.15.0, HEAD와 대상의 차이는 FIXES.md·ISSUES.md뿐
  - ``[WT] git diff --name-status main...57320b3 > /private/tmp/claude-501/s/111819006897/scratchpad/ns.txt; cat /private/tmp/claude-501/s/111819006897/scratchpad/ns.txt | grep -v "^.\s*branches/"; echo "--- table paths missing from name-status:"; grep -o '^| `[^`]*`' branches/076-feature-release-prep/IMPLEMENTATION.md | sed 's/^| `//; s/`$//' | while read p; do grep -q "	$p$" /private/tmp/claude-501/s/111819006897/scratchpad/ns.txt || echo "MISSING: $p"; done; echo "--- name-status paths (non-branches) missing from table:"; grep -v "	branches/" /private/tmp/claude-501/s/111819006897/scratchpad/ns.txt | cut -f2 | while read p; do grep -q "| \`$p\`" branches/076-feature-release-prep/IMPLEMENTATION.md || echo "NOT IN TABLE: $p"; done`` → 양쪽 모두 빠진 것 없음
  - `[WT] git diff main...57320b3 -- src/gallery/gallery.ts src/gallery/gallery.css | grep -n "scopeCount\|section-count\|sectionCount" ; echo "grep-exit=$?"; git diff main...57320b3 -- tests/e2e/folders.spec.ts | wc -l` → 걸리는 줄 없음(grep-exit=1), 0줄
- 빌드·시험:
  - `[WT] npm run build 2>&1 | tail -20; echo "exit: ${PIPESTATUS[0]}"; cat dist/manifest.json | head -30` → "built dist/", `minimum_chrome_version` "116"(zsh라 exit 값은 찍히지 않음)
  - `[WT] npm run build > /private/tmp/claude-501/s/111819006897/scratchpad/build.log 2>&1; echo "exit=$?"; cat /private/tmp/claude-501/s/111819006897/scratchpad/build.log` → exit=0
  - `[WT] npm run check > /private/tmp/claude-501/s/111819006897/scratchpad/check.log 2>&1; echo "exit=$?" >> /private/tmp/claude-501/s/111819006897/scratchpad/check.log`(백그라운드) → exit=0. tsc 통과, Test Files 34 passed, Tests 444 passed, Playwright 261 passed(9.3m)
  - 진행 확인(엿보기만 함): `tail -5 /private/tmp/claude-501/s/111819006897/scratchpad/check.log; grep -c "✓\|✘" /private/tmp/claude-501/s/111819006897/scratchpad/check.log`, `grep -n "Test Files\|Tests \|passed\|failed\|exit=" /private/tmp/claude-501/s/111819006897/scratchpad/check.log | head; sed -n 1,30p /private/tmp/claude-501/s/111819006897/scratchpad/check.log`, `sed -n 55,70p /private/tmp/claude-501/s/111819006897/scratchpad/check.log`, `tail -3`·`tail -2`·`tail -4`·`tail -1` 등 여러 번, Monitor `until grep -q "^exit=" /private/tmp/claude-501/s/111819006897/scratchpad/check.log; do sleep 2; done; grep -E "^exit=|passed|failed|flaky" /private/tmp/claude-501/s/111819006897/scratchpad/check.log | tail -6`
- 경계 값: 임시 파일을 scratchpad 아래에 만듦(원문 생략): `bounds/head-end.ts`, `bounds/out/head-end.mjs`, `e2e/bounds.spec.ts`, `e2e/pw.config.mjs`, `e2e/package.json`. 명령:
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/bounds && sed -i '' "s#'../../../../../../../Users/hyunseop#'/Users/hyunseop#g" head-end.ts && head -5 head-end.ts`
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/bounds && python3 - <<'EOF' …(PART 선택으로 바꾸는 스크립트)… EOF` 다음 줄 `tail -4 head-end.ts && /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269/node_modules/.bin/esbuild head-end.ts --bundle --platform=node --format=esm --target=node22 --outfile=/private/tmp/claude-501/s/111819006897/scratchpad/bounds/out/head-end.mjs 2>&1 | tail -3` → 27.9kb 묶음
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad && PART=heads node -I bounds/out/head-end.mjs 2>&1; echo "exit=$?"; PART=writers node -I bounds/out/head-end.mjs 2>&1; echo "exit=$?"` → "node: bad option: -I" exit=9(두 번)
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad && PART=heads node bounds/out/head-end.mjs 2>&1; echo "exit=$?"; PART=writers node bounds/out/head-end.mjs 2>&1; echo "exit=$?"` → exit=0, 0(경계 H·C)
  - `grep -c "✘\|flaky\|retry" /private/tmp/claude-501/s/111819006897/scratchpad/check.log; cd /private/tmp/claude-501/s/111819006897/scratchpad && PART=perf node bounds/out/head-end.mjs 2>&1; echo "exit=$?"` → 0, exit=0(경계 P)
  - `[WT] npx playwright test --config /private/tmp/claude-501/s/111819006897/scratchpad/e2e/pw.config.mjs > /private/tmp/claude-501/s/111819006897/scratchpad/e2e/run1.log 2>&1; echo "exit=$?"; grep -E "^E[0-9]|✓|✘|passed|failed|Error|error" /private/tmp/claude-501/s/111819006897/scratchpad/e2e/run1.log | cut -c1-400 | head -60` → exit=1, "Cannot use 'import.meta' outside a module"(scratch 폴더가 ESM이 아니었음)
  - `cat /private/tmp/claude-501/s/111819006897/scratchpad/e2e/run1.log | head -40` → 읽음
  - `cd /private/tmp/claude-501/s/111819006897/scratchpad/e2e && printf '{ "type": "module" }\n' > package.json && cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 && npx playwright test --config /private/tmp/claude-501/s/111819006897/scratchpad/e2e/pw.config.mjs > /private/tmp/claude-501/s/111819006897/scratchpad/e2e/run1.log 2>&1; echo "exit=$?"; grep -E "^E[0-9]|✓|✘|passed|failed|Error" /private/tmp/claude-501/s/111819006897/scratchpad/e2e/run1.log | cut -c1-500 | head -60` → exit=0, 7 passed(경계 E)
  - H(head 끝 읽기, 단위. og:image /a.png가 앞쪽에, 더 선호되는 og:image:secure_url /late.png가 진짜 `</head>` 뒤 다음 조각에 있음. 숫자는 읽은 조각 수). 입력 → 기대 → 결과:
    1. H1 style 안 `</head>` → 지나가서 3에서 멈춤, /a.png → /a.png, 3
    2. H2 title 안 → 같음 → 같음
    3. H3 textarea 안 → 같음 → 같음
    4. H4 진짜 `</HEAD >`(대문자·공백) → 2 → /a.png, 2
    5. H5 `</he`|`ad>`(조각 경계) → 2 → /a.png, 2
    6. H6 `</head`|`>`(조각 경계) → 2 → /a.png, 2
    7. H7 `</headx>` → head 끝 아님, 3 → /a.png, 3
    8. H8 `</head/>` → head 끝 태그, 1 → /a.png, 1
    9. H9 열린 script 안 `</head>`가 다음 조각에서 닫히고 진짜 끝이 옴 → 2 → /a.png, 2
    10. H10 열린 주석 안 `</head>`가 다음 조각에서 닫힘 → 3 → /a.png, 3
    11. H11 script 안 `</HeAd>` → 3 → /a.png, 3
    12. H12 noscript 안 `</head>` → 멈춤(요청 문언이 "`</head>`에서 멈춤"이고 설계의 건너뛰는 목록에 noscript가 없음) → null, 1(HTML 파서로는 head를 닫지 않지만 아주 드물어 문제로 쓰지 않음)
    13. H13 template 안 `</head>` → H12와 같은 이유로 멈춤 → null, 1
    14. H14 작은따옴표 속성 값 안 → 3 → /a.png, 3
    15. H15 따옴표 없는 속성 값 `content=a</head>` → 값은 "a</head"이고 `>`가 태그를 닫으므로 head 끝 아님, 3 → /a.png, 3
    16. H16 head 끝이 없음 → 끝까지 읽어 /late.png → /late.png, 5
    17. H17 빈 본문 → null → null, 1
    18. H18 script 안 가짜만, 진짜 끝은 2번째 조각, 이미지 없음 → 2에서 멈춤, null → null, 2
    19. P 약 1MB 페이지, 모든 조각의 script 안에 `</head>` → (요청·설계가 정하지 않음, 결과만 적음) → 64KB×17개 7ms, 16KB×64개 10ms, 4KB×251개 34ms, 1KB×1001개 127ms, 모두 /a.png(비용이 작아 문제로 쓰지 않음)
  - C(close, 단위). 입력 → 기대 → 결과:
    1. C1 write → close → 1.1초 → flush → 쓰기 없음 → `[]`
    2. C2 close → write → flush, close 두 번 → 쓰기 없음, 오류 없음 → `[]`
    3. C3 flush가 set을 보낸 중에 close → write → 보낸 것만(설계: 이미 보낸 쓰기는 비우기보다 먼저) → `[{"og:c":1}]`
    4. C4 진행 중 요청 → close → null, 캐시 없음, 다시 물어도 null, 쓰기 없음 → result null, get undefined, again null, fetched 1, writes `[]`
    5. C5 캐시된 뒤 close → 캐시 값을 그대로 주고 모아 둔 결과는 버림 → after = https://s.example/a.png, fetched 1, writes `[]`
    6. C6 재생목록 진행 중 close → undefined, 쓰기 없음 → result undefined, again undefined, fetched 1, writes `[]`
  - E(브라우저, scratch spec, dist 확장). 입력 → 기대 → 결과:
    1. E1 열 때 storage.local.get 실패 → 안내 없이 연다(R5 하위 항목) → ready true, 덮개 0, 카드 1, pageerror 없음
    2. E2 remove가 1.5초 뒤 false → 그동안 0개, 끝나면 근처 요청, 켜진 채, '돌려주지 못했습니다' → 0 / 30(/p149까지) / '미리보기 끄기' / 해당 문구
    3. E3 remove가 1.5초 뒤 reject → 그동안 0개, 알림, 다시 요청 → 0 / 30 / "미리보기를 바꾸지 못했습니다: Remove failed" / '미리보기 끄기'
    4. E4 붙잡음 두 개가 겹침(remove false 약 1.5초, 아직 허락된 상태의 거둔 알림 contains 약 3.5초) → 둘 다 끝날 때까지 0개 → 사이 구간 0개, 첫 새 요청은 클릭 3543ms 뒤, 그 뒤 30개
    5. E5 끄는 중(remove 1.5초) 북마크를 더해 다시 불러옴 → 0개 → 0개
    6. E6 진행 중 요청이 있는 채 '모두 초기화', 응답은 storage.local.clear를 붙잡은 동안 옴 → 다시 연 뒤 storage.local이 빔 → /a 요청 끊김, `[]`, 버튼 '미리보기 켜기'
    7. E7 재생목록 oEmbed 응답이 sync.clear 중에 들어와 썸네일이 보임 → 초기화 → `ytpl:` 열쇠 없음 → `[]`, '초기화했습니다.'
- 실행·검증 명령: 5단계는 볼 것에 들지 않아 하지 않음. `[WT] ls -la && ls docs && grep -n "실행·검증 명령" -A 40 .workflow/PROJECT_CONTEXT.md | head -80` → §17 명령 확인, 쓴 명령(`npm run build`, `npm run check`)은 §17과 같음. `npm run screenshots`는 R12 관련 파일이 이번 범위에서 바뀌지 않았고 볼 것이 아니어서 실행하지 않음. 작업 밖 원인으로 막힌 확인 없음
- A 확인: `git diff --name-only 57320b3 HEAD -- . ':!branches/'` → 출력 없음(비어 있음)

### 발행한 ISSUE·찾은 문제

- ISSUE-001~ISSUE-007 확인됨
- 새로 찾은 문제 없음(차단·권고 모두 없음)

## 최종 확인

대상 커밋: 57320b3

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
