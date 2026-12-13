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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
