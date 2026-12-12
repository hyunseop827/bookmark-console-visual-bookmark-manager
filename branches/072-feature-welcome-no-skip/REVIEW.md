# 072 환영 화면의 건너뛰기 없앰
상태: 병합 가능

## A 1차

대상 커밋: cb7e14d (리뷰: 서브 에이전트)

### R별 판정

- R1 참: 첫 단계 단추 줄은 점과 `다음`뿐이고(`src/gallery/welcome.ts:87-89`) 건너뛰기 처리도 지워짐. `이전`·`시작하기` 처리(`welcome.ts:175-177`)는 그대로. 시험 `tests/e2e/welcome.spec.ts:67-68,78,125,141` 통과. 직접 실행: 한국어 `["다음"]`, 영어 `["Next"]`, `.welcome-skip` 0개, 창 글에 `건너뛰기`·`Skip` 없음, 둘째 단계 `["이전","시작하기"]`·`["Back","Get started"]`.
- R2 참: 세 칸 격자 `1fr auto 1fr`(`src/gallery/gallery.css:4196-4217`). 1280px 한국어 1단계 점 차 -0.008px·주 단추 차 0, 2단계 0·0. 380px 영어 1단계 -0.008·0, 2단계 0·0, 두 단계 모두 창·문서 가로 스크롤 없음. 두 단계를 찍어 눈으로도 봄(점 가운데, 주 단추 오른쪽 끝).
- R3 참: 1단계 Escape → 닫힘, `gallery.shortcutHint` null, 새로 고침 뒤 안 뜸. 2단계 Escape → `shown`, 2단계 → 이전 → Escape도 `shown`, `시작하기` → `shown`, 새로 고침 뒤 안 뜸. 시험(`welcome.spec.ts:106-112,126-135`)과 직접 실행이 같음.
- R4 참: `grep -rn "welcome-skip\|welcome\.skip" src tests` 결과가 `tests/e2e/welcome.spec.ts:68` 한 줄뿐. `messages.ts`에서 `welcome.skip` 지워짐. `i18n.test.ts` 통과(단위 392개 안). 빌드 결과 `dist/`에도 `welcome-skip`·`welcome.skip`·`건너뛰기` 없음.
- R5 참: `docs/DECISIONS.md:453-457`(072 절), `docs/HANDOFF.md` 제목 `:1`·병합 목록 `:3`·환영 화면 줄 `:16`·다음 번호 073 `:51`, `.workflow/PROJECT_CONTEXT.md:8`(상태 줄 끝 072), `welcome.ts:6-7` 머리 주석이 실제 변경과 맞음.

### 실행한 확인

- 다시 읽기: Read 도구로 gallery.css 4050-4379, 메모리 `feedback-light-verification.md`, diff 저장본, 탐침 스크린샷 4장을 읽음. 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git status --short && git branch --show-current && git log --oneline -5 && ls branches/072-feature-welcome-no-skip/ && ls` → 깨끗함, `feature/072-welcome-no-skip`, HEAD cb7e14d, 기록 폴더에 DESIGN·IMPLEMENTATION·REVIEW
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat branches/072-feature-welcome-no-skip/DESIGN.md && echo "=====IMPL=====" && cat branches/072-feature-welcome-no-skip/IMPLEMENTATION.md` → 읽음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat .workflow/PROJECT_CONTEXT.md` → 읽음(§17 있음)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls -la && ls docs && ls -la .workflow .workflow/agents 2>/dev/null; find . -maxdepth 2 \( -iname 'README*' -o -iname 'CONTRIBUTING*' -o -iname 'CHANGELOG*' -o -iname 'CHANGES*' -o -iname 'HISTORY*' \) -not -path './node_modules/*'` → `./README-workflow.md`만
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && head -60 README-workflow.md && echo ... && cat package.json && cat .gitignore && cat playwright.config.ts && cat vitest.config.ts` → 읽음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat -n src/gallery/welcome.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "welcome" src/gallery/gallery.css | head -80`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && cat -n tests/e2e/welcome.spec.ts && ls tests/e2e tests/unit`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "welcome-skip\|welcome\.skip" src tests; echo "--- exit $? ---"; grep -rn "welcome-skip\|welcome\.skip\|건너뛰기\|Skip" --include='*' -I . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist --exclude-dir=release --exclude-dir=test-results 2>/dev/null | grep -v "^./branches/0[0-6]" | head -50` → src·tests는 `welcome.spec.ts:68`만. 그 밖은 DECISIONS.md:432(068 절)·옛 068 기록·072 문서
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rn "welcome" src --include=*.ts --include=*.html --include=*.mjs | grep -v "^src/gallery/welcome.ts" | head -40; echo ---; grep -rn "welcome" scripts tests/e2e/fixtures.ts | head -20` → scripts에 welcome 쓰임 없음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 385,400p src/gallery/gallery.ts; echo ...; sed -n 488,498p src/gallery/gallery.ts; echo ...; sed -n 2988,3020p src/gallery/gallery.ts; echo ...; cat -n tests/unit/i18n.test.ts | head -80`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "에서 뺌\|에서 바꿈\|에서 없앰\|부터 \|(0[0-9][0-9]에서" docs/DECISIONS.md | head -30; echo; sed -n 425,440p docs/DECISIONS.md`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "localStorage\|KEY" src/gallery/i18n.ts | head; ls node_modules/@playwright/test/ && grep -n "\"main\"\|\"module\"\|exports" node_modules/@playwright/test/package.json | head`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "^html\|^:root\|^body" src/gallery/gallery.css | head; grep -n "font-size" src/gallery/gallery.css | head -5; grep -n "box-sizing" src/gallery/gallery.css | head -5`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && sed -n 90,112p src/gallery/gallery.css`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "function offerShortcut" -A 22 src/gallery/gallery.ts`
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "072" docs/HANDOFF.md | cut -c1-80; grep -n "072" docs/DECISIONS.md | cut -c1-80; grep -n "(072)" .workflow/PROJECT_CONTEXT.md | cut -c1-40; grep -n "Dots between the buttons" src/gallery/gallery.css` → HANDOFF :1·:3·:16·:51, DECISIONS :453, PROJECT_CONTEXT :8, gallery.css :4057
- diff:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff --stat main...cb7e14d && git diff --name-status main...cb7e14d && git merge-base main cb7e14d && git rev-parse main` → 10개 파일(M 7, 기록 폴더 A 3). merge-base와 main 모두 3b4530c
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git diff main...cb7e14d` → 전부 읽음(경로 필터 없음)
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && git log --format='%h %an %s' main..cb7e14d && git show --stat --format='%H%n%an <%ae>%n%s%n%b' cb7e14d | head -20` → 커밋 하나, 메시지 형식 맞음
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -rlE "welcome-skip|welcome\.skip|건너뛰기" dist; echo "grep dist exit: $?"; grep -rn "welcome-skip\|welcome\.skip" src tests; echo "grep src tests exit: $?"; git diff --name-status main...cb7e14d -- src tests docs .workflow; git status --short; git rev-parse --short HEAD` → dist 없음(exit 1), src·tests는 `welcome.spec.ts:68` 한 줄, 트리 깨끗, HEAD cb7e14d
- 빌드·시험:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && mkdir -p /private/tmp/claude-501/s/782379623709/scratchpad && (time npm run check) > /private/tmp/claude-501/s/782379623709/scratchpad/check.log 2>&1; echo "EXIT: $?" >> /private/tmp/claude-501/s/782379623709/scratchpad/check.log` → EXIT 0, 8분 44초. typecheck 통과, Vitest Test Files 32 passed·Tests 392 passed, `built dist/`, Playwright 250 passed(8.6m), `welcome.spec.ts` 두 시험 포함
  - Monitor: `f=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; until grep -q "^EXIT:" "$f" 2>/dev/null; do sleep 5; done; grep -E "^EXIT:|passed|failed|flaky|Test Files|Tests |error TS|^real" "$f" | tail -12` → 위와 같은 요약
  - 백그라운드: `f=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; until grep -q "^EXIT:" "$f" 2>/dev/null; do sleep 5; done; tail -5 "$f"` → exit 0
  - `f=/private/tmp/claude-501/s/782379623709/scratchpad/check.log; head -30 "$f"; echo "......"; grep -nE "Test Files|Tests |passed|failed|flaky|skipped|did not run|error|EXIT|^real|built" "$f" | tail -30; echo "......"; tail -15 "$f"` → 실패·flaky 없음
- 경계 값: 탐침은 Chromium에 `dist/`를 올려 실행(스크립트 원문 뺌). 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/welcome-edges.mjs 2>&1`(두 번) → 두 번 모두 exit 1, 탐침 쪽 잘못(같은 문서 안 해시 이동이라 다시 불러오지 않음, 동작 부분의 locator가 점 span에도 맞음)
  - `cd /private/tmp/claude-501/s/782379623709/scratchpad && sed -i '' 's/#welcome \[data-step="2"\]'"'"')\.isVisible/#welcome section[data-step="2"]'"'"').isVisible/g' welcome-edges.mjs && grep -n 'isVisible' welcome-edges.mjs` → 탐침 locator 고침
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/welcome-edges.mjs > /private/tmp/claude-501/s/782379623709/scratchpad/probe.log 2>&1; echo "exit $?"; grep -n '"lang":"en"' /private/tmp/claude-501/s/782379623709/scratchpad/probe.log | head -10 | cut -c1-420; echo; sed -n '/== behavior ==/,$p' /private/tmp/claude-501/s/782379623709/scratchpad/probe.log` → exit 0, 아래 결과
  - `cat > /private/tmp/claude-501/s/782379623709/scratchpad/close-focus.mjs <<'EOF' …(스크립트 원문 뺌)… EOF` 뒤 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && node /private/tmp/claude-501/s/782379623709/scratchpad/close-focus.mjs 2>&1` → `Escape on step 1: tiles=1 open=false active after 300ms = BODY.` / `시작하기: tiles=1 open=false active after 300ms = BODY.`(닫힌 뒤 포커스가 첫 타일이 아니라 BODY. 068의 `closed` 훅 `src/gallery/gallery.ts:3004-3007`과 두 닫기 경로는 이번 diff 밖이고 R3에 어긋나지 않아 문제로 쓰지 않음)
  - 결과(점 차 = 점 가운데 − 줄 가운데, 주 단추 차 = 줄 오른쪽 끝 − 주 단추 오른쪽 끝, px):
    - 한국어 1280 1·2단계 → 1px 미만(R2) → -0.008·0, 0·0
    - 영어 380 1·2단계 → 1px 미만, 가로 스크롤 없음(R2) → -0.008·0, 0·0, 스크롤 없음
    - 한국어 380, 영어 1280, 한국어·영어 561·560·3840, 한국어 333·320 → 가운데·오른쪽 끝(DESIGN) → 모두 점 차 ≤0.008, 주 단추 차 0, 스크롤 없음
    - 영어 2단계 333·320·250·200 → 겹치지 않고 점이 조금 비켜남(DESIGN) → 겹침 없음, 점 차 -6.08·-12.58·-21.2·-21.2, 주 단추 차 0. 250·200에서 창 안 가로 스크롤(요청·DESIGN이 정하지 않음, 2단계 줄 최소 폭 약 237px은 072 전 flex 줄과 같아 이 작업이 만든 동작 아님)
    - 한국어 2단계 250·200 → DESIGN → 겹침 없음, 점 차 -12.18, 창 안 스크롤은 위와 같은 이유
    - 1단계 200(두 언어) → DESIGN → 점 가운데, 겹침 없음. 창 스크롤은 068의 공지 칸 `minmax(180px)` 때문
    - 글자 24px(root font-size) 영어 380 → DESIGN → 1단계 가운데, 2단계 점 차 -18.53·주 단추 차 0·겹침 없음(창 스크롤은 2단계 다른 내용 때문). 한국어 380·영어 1280은 두 단계 모두 가운데
    - 첫 포커스, Shift+Tab, Tab → 다음 → GitHub 링크 → 다음(DESIGN) → 같음
    - `다음`에서 Enter → 2단계, `shown` → 같음
    - Escape 곧바로 두 번 → 한 번 닫힘 → close 이벤트 1번, 힌트 null
    - `#welcome-settings`(영어)로 열기 → 2단계 `Back`·`Get started`, 이전 뒤 `["Next"]` → 같음
    - 1단계 창 바깥(backdrop) 누르기 → 요청·DESIGN이 정하지 않음 → 열린 채 남음(크롬 모달 기본, 이 작업이 바꾸지 않음)
- 실행·검증 명령:
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && ls scripts && node --version && npm --version && npx --no-install playwright --version && ls ~/Library/Caches/ms-playwright 2>/dev/null; cat tests/e2e/fixtures.ts | head -80` → node v26.15.0, npm 11.21.3, Playwright 1.64.1, chromium-1248
  - `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker && grep -n "rm\|dist" scripts/build.mjs | head -12; echo ---; grep -n "zip\|release" scripts/package.mjs | head -8; echo ---; grep -n "screenshot-\|release" scripts/screenshots.mjs | head -5` → §17의 build·typecheck·test·test:e2e·check·icons·package·screenshots가 package.json·스크립트와 맞음, "미정"·빠진 명령 없음
- A 확인: `git diff --name-only cb7e14d HEAD -- . ':!branches/'` → 빈 결과(exit 0, 대상 커밋 뒤 기록 폴더 밖 변경 없음)

### 발행한 ISSUE·찾은 문제

- ISSUE-001 (권고) 072 전 설명이 두 곳에 남아 있다 → 반박, 철회(`FIXES.md`)

## 최종 확인

대상 커밋: cb7e14d

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
