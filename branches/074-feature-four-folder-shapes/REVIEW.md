# 074 폴더 모양을 네 가지로 줄이고 미리보기 잘림 고침
상태: 병합 가능

## A 1차

대상 커밋: c80b77c (리뷰: 서브 에이전트)

### R별 판정

- R1 참: 모양 넷(`src/gallery/folder-shape.ts:12-20`, 기본·카드·격자·캡슐 순서). `messages.ts`의 `shape.film`·`shape.clipboard`·`shape.drawer`, `gallery.css`의 필름·클립보드·서랍 규칙, `shapeSlots`의 그 경우가 모두 지워짐. `src`에 남은 지운 모양 이름은 `RETIRED_FOLDER_SHAPES`(`folder-shape.ts:27`)와 설명 주석(`backup.ts:315`, `folder-shape.ts:23-25`)뿐으로 DESIGN의 R1 검증 방법이 뺀 곳. 빌드 결과도 `dist/gallery/gallery.css`에 해당 data-shape 규칙 0개, `gallery.js`에는 `RETIRED_FOLDER_SHAPES` 한 줄뿐. 브라우저 시험 83·84(한국어·영어 이름, 아이콘 4개) 통과. 탐침: 아이콘 32×22·18·24·22, 모양 칸은 두 칸씩 두 줄.
- R2 참: 저장소가 `isFolderShape`로 읽고 읽은 값만 다시 씀(`src/storage/folder-color-store.ts`의 `parseFolderValues`·`write`). 단위 `folder-colors.test.ts:135` 통과. 브라우저 82 통과(필름 폴더가 기본, 체크도 기본, 카드를 적용하면 `fs`에 `['stack']`만).
- R3 참: `backup.ts:322`·`:331`. 단위 `backup.test.ts:337` 통과, 아래 경계 값 모두 기대대로.
- R4 참: 상자 규칙 `gallery.css:2278-2283`, 브라우저 81 통과. 탐침: 네 모양 × 글자 2종·이미지·종이를 여러 창 크기에서, 폴더 설정을 연 채와 닫은 채 모두 16:9, 폭 = min(미리보기 폭, 높이×16/9), 가운데, 위가 미리보기 위와 같음, 글자·이미지가 그림 안쪽. 낮지 않은 독(1440×1000, 1920×1080)은 main의 `gallery.css`를 같은 페이지에 바꿔 넣고 비교해 32경우 모두 자리·크기·탭 높이·글자 크기가 같음.
- R5 참: 1440×900에서 폴더 설정을 열면 미리보기 302×169.9. 네 모양 × 종이·글자·이미지 모두 같고, 자동·이미지·글자·색 탭으로 옮겨도 같음.
- R6 참: 낮은 독 일곱 크기에서 기본과 카드의 글자 크기가 같고(예: 1440×700에서 9.91px·20.38px), 글자가 모두 그림 안쪽.
- R7 참: DECISIONS에 074 절, HANDOFF에 069 줄의 "넷"·074 줄·시험 수 417·253·다음 번호 075, STORE의 모양 목록, PROJECT_CONTEXT 상태 줄. DECISIONS 069 절의 "모양 일곱"(`:441-442`)은 이력으로 남음(069 뒤 067 절을 그대로 둔 관례와 같음).
- R8 참: `npm run check` EXIT 0.
- 기록 문서와 규칙: IMPLEMENTATION 변경 표 11개 파일이 모두 `git diff --name-status`에 있고, 기록 폴더 밖 변경 파일도 모두 표에 있음. 표의 `경로:줄`(15·27·43·52, 2264·2278·2540, 318, 102·135, 337, 59·872·911·925)이 모두 맞음. 요청에 없는 동작(지운 모양의 저장 값·백업 처리, 48cqh 규칙 삭제, 그대로 두는 것)은 모두 DESIGN의 "설계와 이유"에 있음. README·CONTRIBUTING·CHANGELOG는 없고, 변경 기록 역할인 DECISIONS·HANDOFF 관례를 지킴(HANDOFF를 병합 전에 "001~074 병합됨"으로 쓴 것은 073(14c9aa8)과 같은 관례).

### 실행한 확인

- 다시 읽기: Read 도구로 `branches/074-feature-four-folder-shapes/DESIGN.md`, `IMPLEMENTATION.md`, `.workflow/PROJECT_CONTEXT.md`. 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls -la && ls -la branches/074-feature-four-folder-shapes/ && git status --short && git log --oneline -5` → 작업 트리 깨끗, HEAD c80b77c
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls -la .workflow docs scripts tests tests/* src src/* | head -150; echo ---; git ls-files | grep -iE 'readme|contributing|changelog|convention|style|rules|guide'` → README-workflow.md, design/*/README.md, docs/PUBLISH_GUIDE.md만
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git grep -n -iE "film|clipboard|drawer|필름|클립보드|서랍" c80b77c -- src tests scripts | grep -v "^c80b77c:src/gallery/gallery.css:.*navigator.clipboard" | head -80` → src는 backup.ts:315, folder-shape.ts:23-27뿐
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat -n src/gallery/folder-shape.ts && echo ---- && grep -n -iE "shape|isFolderShape|FolderValueStore|parseFolderValues" src/storage/folder-color-store.ts | head -60`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,140p src/gallery/backup.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 140,470p src/gallery/backup.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 470,620p src/gallery/backup.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 40,260p src/storage/folder-color-store.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn -E "FOLDER_SHAPES|shapeSlots|isFolderShape|DEFAULT_FOLDER_SHAPE|folderShapeIcon|RETIRED|FolderShape\b" src --include=*.ts | grep -v "^src/gallery/folder-shape.ts"`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1380,1520p src/gallery/gallery.css`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 2200,2300p src/gallery/gallery.css && echo ------- && sed -n 2470,2560p src/gallery/gallery.css`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n -E "^\.folder-thumb|^\.card-thumb \{|^\.card-thumb,|^\.card-thumb\b|dock-picture|dock-preview" src/gallery/gallery.css | head -60`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 2030,2200p src/gallery/gallery.css && echo ------ && sed -n 2855,2900p src/gallery/gallery.css`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 2300,2470p src/gallery/gallery.css`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git grep -n -E "필름|클립보드|서랍|Film|Clipboard|Drawer|일곱|7가지|모양 일곱" c80b77c -- docs .workflow README-workflow.md design/*.md 2>/dev/null | cut -c1-400` → zsh "no matches found: design/*.md"로 실행되지 않아 다음 명령으로 다시 함
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git grep -n -E "필름|클립보드|서랍|Film|Clipboard|Drawer|일곱" c80b77c -- docs .workflow README-workflow.md | cut -c1-600` → DECISIONS:441-442(069 이력), :475-478(074 절), HANDOFF:16뿐
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n -E "상자|바인더" docs/DECISIONS.md | cut -c1-300; echo ----; sed -n 425,450p docs/DECISIONS.md | cut -c1-500` → 이력은 고치지 않는 관례
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,120p tests/e2e/folder-looks.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 740,945p tests/e2e/folder-looks.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "function parseFolder" src/gallery/backup.ts; sed -n '102p;135p' tests/unit/folder-colors.test.ts; sed -n '337p' tests/unit/backup.test.ts; sed -n '59p;872p;911p;925p' tests/e2e/folder-looks.spec.ts; sed -n '15p;27p;43p;52p' src/gallery/folder-shape.ts; sed -n '2264p;2278p;2540p' src/gallery/gallery.css` → 줄 번호 모두 맞음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git show 14c9aa8:docs/HANDOFF.md | sed -n 1,3p | cut -c1-120; git log --oneline -12 --format='%h %s' main | head -12`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 290,330p src/gallery/thumbnail-editor.ts && sed -n 536,575p src/gallery/thumbnail-editor.ts && sed -n 565,585p src/gallery/gallery.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 440,520p src/gallery/render.ts && grep -n "style\.\(width\|height\|margin\)\|setProperty('--" src/gallery/render.ts src/gallery/dock.ts src/gallery/thumbnail-editor.ts | head -20` → 그림에 인라인 크기·여백 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n -i "capsule\|classic\|cards\b\|folder shape" docs/*.md | cut -c1-200 | head; grep -n "영어\|English" docs/STORE.md | head -5` → 문서에 영어 모양 목록 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && git rev-parse --abbrev-ref HEAD && git rev-parse --short HEAD && ls /private/tmp/claude-501/s/782379623709/scratchpad` → 저장소 변경 없음, c80b77c 그대로
  - 확인하지 않은 것(서브 에이전트): 기본 브랜치를 실행해야만 알 수 있는 이전 상태 수치(DECISIONS·DESIGN의 "일곱 모양일 때 1440×900에서 302×91" 등). 어느 R의 판정에도 쓰이지 않음.
- diff:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --name-status main...c80b77c && echo --- && git diff --stat main...c80b77c && echo --- && git log --oneline main..c80b77c && git rev-parse main HEAD c80b77c && git merge-base main c80b77c` → 14파일(M 11, A 3은 기록 폴더), 커밋 1개, merge-base d1f32d4(=main)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...c80b77c` → 1120줄, 도구가 파일로 저장해 아래 명령들로 모두 읽음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...c80b77c -- docs src/gallery/backup.ts src/gallery/folder-shape.ts src/gallery/messages.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...c80b77c -- src/gallery/gallery.css | head -400`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...c80b77c -- src/gallery/gallery.css | sed -n '400,800p'`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...c80b77c -- tests/unit`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...c80b77c -- tests/e2e`
  - `F=/Users/hyunseop/.claude/projects/-Users-hyunseop-Developer-Projects-chrome-bookmarker/ef50bc91-c4d6-4a3d-81d3-8e91cb1dd314/tool-results/bdjzrmjcu.txt; wc -l "$F"; grep -n '^diff --git' "$F"; sed -n 1,12p "$F" | cut -c1-160` → 전체 diff 14파일을 모두 읽었음
- 빌드·시험:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && git rev-parse --abbrev-ref HEAD && git rev-parse HEAD && node --version && npx playwright --version` → 깨끗, node v26.15.0, Playwright 1.64.1
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad && (time npm run check) > /private/tmp/claude-501/s/782379623709/scratchpad/check.log 2>&1; echo "EXIT: $?" >> /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → EXIT 0. tsc 통과, vitest "Test Files 33 passed / Tests 417 passed", "built dist/", Playwright "253 passed (8.7m)", 모두 8분 49초
  - `sleep 1; grep -c "✓\|✘" /private/tmp/claude-501/s/782379623709/scratchpad/check.log; grep -n "✘\|failed\|Error" /private/tmp/claude-501/s/782379623709/scratchpad/check.log | head -20` → 중간 121개, 실패 없음
  - Monitor: `LOG=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; until grep -q "^EXIT:" "$LOG"; do sleep 5; done; grep -E "EXIT:|passed|failed|flaky|skipped|Test Files|Tests  |✘|real" "$LOG" | tail -15` → 417 passed, 253 passed, EXIT 0
  - `LOG=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; head -30 "$LOG"; echo ....; grep -nE "Test Files|Tests |passed|failed|flaky|skipped|✘|EXIT:|^real|^user|^sys|built dist" "$LOG" | tail -20`
  - `LOG=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; sed -n 55,72p "$LOG"; tail -8 "$LOG"; grep -n "folder-looks" "$LOG" | cut -c1-200` → folder-looks 11개(74~84) 통과
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -c -E "data-shape='(film|clipboard|drawer)'" dist/gallery/gallery.css; grep -o -E "shape\.(film|clipboard|drawer)|\"(film|clipboard|drawer)\"" dist/gallery/gallery.js | sort | uniq -c; git status --short` → CSS 0, JS 각 1, 깨끗
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n -E "\"(film|clipboard|drawer)\"" dist/gallery/gallery.js | cut -c1-200` → 1356줄 `RETIRED_FOLDER_SHAPES`뿐
- 경계 값:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,60p src/gallery/i18n.ts && grep -n "chrome\.\|localStorage\|document\.\|window\." src/gallery/backdrop.ts src/gallery/theme.ts src/gallery/view.ts src/gallery/sort.ts src/gallery/shortcuts.ts src/storage/thumbnail-store.ts src/storage/folder-look-store.ts src/storage/codec.ts src/storage/metadata-store.ts | head -30`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && SP=/private/tmp/claude-501/s/782379623709/scratchpad && ./node_modules/.bin/esbuild "$SP/probe-unit.ts" --bundle --platform=node --format=esm --outfile="$SP/probe-unit.mjs" --log-level=warning && node "$SP/probe-unit.mjs"` → 결과:
    - `isRetiredFolderShape`·`isFolderShape`에 'Film', 'FILM', ' film', 'film ', 'film\n', 'films', '필름', '__proto__', 'constructor', 'toString', 'hasOwnProperty', new String('film'), toString이 'film'인 객체, ['film'], 0, NaN, Symbol → false(목록의 정확한 문자열만) → 모두 false
    - `shapeSlots('film')`(강제) → 기본 {3, false} → 같음
    - 백업 폴더 항목 {shape:'film'} → {}, 건너뜀 0 → 같음
    - {shape:'clipboard', color:'red', text:'X', url:https} → {color, url}(주소 우선) → 같음
    - {shape:'drawer', color:'nope'} → 건너뜀 1 → 같음
    - {shape:'film'}에 text:5, url:'javascript:…', url:7, color:null 중 하나 → 건너뜀 → 같음
    - {shape:'box'} → {} → 같음; {shape:'binder', color:'blue'} → {color:'blue'} → 같음
    - shape 'Film'·'star'·null·''·['film']·3 → 건너뜀(모르는 모양) → 같음
    - {shape:'film'}에 text:'   ' 또는 '' → {}(건너뛰지 않음) → 같음; {shape:'film', extra:1} → {} → 같음; {} → 건너뜀 → 같음
    - 항목 자체가 배열·문자열·null → 건너뜀 → 같음; 잘못된 키 XYZ12345·AAAAAAAA에 지운 모양 → 건너뜀 2 → 같음
    - 14자 글자 + film → 요청·설계가 정하지 않음 → 12자로 잘림(073의 기존 정규화, 074가 바꾼 동작 아님)
    - 가져오기 계획: 파일 {F: film}, 지금 fs {F: grid, G: film, H: stack}, fc {F, G}, fl.F, fl.G → fs {H: stack}, fc {G}, fl.F 지움, fl.G 그대로 → 같음
    - 폴더 묶음을 고르지 않음 → 쓰는 것 없음 → 같음; 지금 fs가 지운 모양뿐 → fs 항목을 지움 → 같음
    - 내보내기 왕복: fs {F: film, G: grid, H: clipboard} → F 빠짐, G {shape: grid}, H {color} → 내용 같음(탐침 출력의 "2 FAIL"은 탐침이 Map 키 순서까지 비교해서 난 것)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat tests/e2e/fixtures.ts | head -150`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat scripts/build.mjs && cat tests/e2e/png.ts | head -40`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "stylesheet\|<script" src/gallery/index.html | head; grep -n "card-thumb-shape-option\|card-thumb-shapes\|shape-preview" src/gallery/gallery.css | head -20`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 2925,2990p src/gallery/gallery.css && sed -n 480,560p src/gallery/gallery.css`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "dock-preview\|dock-picture" src --include=*.ts --include=*.html | head -30`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 120,240p src/gallery/dock.ts && sed -n 120,145p src/gallery/index.html`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "folder-glyph\|folder-cover\|box-sizing" src/gallery/gallery.css | head -40`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 90,100p src/gallery/gallery.css && git show main:src/gallery/gallery.css | grep -n "folder-glyph\|folder-cover" | head -40`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && SP=/private/tmp/claude-501/s/782379623709/scratchpad && ./node_modules/.bin/esbuild "$SP/probe-browser.ts" --bundle --platform=node --format=cjs --external:@playwright/test --external:esbuild --outfile="$SP/probe-browser.cjs" --log-level=warning && echo bundled && tail -5 "$SP/check.log"`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && SP=/private/tmp/claude-501/s/782379623709/scratchpad && NODE_PATH=/Users/hyunseop/Developer/Projects/chrome-bookmarker/node_modules timeout 900 node "$SP/probe-browser.cjs" > "$SP/probe-browser.log" 2>&1; echo "exit $?"; grep -c "" "$SP/probe-browser.log"; grep -E "FAIL|DIFF|PROBE|Error|error" "$SP/probe-browser.log" | head -40` → exit 0, "PROBE: ALL OK"(dist를 확장으로 올리고 main의 CSS를 `git show main:src/gallery/gallery.css`로 읽어 같은 페이지의 `<style>`로 바꿔 넣어 비교, checkout·사본 없음)
  - `SP=/private/tmp/claude-501/s/782379623709/scratchpad; sed -n 1,140p "$SP/probe-browser.log"`, `SP=/private/tmp/claude-501/s/782379623709/scratchpad; sed -n 140,240p "$SP/probe-browser.log"`, `SP=/private/tmp/claude-501/s/782379623709/scratchpad; sed -n 240,330p "$SP/probe-browser.log"` → 결과:
    - 낮지 않음(1440×1000, 1920×1080) → 이전과 같음 → main CSS와 32/32 같음. 기본 글자 302×158(탭 11.9), 카드 302×156.3(탭 13.6), 나머지 302×169.9
    - 편집기 없는 낮은 독: 1440×800은 낮지 않음(302×169.9). 1440×700은 미리보기 302×73.4 → 그림 130.4×73.4. 1440×560·1366×500·1280×420·1001×380·2560×640은 미리보기 302×24 → 그림 42.7×24, 12자 글자 3.24px, "🎵 Music" 6.67px → DESIGN의 "납작해지지 않고 작아짐"과 같음
    - 폴더 설정을 연 채: 1440×900·860·850은 302×169.9, 1366×800 그림 249.9×140.6, 1366×768 193×108.6, 1280×740 143.3×80.6, 1280×721 109.5×61.6, 1280×720·600 42.7×24(720 이하는 편집기 안 미리보기, 기존 동작) → 모두 상자 규칙대로, IMPLEMENTATION·DECISIONS의 수치와 맞음
- 실행·검증 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat package.json && echo --- && cat .gitignore && echo --- && cat vitest.config.ts playwright.config.ts tsconfig.json && echo --- && cat README-workflow.md | head -80` → 스크립트 8개
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "zip\|release\|screenshot-\|1280\|800" scripts/package.mjs scripts/screenshots.mjs | head -20; grep -n "icon-\|48\|128\|icon-small" scripts/icons.mjs | head -10; grep -n -i "shape\|모양" docs/STORE.md | cut -c1-200` → §17이 `package.json` 스크립트 8개, `scripts/*.mjs`의 출력 이름과 모두 맞음, "미정"·"없음"인 명령 없음
- A 확인: `git diff --name-only c80b77c HEAD -- . ':!branches/'` → 출력 없음(비어 있음)

### 발행한 ISSUE·찾은 문제

없음. (서브 에이전트 참고, 문제 아님: 미리보기가 최소 높이 24px가 되는 창(편집기 없이 높이 약 560px 이하, 폴더 설정을 열면 720px 이하)에서는 폴더 그림이 42.7×24, 12자 글자가 3.24px까지 작아짐. DESIGN의 "낮은 독에서는 납작해지지 않고 작아지고"와 48cqh 삭제에 따른 의도한 동작.)

## 최종 확인

대상 커밋: c80b77c

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
