# 075 이름을 Bookmark Console로 바꾸고 스토어 등록 자료 준비
상태: A 작업

## A 1차

대상 커밋: d3b27f4 (리뷰: 서브 에이전트)

### R별 판정

- R1 참: en `appName` `Bookmark Console – Visual Bookmark Manager`(42자, U+2013), ko `북마크 콘솔 – 비주얼 북마크 매니저`(20자), 둘 다 75자 이하. `actionTitle`은 `Open Bookmark Console`·`북마크 콘솔 열기`. `npm run build` 뒤 `dist/_locales/*`가 src와 바이트까지 같음(cmp). 다만 캡처 뒤에 툴바 툴팁이 옛 이름으로 돌아감(ISSUE-002).
- R2 참: 환영 제목 `북마크 콘솔에 오신 것을 환영합니다`(e2e 통과), 영어 `Welcome to Bookmark Console`(messages.ts:158). 단축키 2단계 한국어는 `‘북마크 콘솔’(영어 화면은 Bookmark Console) 아래`, 영어는 `Under “Bookmark Console”,`로 시작하고, index.html:300의 처음 글이 messages.ts의 ko 값과 완전히 같음. 설정 이름 칸은 한국어 크롬에서 `북마크 콘솔`이고 영어 갤러리에서도 같음(top-bar e2e 통과, 직접 실행해도 같음). en으로 떨어지는 경우는 ko 로캘을 지운 dist 사본으로 실행해 `Bookmark Console`. src·tests·scripts에 `Bookmark Tile Gallery` 없음(grep 결과 없음).
- R3 참: `release/promo-small.png` 440×280, 8비트, 색 형식 2. 그림을 열어 보니 아이콘·`Bookmark`·`Console`·`Visual Bookmark Manager`가 다 보임. 같은 페이지를 그려 측정해도 모든 요소가 440×280 안이고 스크롤이 생기지 않음.
- R4 참: `npm run screenshots`가 screenshot-1(다크)·screenshot-2(라이트)를 1280×800으로 새로 만듦(mtime이 실행 시각). 열어 보니 지금 화면(폴더 모양, 독 등).
- R5 참: 새 이름, 한국어 상세 설명(모양 넷 074·백업 073·한국어와 영어 053), 영어 짧은·상세 설명이 있음. 짧은 설명은 `appDescription`과 문자열까지 같고 en 129자, ko 75자. 단일 목적·권한별 사유·원격 코드에 영어 답이 있음. 데이터 사용은 항목 이름만 영어(ISSUE-006).
- R6 참: 두 언어 모두 `Bookmark Console`, `gustjq2580@gmail.com`, 2026-12-13이 들어 있고 자리표시가 없음.
- R7 참: `release/bookmark-console-0.1.0.zip`에 19개 파일, `.map` 0개. zip 안 manifest의 `name`은 `__MSG_appName__`, `_locales` en·ko의 이름은 R1과 같음. `unzip -tq` 오류 없음.
- R8 참: PUBLISH_GUIDE에 이름 [x]·zip 이름·홍보 타일·연락처, PROJECT_CONTEXT에 제목·상태 줄 075·미정 사항 [x]·§17의 zip 이름과 홍보 타일, DECISIONS에 075 절, HANDOFF에 075와 076. 다만 HANDOFF 머리 문장이 맞지 않음(ISSUE-004).
- R9 거짓: `npm run check`에서 타입 검사 통과, 단위 418개 통과, 빌드 성공, 브라우저 252개 통과·1개 실패로 EXIT=1(ISSUE-001).
- 기록 문서와 규칙: IMPLEMENTATION 변경 표의 17개 파일이 모두 `git diff --name-status`에 있음. 이번 변경이 만든, 쓰는 쪽에 보이는 동작(이름, 툴바 글, 요약, 환영, 2단계, ` – ` 자르기와 ` – `가 없을 때, 홍보 타일과 아이콘을 못 읽을 때, zip 이름)은 모두 설계와 이유에 있음. README·CONTRIBUTING·CHANGELOG는 없음(README-workflow.md는 실행기 안내). HANDOFF의 "사전에 ko·en을 함께" 규칙을 지킴. 브랜치, 커밋 메시지, 기록 폴더 형식은 AGENTS.md대로.

### 실행한 확인

- 다시 읽기: Read 도구로 `branches/075-feature-bookmark-console/DESIGN.md`, `IMPLEMENTATION.md`, `.workflow/PROJECT_CONTEXT.md`, `scripts/screenshots.mjs`. 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && git log --oneline -5 && ls branches/075-feature-bookmark-console/ && ls` → 작업 트리 깨끗, HEAD d3b27f4, 기록 폴더에 DESIGN·IMPLEMENTATION·REVIEW
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git ls-files | grep -iv '^branches/' | grep -iE 'readme|contributing|changelog|style|convention|rules|\.md$' ; echo "--- docs ---"; ls docs; echo "--- package.json ---"; cat package.json`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && head -60 README-workflow.md; echo; echo "--- HANDOFF 알아 둘 점 ---"; sed -n '/## 알아 둘 점/,$p' docs/HANDOFF.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat .gitignore; echo "--- release ---"; ls -la release/ dist/ 2>&1 | head -40; echo "--- node/npm ---"; node --version; npm --version; npx playwright --version` → 규칙 문서 없음, node v26.15.0, npm 11.21.3, Playwright 1.64.1
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "Bookmark Tile Gallery\|Tile Gallery\|bookmark-tile-gallery" src tests scripts; echo "exit=$?"; echo "--- Bookmark Gallery / 북마크 갤러리 / 타일 갤러리 ---"; grep -rn "Bookmark Gallery\|북마크 갤러리\|타일 갤러리\|Bookmark Console\|북마크 콘솔" src tests scripts | cut -c1-260` → 옛 이름 없음(exit=1). `app.title`·`action.title`이 옛 글 그대로임을 찾음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "action.title\|actionTitle\|setTitle\|app.title" src | cut -c1-240`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,30p src/background/capture.ts; echo ...; sed -n 80,110p src/background/capture.ts; echo "--- messages.ts 395-412 ---"; sed -n 395,412p src/gallery/messages.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "badge\|getTitle\|북마크 갤러리\|test(" tests/e2e/capture.spec.ts | head -40; echo ...; sed -n 100,145p tests/e2e/capture.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat playwright.config.ts; echo "--- fixtures head ---"; sed -n 1,80p tests/e2e/fixtures.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls scripts; echo "--- build.mjs ---"; cat scripts/build.mjs | head -80`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "welcome-title\|welcome.title" src/gallery/*.html src/gallery/*.ts | cut -c1-220`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 44,70p docs/STORE.md; echo "--- PRIVACY grep ---"; grep -n "Bookmark\|북마크 콘솔\|시행일\|Effective\|gustjq\|<연락처\|<contact\|이메일\|email" docs/PRIVACY.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 5,35p docs/PRIVACY.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "<연락처 이메일>\|<contact email>\|Bookmark Tile Gallery" docs/*.md; echo "exit=$?"; echo "--- bookmark-tile-gallery in tracked non-branch files ---"; git grep -n "bookmark-tile-gallery\|Bookmark Tile Gallery" -- . ':!branches' | cut -c1-200` → 문서의 옛 이름은 DECISIONS:15(과거 기록이라 예외)와 package.json·lock의 `name`(설계상 그대로 둠)뿐
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 140,165p tests/e2e/shortcuts.spec.ts; echo "--- top-bar palette open helper ---"; sed -n 240,262p tests/e2e/top-bar.spec.ts; grep -n "^async function\|^function\|^const .*= async\|openPalette\|palette-button\|#palette" tests/e2e/top-bar.spec.ts | head -30`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,30p tests/e2e/top-bar.spec.ts; echo ...; sed -n 270,335p tests/e2e/top-bar.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,50p tests/e2e/capture.spec.ts; echo "--- manifest ---"; cat src/manifest.json`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,60p src/gallery/i18n.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "action.title\|actionTitle\|app.title" tests | cut -c1-220; echo; git log --oneline -S"'action.title'" -- src/gallery/messages.ts | head -5` → `action.title`은 053(1f03b21)에서 들어옴
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "툴바\|action.title\|default_title\|actionTitle" docs/DECISIONS.md | cut -c1-260`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git show c80b77c -- docs/HANDOFF.md | grep -n "^[-+]" | cut -c1-120 | head -20`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "shape\." src/gallery/messages.ts | cut -c1-160 | head -20; grep -n "'view.small'\|'view.medium'\|'view.large'\|size.small\|size.medium\|size.large\|'view\.\(list\|grid\)'" src/gallery/messages.ts | cut -c1-160 | head`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "탭 제목\|app.title\|북마크 갤러리\|Bookmark Gallery\|document.title" branches/075-feature-bookmark-console/DESIGN.md branches/075-feature-bookmark-console/IMPLEMENTATION.md docs/DECISIONS.md | cut -c1-200; echo "exit=$?"`
  - ``cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "split(' – ')" src/gallery/palette.ts; grep -n "'action.title'\|'app.title'" src/gallery/messages.ts; grep -n "<title>\|data-i18n=\"app.title\"" src/gallery/index.html; grep -n "기준. 작업\|npm run check\`(타입" docs/HANDOFF.md | cut -c1-80; grep -n "move between your computers\|크롬 동기화로만\|제3자에게 판매하지 않음\|신용도 판단\|단일 목적과 무관한\|Web history\|Website content" docs/STORE.md | cut -c1-120``
  - `defaults read -g AppleLanguages 2>/dev/null | tr -d '\n '; echo; defaults read -g AppleLocale 2>/dev/null` → 이 Mac의 언어는 ("ko-KR","en-GB")
  - `node -p "require('os').tmpdir()"; echo "TMPDIR=$TMPDIR"`
- diff:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --name-status main...d3b27f4 && echo "---stat---" && git diff --stat main...d3b27f4 && echo "--- merge-base ---" && git merge-base main d3b27f4 && git rev-parse main` → 20개 파일(기록 문서 3개 + 17개), merge-base와 main이 같음(6c87c05)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...d3b27f4` → 77.1KB라 파일로 저장됨, 아래 명령들로 나눠서 전부 읽음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...d3b27f4 -- src scripts tests`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...d3b27f4 -- docs/PRIVACY.md docs/PUBLISH_GUIDE.md docs/HANDOFF.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...d3b27f4 -- docs/STORE.md docs/DECISIONS.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --word-diff=plain main...d3b27f4 -- .workflow/PROJECT_CONTEXT.md | grep -n '\[-\|{+' | cut -c1-600`
- 빌드·시험:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad && (time npm run check) > /private/tmp/claude-501/s/782379623709/scratchpad/check.log 2>&1; echo "EXIT=$?" >> /private/tmp/claude-501/s/782379623709/scratchpad/check.log`(백그라운드 실행, Monitor `until grep -q '^EXIT=' /private/tmp/claude-501/s/782379623709/scratchpad/check.log 2>/dev/null; do sleep 2; done; grep -E '^EXIT=|passed|failed|flaky|Tests +[0-9]|Test Files|error TS' /private/tmp/claude-501/s/782379623709/scratchpad/check.log | tail -12`로 기다림) → tsc 통과, `Test Files 33 passed`, `Tests 418 passed`, `built dist/`, e2e `1 failed`·`252 passed (7.0m)`, `EXIT=1`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && LOG=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; head -20 $LOG; echo "......"; grep -nE "Test Files|Tests +[0-9]|built dist|passed|failed|flaky|skipped|did not run|EXIT=|^real|error" $LOG | tail -20; echo "--- count of ✓/✘ lines ---"; grep -cE "^\s+✓" $LOG; grep -cE "^\s+✘" $LOG`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && LOG=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; grep -nE "✘" $LOG; sed -n '/^  1) /,/^  1 failed/p' $LOG | head -80`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,100p tests/e2e/language.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && npx playwright test tests/e2e/language.spec.ts:44 2>&1 | grep -vE "^\s*$" | head -30`
  - `LOG=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; for f in welcome top-bar shortcuts capture language; do printf "%s: pass=%s fail=%s\n" $f "$(grep -cE "✓ .*tests/e2e/$f\.spec\.ts" $LOG)" "$(grep -cE "✘ .*tests/e2e/$f\.spec\.ts" $LOG)"; done; grep -E "manifest.test" $LOG | head -3; grep -E "^real|^user|^sys" $LOG` → ✓ 252줄, ✘ 1줄: `language.spec.ts:44`, 받은 값에 `"북마크 콘솔"`이 더 있음. 이 시험만 다시 돌려도 같은 이유로 실패. 시험 파일별(통과/실패) welcome 3/0, top-bar 4/0, shortcuts 7/0, capture 4/0, language 1/1
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npm run build 2>&1 | tail -1 && cmp src/_locales/en/messages.json dist/_locales/en/messages.json && cmp src/_locales/ko/messages.json dist/_locales/ko/messages.json && echo "dist/_locales identical to src/_locales" && node -e 'for (const l of ["en","ko"]) { const m = require("/Users/hyunseop/Developer/Projects/chrome-bookmarker/dist/_locales/"+l+"/messages.json"); console.log(l, m.appName.message, "|", m.actionTitle.message); }'` → src와 같음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npm run package 2>&1 | tail -5; echo "exit=${PIPESTATUS[0]}"; ls -la release/; Z=release/bookmark-console-0.1.0.zip; echo "--- unzip -l ---"; unzip -l $Z; echo "--- .map entries ---"; unzip -l $Z | grep -c '\.map$'; echo "--- manifest name ---"; unzip -p $Z manifest.json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const m=JSON.parse(s);console.log(m.name, m.description, m.action.default_title, m.version)})'; echo "--- locales ---"; unzip -p $Z _locales/en/messages.json; unzip -p $Z _locales/ko/messages.json; echo "--- integrity ---"; unzip -tq $Z` → `packed 19 files`, `.map` 0개, `__MSG_appName__ __MSG_appDescription__ __MSG_actionTitle__ 0.1.0`, en·ko 이름이 R1과 같음, 오류 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npm run screenshots 2>&1 | tail -6; echo "--- headers ---"; node /private/tmp/claude-501/s/782379623709/scratchpad/e2e/png-header.mjs release/screenshot-1.png release/screenshot-2.png release/promo-small.png; date -u +%Y-%m-%dT%H:%M:%SZ` → 세 장 저장, 1280×800 두 장과 440×280 한 장 모두 8비트·색 형식 2. Read로 세 PNG를 열어 이상 없음
- 경계 값: 임시 스크립트 4개를 heredoc으로 만듦(원문 생략): `/private/tmp/claude-501/s/782379623709/scratchpad/static/check.mjs`(이름·길이·코드포인트, STORE 짧은 설명과 appDescription 비교, 2단계·환영 글 비교), `.../scratchpad/e2e/review.mjs`(tooltip 모드: dist를 올린 Chromium(--lang=ko)에서 capture.ts를 묶어 넣고 캡처 전후 툴팁을 읽음. names 모드: dist 사본의 로캘을 바꿔 올리고 설정 이름 칸을 읽음), `.../scratchpad/e2e/promo-measure.mjs`(screenshots.mjs의 PROMO 틀을 그대로 그려 위치를 측정), `.../scratchpad/e2e/png-header.mjs`(PNG의 IHDR을 읽음). 명령:
  - `node /private/tmp/claude-501/s/782379623709/scratchpad/static/check.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/e2e/review.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker /private/tmp/claude-501/s/782379623709/scratchpad tooltip 2>&1 | tail -20`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/e2e/review.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker /private/tmp/claude-501/s/782379623709/scratchpad names '<as built>' '<en as built>' 'Bookmark Console' 2>&1 | tail -10; ls /private/tmp/claude-501/s/782379623709/scratchpad`
  - 자르는 식만 node로 실행:

    ```
    node -e '
    const show = (name) => name.split(" – ")[0];
    for (const name of ["Bookmark Console - Visual Bookmark Manager", "Bookmark Console–Visual Bookmark Manager", "A – B – C", " – X", ""]) console.log(JSON.stringify(name), "->", JSON.stringify(show(name)));
    '
    ```
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/e2e/promo-measure.mjs /Users/hyunseop/Developer/Projects/chrome-bookmarker 2>&1 | tr -d '\n' | sed 's/  */ /g'; echo`
  - `P=/private/tmp/claude-501/s/782379623709/scratchpad/e2e/noicon-proj; rm -rf "$P"; mkdir -p "$P/scripts" "$P/src/icons" && cp /Users/hyunseop/Developer/Projects/chrome-bookmarker/scripts/screenshots.mjs "$P/scripts/" && cp -R /Users/hyunseop/Developer/Projects/chrome-bookmarker/dist "$P/dist" && ln -s /Users/hyunseop/Developer/Projects/chrome-bookmarker/node_modules "$P/node_modules" && cd "$P" && node scripts/screenshots.mjs > run.log 2>&1; echo "exit=$?"; grep -vE "^\s+at " run.log | head -8; echo "--- release in temp copy ---"; ls -la "$P/release"`
  - `rm -rf /private/tmp/claude-501/s/782379623709/scratchpad/e2e/noicon-proj; cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short; echo "status-exit=$?"; git rev-parse --short HEAD` → 작업 트리 깨끗, HEAD d3b27f4(바뀐 것은 무시 대상인 dist·release·test-results뿐)
  - 결과(입력 → 기대 → 결과)
    - 툴바 툴팁, 캡처 전 → `북마크 콘솔 열기`(R1) → `북마크 콘솔 열기` (맞음)
    - 툴바 툴팁, 캡처 4.6초 뒤 → `북마크 콘솔 열기`(기존 동작: default_title로 되돌림) → `북마크 갤러리 열기` (틀림, ISSUE-002)
    - 설정 이름 칸, 빌드 그대로의 한국어 크롬 → `북마크 콘솔`(R2) → `북마크 콘솔` (맞음)
    - 설정 이름 칸, ko 로캘을 지운 사본(en으로 떨어짐) → `Bookmark Console`(R2) → `Bookmark Console` (맞음)
    - en appName을 `Bookmark Console`로 바꾼 사본(` – ` 없음) → 전체(설계) → `Bookmark Console` (맞음)
    - 자르는 식: `Bookmark Console - Visual Bookmark Manager`(하이픈) → 전체 → 전체, `Bookmark Console–Visual Bookmark Manager`(빈칸 없는 엔 대시) → 전체 → 전체, ` – X` → `""`(설계: ` – ` 앞) → `""`, `""` → `""` → `""` (모두 맞음). `A – B – C` → 요청과 설계가 정하지 않음 → `A`(배포 이름 두 개 모두 ` – `가 하나라 쓰는 쪽에는 보이지 않음). 위 이름들은 패키지에 고정된 이름으로는 생기지 않음
    - 홍보 타일, `src/icons/icon.svg`가 없는 임시 사본 → 오류로 끝나고 타일을 쓰지 않으며 스크린샷은 저장됨(설계) → exit 1, `could not read src/icons/icon.svg for the promo tile: ENOENT…`, release/에는 screenshot-1·2만 (맞음)
    - 홍보 타일 배치(R3) → 440×280 안에서 잘리지 않음 → 맞음(아이콘 36–152 × 54–170, `Bookmark` 176–356 × 55–100, `Console` 176–321 × 94–139, `Visual Bookmark Manager` 176–378 × 147–165, 타일 줄 36–404 × 220–250, 문서 스크롤 440×280)
    - 길이(R1·R5): 이름 42·20자(≤75), 요약 129·75자(≤132) (맞음)
- 실행·검증 명령: "실행·검증 명령" 절(§17)을 package.json의 scripts, build.mjs, package.mjs, screenshots.mjs, .gitignore와 맞춰 봄(위 `cat package.json`, `cat .gitignore`, `ls scripts; … cat scripts/build.mjs | head -80` 명령) → 모두 맞고 빠지거나 틀린 명령 없음. `npm ci`(의존성을 다시 설치하는 명령이라 금지), `npm run icons`(커밋된 `src/icons/*.png`를 다시 써서, 이번 변경과도 상관없음)는 실행하지 않음. 크롬에 수동으로 올려 보기는 Playwright Chromium에 dist를 올린 실행으로 대신함
  - 작업 밖 원인 등으로 하지 않은 확인(서브 에이전트): 진짜 영어 UI 크롬(이 Mac은 OS 언어가 한국어이고 macOS의 Chromium은 UI 언어를 OS에서 가져와 띄우지 못함, ko 로캘을 지운 dist 사본으로 대신), main에서 language.spec 실행(checkout·사본 금지, 원인은 diff로 정해짐: main의 ko 이름에는 한글이 없음), Windows 글꼴에서 본 홍보 타일과 대시보드에서만 확인할 수 있는 안내(요약 자동 입력, 연락처 메일 변경 등, 도구와 계정이 없음)

### 발행한 ISSUE·찾은 문제

- ISSUE-001 (차단) 이번 변경으로 브라우저 시험이 실패
- ISSUE-002 (차단) 캡처하고 4초 뒤 툴바 툴팁이 옛 이름으로 돌아감
- ISSUE-003 (권고) 갤러리 탭 제목과 h1이 북마크 갤러리/Bookmark Gallery 그대로
- ISSUE-004 (권고) HANDOFF 머리 문장이 맞지 않음
- ISSUE-005 (권고) 스토어 개인정보 문장이 실제보다 넓게 말함
- ISSUE-006 (권고) 데이터 사용의 세 확인 항목이 한국어로만 있음

## A 2차

대상 커밋: ffaf9f3 (리뷰: 서브 에이전트)

### R별 판정

- R1 참: en `appName` `Bookmark Console – Visual Bookmark Manager`(42자, U+2013), ko `북마크 콘솔 – 비주얼 북마크 매니저`(20자). `actionTitle`은 `Open Bookmark Console`·`북마크 콘솔 열기`. `messages.ts`의 `action.title`이 두 언어 모두 `actionTitle`과 같음(새 단위 시험 통과). `npm run build` 뒤 `dist/_locales`가 src와 바이트까지 같음(cmp). 실제 크롬 언어 ko·en·ja에서 캡처 뒤 되돌린 툴팁이 manifest `default_title`과 같음.
- R2 참: welcome·shortcuts·smoke·entry·language·top-bar 브라우저 시험 모두 통과. 탭 제목·h1·설정 이름 칸은 갤러리 언어를 따름(한국어 `북마크 콘솔`, 영어 `Bookmark Console`). 영어 갤러리의 한글은 `언어`·`한국어`뿐이고, 한국어·영어·일본어 크롬에서 직접 실행해도 같음. src·tests·scripts에 옛 이름 세 가지가 없음(대소문자를 무시해도 없음).
- R3·R4 참(이번 차수에 다시 실행하지 않음): `scripts/screenshots.mjs`는 d3b27f4 이후 바뀌지 않음. 이 스크립트는 설정 패널을 열지 않고(`scripts/screenshots.mjs:62-80`) h1은 화면에 보이지 않아, 이번에 바꾼 글은 그림에 나오지 않음.
- R5 참: 새 이름(`STORE.md:5`), 한국어 상세 설명(백업 :57, 모양 넷 :54, 두 언어 :58), 영어 짧은·상세 설명(:24, :29-44). 짧은 설명은 `appDescription`과 글자까지 같음(en 129자, ko 75자). 개인정보 탭의 영어 답(:69, :74-81, :96, :101-108), 세 확인 항목에도 영어 문장이 있음. 개인정보 문장에 권고 하나가 남음(ISSUE-005 다시 열림).
- R6 참: `PRIVACY.md`는 d3b27f4 이후 바뀌지 않음. 새 이름 4곳, 연락처 :33·:69, 시행일 :3·:39가 2026-12-13이고 자리표시가 없음.
- R7 참: `npm run package`로 다시 확인. zip에 19개 파일, `.map` 0개, manifest는 `__MSG_appName__`·`__MSG_actionTitle__`, en·ko 이름이 R1과 같음, `unzip -tq` 오류 없음. zip 안의 index.html·gallery.js·background.js에 이번 수정이 들어 있고 옛 이름이 없음.
- R8 참: PUBLISH_GUIDE(:7 이름 [x], :31 zip 이름, :34 홍보 타일, :10·:19 연락처), PROJECT_CONTEXT(:5 제목, :8 상태 075, :213 [x], :258-259 명령), DECISIONS(:482부터 075 절, 이번 수정(갤러리 언어, ISSUE-001·002) 반영), HANDOFF(:3 2026-12-13·001~075, :48 419·253으로 실제 결과와 같음, :53 076).
- R9 참: `npm run check` EXIT=0. 타입 검사 통과, 단위 33개 파일 419개 통과, 빌드, 브라우저 253개 통과(7.0m), 실패·flaky 없음.
- 기록 문서와 규칙: IMPLEMENTATION 변경 표의 21개 파일이 모두 `git diff --name-status main...ffaf9f3`에 있고, 거꾸로 diff의 기록 폴더 밖 21개 파일도 모두 표에 있음. 이번 차수가 바꾼, 쓰는 쪽에 보이는 동작(이름 칸·탭 제목·h1이 갤러리 언어를 따름, 캡처 뒤 툴팁)은 DESIGN의 설계와 이유에 있음. 커밋은 `[feature] …` 형식이고 서명이나 Co-Authored-By가 없음.
- 볼 것의 ISSUE
  - ISSUE-001 예: `palette.ts`에서 이름을 넣던 줄이 지워지고 `index.html:69`에 `data-i18n="app.title"`, `applyI18n`(`i18n.ts:107-119`)이 갤러리 언어로 채움. `language.spec.ts:81`은 그대로이고 통과(language 2/2). 실제 en·ja 크롬과 "ko 크롬 + English 갤러리"에서도 한글은 `언어`·`한국어`뿐.
  - ISSUE-002 예: `messages.ts:406`이 `북마크 콘솔 열기`·`Open Bookmark Console`. 같은지 보는 단위 시험이 더해짐(manifest.test). `capture.spec.ts:138`이 새 값을 기대하고 통과(capture 4/4). 실제 ko·en·ja 크롬에서 4.6초 뒤 툴팁이 `default_title`과 같음. `shortcuts.spec.ts:153`도 고쳐짐.
  - ISSUE-003 예: `messages.ts:9`, `index.html:7`·`:16`과 시험 기대값이 바뀌고, 이유는 DESIGN "탭 제목과 설정 패널 이름 칸"에 있음. 사용자에게 보이는 옛 이름이 하나 더 남아 있음(ISSUE-008).
  - ISSUE-004 예: `HANDOFF.md:3`이 `2026-12-13 기준. 작업 001~075는…`. :48의 419·253은 실제 실행 결과와 같음.
  - ISSUE-005 아니오(일부만 고쳐짐): 사진·캡처 부분은 맞게 고쳐짐(`capture.ts:3-5`, `backup.ts:1-12`). 근거의 둘째 점, 곧 태그·주소나 글자로 정한 썸네일·폴더 꾸미기가 "크롬 동기화로만(only through) 옮겨진다"는 말이 같은 설명의 백업 항목(:40, :57)과 여전히 어긋남.
  - ISSUE-006 예: `STORE.md:106-108`에 세 확인 항목의 영어 문장이 들어감. 대시보드 글과 글자까지 같은지는 확인하지 못함(작업 밖 원인).

### 실행한 확인

- 다시 읽기: Read 도구로 `branches/075-feature-bookmark-console/DESIGN.md`, `IMPLEMENTATION.md`, `ISSUES.md`, `FIXES.md`, `.workflow/PROJECT_CONTEXT.md`와 diff 저장 파일을 전부 읽음(REVIEW.md 부분은 판단 근거로 쓰지 않음). 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls -la && ls -la branches/075-feature-bookmark-console/ && git log --oneline -8 && git status --short` → 기록 문서 5개, HEAD 9f5a3ad, 작업 트리 깨끗
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls .workflow .workflow/* docs scripts tests tests/* src && find . -maxdepth 2 -iname 'README*' -o -maxdepth 2 -iname 'CONTRIBUTING*' -o -maxdepth 2 -iname 'CHANGELOG*' | grep -v node_modules` → 규칙 문서는 README-workflow.md(실행기 안내)뿐
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat package.json && cat playwright.config.ts && cat vitest.config.ts && cat .gitignore && head -60 README-workflow.md`
  - `ls -la /private/tmp/claude-501/s/782379623709/scratchpad 2>&1; ls -la /private/tmp/claude-501/s/782379623709/scratchpad/* 2>&1 | head -40`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && git rev-parse --short HEAD && git diff --name-status ffaf9f3 HEAD && echo "--- merge-base ---" && git merge-base main ffaf9f3 && git rev-parse main && git rev-parse --short d3b27f4^` → 깨끗, HEAD 9f5a3ad는 ffaf9f3과 FIXES.md·ISSUES.md만 다름, merge-base = main = 6c87c05
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "Bookmark Tile Gallery\|북마크 갤러리\|Bookmark Gallery" src tests scripts; echo "exit=$?"; echo "--- docs & context ---"; grep -rn "Bookmark Tile Gallery\|북마크 갤러리\|Bookmark Gallery" docs .workflow/PROJECT_CONTEXT.md | cut -c1-220; echo "exit=$?"` → src·tests·scripts에 없음(exit=1), docs에는 DECISIONS:15·491·499(과거 기록)뿐
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,80p src/gallery/i18n.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 80,200p src/gallery/i18n.ts; echo "--- document.title / app.title usage ---"; grep -rn "document.title\|'app.title'\|app\.title" src | cut -c1-200`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,20p src/background/capture.ts; echo ...; grep -n "action.title\|setTitle\|setBadge\|t(" src/background/capture.ts | cut -c1-200; echo "--- palette.ts 200-225 ---"; sed -n 200,225p src/gallery/palette.ts; echo "--- html pages ---"; ls src/gallery/*.html; grep -rn "applyI18n(" src | cut -c1-160`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat -n docs/STORE.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls src/gallery src/storage | head -80; sed -n 1,40p src/gallery/backup.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn -i "bookmark-gallery\|bookmark_gallery\|bookmarkgallery\|tile-gallery\|gallery-backup\|\.json'" src | grep -v "^src/_locales" | cut -c1-220` → photo-store.ts:2·15, backup.ts:7·52·228
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 45,56p src/gallery/backup.ts; echo ...; sed -n 215,230p src/gallery/backup.ts; echo "--- tests ---"; grep -rn "bookmark-gallery\|backupFileName\|fileName(" tests | cut -c1-200; echo "--- docs ---"; grep -rn "bookmark-gallery" docs .workflow/PROJECT_CONTEXT.md | cut -c1-200`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 460,470p docs/DECISIONS.md | cut -c1-600`
  - WebFetch `https://developer.chrome.com/docs/webstore/cws-dashboard-privacy` → 확인 항목은 스크린샷뿐이고 글이 없음
  - WebSearch `"I do not use or transfer user data for purposes that are unrelated to my item's single purpose" chrome web store dashboard` → 그대로 맞는 글을 찾지 못함
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rni "bookmark gallery\|북마크 갤러리\|tile gallery\|북마크갤러리" src tests scripts | cut -c1-200; echo "exit=$?"; echo "--- welcome / shortcuts step2 strings ---"; grep -n "'welcome.title'\|'shortcuts.step2'\|'settings.version'" src/gallery/messages.ts | cut -c1-260` → 출력 없음(찍힌 exit는 cut의 값)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,80p tests/e2e/fixtures.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,60p tests/e2e/capture.spec.ts; echo ...; sed -n 100,139p tests/e2e/capture.spec.ts; echo "--- capture.ts 40-120 ---"; sed -n 40,125p src/background/capture.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,45p tests/e2e/language.spec.ts; echo ...; sed -n 60,100p tests/e2e/language.spec.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "'language\.\|'settings.language" src/gallery/messages.ts | cut -c1-200; grep -n "export async function openPalette" -A 8 tests/e2e/fixtures.ts; sed -n 1,30p src/gallery/photo-store.ts | grep -n "MAX\|min\|1280\|export"`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "^## \|^### " docs/DECISIONS.md | tail -8; awk '/075/ && /^##/ {f=1} f' docs/DECISIONS.md | head -40`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "이름을 바꿀\|이름을 바꾸\|함께 바꿉" docs .workflow/PROJECT_CONTEXT.md | cut -c1-240; echo "--- STORE.md history of lines 5-8 ---"; git show main:docs/STORE.md | sed -n 1,12p`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "palette-app-name\|toHaveTitle\|level: 1" tests/e2e | cut -c1-200`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 1,4p docs/HANDOFF.md | cut -c1-140; grep -n "076\|419\|253\|075" docs/HANDOFF.md | cut -c1-200`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat src/manifest.json; echo; cat src/_locales/en/messages.json; cat src/_locales/ko/messages.json`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git log -3 --format='%h %an <%ae>%n%B---' | cat`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "title\|palette\|app-name\|h1\|waitFor\|data-ready" scripts/screenshots.mjs | cut -c1-200; git diff --stat d3b27f4 ffaf9f3 -- scripts src/_locales docs/PRIVACY.md docs/PUBLISH_GUIDE.md .workflow/PROJECT_CONTEXT.md; echo "(empty above = unchanged since d3b27f4)"` → 모두 무변경
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node -e '<이름·길이·엔 대시, STORE 짧은 설명과 appDescription 비교>'; echo "--- PRIVACY ---"; grep -c "Bookmark Console\|북마크 콘솔" docs/PRIVACY.md; grep -n "gustjq2580@gmail.com\|2026-12-13" docs/PRIVACY.md | cut -c1-120; grep -n "<연락처 이메일>\|<contact email>\|Bookmark Tile Gallery" docs/*.md | cut -c1-160; echo "--- PUBLISH_GUIDE ---"; grep -n "\[x\] 이름\|bookmark-console-\|promo-small\|gustjq2580" docs/PUBLISH_GUIDE.md | cut -c1-160; echo "--- PROJECT_CONTEXT ---"; grep -n "^# PROJECT_CONTEXT\|(075\|\[x\] 확장 이름\|bookmark-console-<버전>\|promo-small" .workflow/PROJECT_CONTEXT.md | cut -c1-120` → en 42자·ko 20자, 엔 대시 있음, 요약 129·75자, STORE 짧은 설명 == appDescription(두 언어 true), 자리표시는 DECISIONS:15(과거 기록)뿐
- diff:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --stat d3b27f4...ffaf9f3 && git diff --name-status d3b27f4...ffaf9f3` → 17개 파일
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff d3b27f4...ffaf9f3` → 66.2KB라 파일로 저장됨(`/Users/hyunseop/.claude/projects/-Users-hyunseop-Developer-Projects-chrome-bookmarker/ef50bc91-c4d6-4a3d-81d3-8e91cb1dd314/tool-results/bihr6yf7y.txt`)
  - `grep -n '^diff --git' /Users/hyunseop/.claude/projects/-Users-hyunseop-Developer-Projects-chrome-bookmarker/ef50bc91-c4d6-4a3d-81d3-8e91cb1dd314/tool-results/bihr6yf7y.txt; wc -l /Users/hyunseop/.claude/projects/-Users-hyunseop-Developer-Projects-chrome-bookmarker/ef50bc91-c4d6-4a3d-81d3-8e91cb1dd314/tool-results/bihr6yf7y.txt`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --name-status main...ffaf9f3 > /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/names.txt; cat …/names.txt; …(IMPLEMENTATION 표 경로와 서로 대조)` → 표의 경로가 diff에 모두 있고, 기록 폴더 밖 diff 경로가 표에 모두 있음
- 빌드·시험:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad/075-r2 && (time npm run check) > /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log 2>&1; echo "EXIT=$?" >> /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log`(백그라운드 실행, Monitor `until grep -q '^EXIT=' /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log 2>/dev/null; do sleep 5; done; grep -E '^EXIT=|Test Files|Tests +[0-9]|built dist|[0-9]+ (passed|failed|flaky|skipped)|error TS|^real' /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log | tail -12`로 기다림) → tsc 통과, `Test Files 33 passed`, `Tests 419 passed`, `built dist/`, `253 passed (7.0m)`, `EXIT=0`, 7:04.38
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -c "✓" /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log; grep -E "Test Files|Tests +[0-9]|built dist|error TS|✘" /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log | head` → 진행 중에 확인한 것
  - `LOG=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log; head -12 $LOG; echo "......"; grep -nE "Test Files|Tests +[0-9]|built dist|[0-9]+ (passed|failed|flaky|skipped|did not run)|error TS|EXIT=|^real|^user|^sys" $LOG | tail -12; echo "--- counts ---"; echo "e2e ✓ lines: $(grep -cE '^\s+✓ +[0-9]+ ' $LOG)"; echo "✘ lines: $(grep -cE '✘' $LOG)"; for f in language top-bar capture entry smoke shortcuts welcome; do printf "%s: pass=%s fail=%s\n" $f "$(grep -cE "✓ .*tests/e2e/$f\.spec\.ts|✓ .*$f\.spec\.ts" $LOG)" "$(grep -cE "✘ .*$f\.spec\.ts" $LOG)"; done; grep -E "manifest.test" $LOG | head -3` → ✓ 253, ✘ 0. 파일별(통과/실패) language 2/0, top-bar 4/0, capture 4/0, entry 4/0, smoke 1/0, shortcuts 7/0, welcome 3/0
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && npm run package 2>&1 | tail -3; Z=release/bookmark-console-0.1.0.zip; ls -la $Z; echo "--- .map entries ---"; unzip -l $Z | grep -c '\.map$'; echo "--- manifest ---"; unzip -p $Z manifest.json | node -e '<name·default_title·version 출력>'; echo "--- locales ---"; for l in en ko; do unzip -p $Z _locales/$l/messages.json | node -e '<appName·actionTitle 출력>'; done; echo "--- gallery in zip carries the fix ---"; unzip -p $Z gallery/index.html | grep -o '<title>[^<]*</title>\|id="palette-app-name"[^>]*>[^<]*' ; unzip -p $Z gallery/gallery.js | grep -o "Open Bookmark Console\|Open Bookmark Gallery\|Bookmark Gallery" | sort | uniq -c; unzip -tq $Z` → packed 19 files, .map 0, `__MSG_appName__ __MSG_actionTitle__ 0.1.0`, R1의 두 이름, `<title>북마크 콘솔</title>`, 이름 칸 `data-i18n="app.title"`, gallery.js에 `Open Bookmark Console` 1회, 오류 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && Z=release/bookmark-console-0.1.0.zip; for f in background.js gallery/gallery.js; do printf "%s old-name hits: %s, new toolbar text hits: %s\n" $f "$(unzip -p $Z $f | grep -c 'Bookmark Gallery\|북마크 갤러리')" "$(unzip -p $Z $f | grep -o '북마크 콘솔 열기' | wc -l | tr -d ' ')"; done; npm run build 2>&1 | tail -1; cmp src/_locales/en/messages.json dist/_locales/en/messages.json && cmp src/_locales/ko/messages.json dist/_locales/ko/messages.json && echo "dist/_locales identical to src/_locales"; git status --short; echo "status-exit=$?"` → 한글은 esbuild가 \u로 적어 grep 0(의미 없음), dist/_locales = src, 작업 트리 깨끗
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && Z=release/bookmark-console-0.1.0.zip; for f in background.js gallery/gallery.js; do unzip -p $Z $f | node -e '<\u를 풀고 옛·새 이름 세기>' $f; done` → 두 파일 모두 옛 이름 0, `북마크 콘솔 열기` 1, `Open Bookmark Console` 1
  - `ls -la /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/; cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short; git rev-parse --short HEAD; grep -E "^real|^user|^sys|real\s" /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log | tail -3; tail -4 /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/check.log` → 깨끗, HEAD 9f5a3ad, `npm run check … 7:04.38 total`, `EXIT=0`
- 경계 값: 임시 스크립트 두 개를 Write로 만듦(원문 생략): `/private/tmp/claude-501/s/782379623709/scratchpad/075-r2/edges.cjs`(Playwright로 dist를 올리고 locale을 흉내 냄), `/private/tmp/claude-501/s/782379623709/scratchpad/075-r2/edges-cdp.cjs`(Chromium을 `-AppleLanguages (<언어>)`로 직접 띄우고 connectOverCDP로 붙음). 둘 다 갤러리의 탭 제목·h1·이름 칸·한글 목록을 읽고, capture.ts를 묶어 워커에 넣어 북마크하지 않은 주소로 캡처한 뒤 툴팁을 전·직후·4.6초 뒤에 읽음. 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/edges.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker ko auto 2>&1 | tail -60` → 한국어 기준으로 정상 동작
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; for run in "ko auto" "en auto" "en ko" "ja auto"; do set -- $run; node $D/edges.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker $1 $2 > $D/edge-$1-$2.json 2> $D/edge-$1-$2.err; echo "exit($1/$2)=$?"; done; node -e '<요약>' $D` → zsh가 `$run`을 나누지 않아 인자가 틀려 4번 모두 exit 1, 결과 없음
  - `D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; ls $D; rm -f "$D/edge-ko auto-.json" "$D/edge-ko auto-.err" "$D/edge-en auto-.json" "$D/edge-en auto-.err" "$D/edge-en ko-.json" "$D/edge-en ko-.err" "$D/edge-ja auto-.json" "$D/edge-ja auto-.err"; ls $D` → 잘못 만든 임시 파일 8개를 지움
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; for pair in ko:auto en:auto en:ko ja:auto; do L=${pair%%:*}; C=${pair##*:}; node $D/edges.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker $L $C > $D/edge-$L-$C.json 2> $D/edge-$L-$C.err; echo "exit($L/$C)=$?"; done; node -e '<요약>' $D` → 4번 exit 0
  - edges.cjs에 `uiAtCapture`·`pageUi`·`defaultTitleAtCapture` 기록을 더함(Edit). 그 뒤 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; for spec in en:auto: en:auto:en ja:auto:ja en:ko:en; do IFS=: read L C A <<< "$spec"; N="$L-$C-${A:-none}"; node $D/edges.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker $L $C $A > $D/edge2-$N.json 2> $D/edge2-$N.err; echo "exit($N)=$?"; done; node -e '<요약>' $D` → `-AppleLanguages`를 넣은 3번은 Playwright가 `Arguments can not specify page to be opened`로 거부. en-auto-none은 이 Mac(한국어)에서 `--lang`·locale 흉내로 크롬 자체 언어가 바뀌지 않아 워커의 UI 언어가 처음 ko, 페이지를 연 뒤에만 en이 되어 `default_title`(한국어)과 되돌린 툴팁(영어)이 달랐음(restoredEqualsDefault false). 실제 크롬에서는 둘 다 크롬 UI 언어를 따르므로 생기지 않는 일이고 시험 도구 탓이라 판단에 쓰지 않음
  - edges-cdp.cjs를 만들고(Write) `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; node $D/edges-cdp.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker en auto $D 2>&1 | tail -20` → DevToolsActivePort가 생기지 않음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node -e '<chromium.executablePath() 출력>'; ls /private/tmp/claude-501/s/782379623709/scratchpad/075-r2/` → Google Chrome for Testing 경로
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; node -e '<-AppleLanguages (en)과 about:blank로 띄워 stderr 보기>' $D` → `Multiple targets are not supported in headless mode.`(exit 13)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; sed -i '' "/^      'about:blank',$/d" $D/edges-cdp.cjs && grep -n "AppleLanguages\|about:blank\|appleLang})" $D/edges-cdp.cjs; node $D/edges-cdp.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker en auto $D 2>&1 | tail -20` → 다른 워커를 잡아 `chrome.action`이 없음
  - 워커를 URL로 고르게 고친 뒤(Edit) 같은 명령 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; node $D/edges-cdp.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker en auto $D 2>&1 | tail -20` → 같은 오류
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; node -e '<워커마다 URL·chrome 키·UI 언어 출력>' $D` → 내장 확장에도 background.js 워커가 있음, UI 언어 en-US(`-AppleLanguages`가 듦)
  - `chrome.bookmarks`가 있는 워커를 고르게 고친 뒤(Edit) `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && D=/private/tmp/claude-501/s/782379623709/scratchpad/075-r2; for spec in en:auto en:ko ja:auto ko:auto ko:en; do L=${spec%%:*}; C=${spec##*:}; node $D/edges-cdp.cjs /Users/hyunseop/Developer/Projects/chrome-bookmarker $L $C $D > $D/cdp-$L-$C.json 2> $D/cdp-$L-$C.err; echo "exit($L/$C)=$?"; cat $D/cdp-$L-$C.json; tail -3 $D/cdp-$L-$C.err; done; ls -d $D/profile-* $D/diag-* 2>/dev/null; echo "(no leftover profiles if empty)"` → 5번 모두 exit 0, 남은 임시 프로필 없음
  - 결과(입력 → 기대 → 결과, 마지막 `edges-cdp.cjs` 실행으로 판단, 모두 맞음)
    - ISSUE-001(기대는 R2·053과 `i18n.ts`의 languageFor(ko가 아니면 en)에서 정함): 크롬 ko·갤러리 자동 → 탭 제목·h1·이름 칸 `북마크 콘솔` → `북마크 콘솔` ×3. 크롬 ko·갤러리 English → `Bookmark Console`, 한글은 언어 이름뿐 → `Bookmark Console` ×3, 한글 `["언어","한국어"]`. 크롬 en-US·갤러리 자동 → `Bookmark Console`, 한글은 언어 이름뿐 → html lang en, `Bookmark Console` ×3, `["언어","한국어"]`. 크롬 en-US·갤러리 한국어 → `북마크 콘솔` → `북마크 콘솔` ×3. 크롬 ja·갤러리 자동 → en: `Bookmark Console`, 한글은 언어 이름뿐 → `Bookmark Console` ×3, `["언어","한국어"]`
    - ISSUE-002(기대는 R1과 `capture.ts:99` 주석: 배지 시간 뒤 크롬 언어의 manifest `default_title`로 돌아감): 크롬 ko(갤러리 자동·English 둘 다) → `북마크 콘솔 열기`로 되돌림 → 전 `북마크 콘솔 열기`, 직후 `!`/`북마크한 페이지가 아닙니다. 먼저 북마크해 주세요.`, 4.6초 뒤 `''`/`북마크 콘솔 열기`(= default_title). 크롬 en-US(갤러리 자동·한국어 둘 다) → `Open Bookmark Console`로 되돌림 → 전 `Open Bookmark Console`, 직후 `This page is not bookmarked. Bookmark it first.`, 뒤 `Open Bookmark Console`(= default_title). 크롬 ja → `_locales` 기본값 en의 `Open Bookmark Console` → default_title·되돌린 값 모두 `Open Bookmark Console`
- 실행·검증 명령: 없음(볼 것에 들지 않음). 참고로 HANDOFF:48의 419·253은 이번 실행 결과와 같음
  - 작업 밖 원인으로 막힌 확인(서브 에이전트): ISSUE-006의 영어 세 문장이 대시보드 글과 글자까지 같은지(로그인한 개발자 대시보드가 필요, 공개 문서에는 스크린샷만 있고 검색으로도 원문을 찾지 못함). Playwright가 `-AppleLanguages` 인자를 거부한 것은 Chromium을 직접 띄워 CDP로 붙는 방법으로 풀어 막힌 확인이 아님

### 발행한 ISSUE·찾은 문제

- ISSUE-001·ISSUE-002·ISSUE-003·ISSUE-004·ISSUE-006 확인됨
- ISSUE-005 다시 열림(권고): 동기화 항목이 "크롬 동기화로만 옮겨진다"는 말이 백업 항목과 어긋남
- ISSUE-007 (권고) 이름을 바꿀 때 함께 바꿀 곳 목록이 이번 수정과 맞지 않음
- ISSUE-008 (권고) 백업 내보내기 파일 이름에 옛 이름이 남음

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
