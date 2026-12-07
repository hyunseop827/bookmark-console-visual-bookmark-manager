# 055 시계와 독 안의 키 안내
상태: 병합 가능

## 서브 에이전트 1차

대상 커밋: b09ade8 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 1001px 이상에서 키 안내가 `#dock #dock-keys`, 항목 전과 같음, 단축키를 지우면 7개(home.spec 통과). 긴 단축키는 이름이 잘림(ISSUE-002).
- R2 참: 고른 것 없음·북마크·폴더 모두 키 안내 아래 독 패딩·테두리 19px만(ko·en, 높이 300~1200), 칸 2개.
- R3 참: `#key-legend` display 1001px none, 1000·900·721px flex, 720·400px none.
- R4 참: 독 높이가 식과 모든 측정에서 같음. 1280×720(ko·en) 마지막 단추 아래 556 ≤ 키 안내 위 572, 키 안내 아래 677 ≤ 독 아래 696 ≤ 720, 스크롤 0.
- R5 참: `크게` 높이 1440·1001px 768, 1000·900·721px 720, 720px 768. 창 크기 바꿈도 따라감.
- R6 거짓(720px 이하): 721px 이상은 맞음(34px·굵기 200, 오전·오후 13px, 날짜 아래 줄, 같은 색, 세로 줄). 720px 이하에서 26px(ISSUE-001).
- R7 참: ko·en 00:05, 09:05, 12:00, 19:18, 23:59 순서 맞음.
- R8 참: `npm run build`, `npm run check` 통과.

실행한 확인:
- 다시 읽기: DESIGN·IMPLEMENTATION, package.json, PROJECT_CONTEXT §17, fixtures, i18n, folder-window, shortcuts → 읽음
- diff: `git diff --name-status main...b09ade8`, `git diff --stat main...b09ade8` → 15개 파일, 변경 표 파일 모두 있음. `git diff main...b09ade8`(길어 `-- src/ docs/`, `-- tests/`로 나눠 읽음), `git show b09ade8:src/gallery/gallery.css`, `git show main:src/gallery/gallery.css | grep ...` → 읽음
- 빌드·시험: `npm run build` → exit 0. `npm run check` → exit 0(타입 통과, 단위 29파일 328개, e2e 177개 4.9분)
- 경계 값: `npx playwright test --config <스크래치>/rv055/pw.config.mjs` → 첫 실행 `SyntaxError: Cannot use 'import.meta' outside a module`, `{"type":"module"}`을 넣고 56개 통과. `npx playwright test --config <스크래치>/rv055/p2/pw.config.mjs` → 4개 통과. 폭별 안내(1001/1000/721/720) 기대대로, 시계 글자 1440~721px 34 / 720·400px 26(ISSUE-001), 가로 스크롤 없음, 독 높이 1280×300 240·1920×1200 740·1280×560 436·1001×820 696·1001×821 697, 낮은 화면 독 내용 스크롤 138/298/334px·키 안내 맨 아래·독 스크롤 0, 시계 ko·en 5개 시각 순서 맞음·숫자 끝 공백 없음, 키 안내 누르기 선택 유지, 긴 단축키 잘림(ISSUE-002), 알림이 1001×800에서 독 왼쪽 아래 16px 덮음(main도 같음)
- 실행·검증 명령: §17과 package.json 스크립트·package-lock.json 대조 → 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단), ISSUE-004(권고)

## 서브 에이전트 2차

대상 커밋: 47aee05 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 독 안 항목 8개 전과 같음, 단축키를 바꾸면 독 안·맨 아래 모두 따라 바뀜(경계 값 b·d·e, home.spec 통과).
- R2 거짓: 처음 열 때·넓은 창에서 키를 바꿀 때는 긴 항목이 줄 전체, 잘림 없음. 넓은 창을 좁혔다가(독 숨김) 단축키를 바꾸고 다시 넓히면 긴 항목이 한 칸에 남고 이름이 잘림(ISSUE-005).
- R3 참: `#key-legend` 720 none, 721·1000 flex, 1001·1440 none, 항목 8개 같음.
- R6 거짓(720px 이하의 위치 문장만): 크기·가는 글꼴·오전오후·날짜 줄·같은 색·세로 줄은 모든 폭에서 참. 720px 이하에서는 검색 칸이 시계 아래 줄로 내려가 "시계 묶음은 검색 칸 오른쪽"이 맞지 않음(ISSUE-006).
- R8(볼 것 밖) 참: `npm run build`, `npm run check` 통과.

볼 것의 ISSUE:
- ISSUE-001 고쳐짐(예): 26px 규칙 지워짐, 320~1440px 9개 폭 한·영 모두 34px, e2e 600px 확인 통과.
- ISSUE-002 고쳐짐(예, ISSUE의 입력 기준): ScrollLock·F11·Shift+Insert 한·영 넘침·잘림 0, 줄 전체, title 전체. 고친 `fitDockKeys`에 새 문제(ISSUE-005).
- ISSUE-003 고쳐짐(예): DESIGN 문장이 CSS와 맞고 실측(6경우 차이 0px, 간격 16px)도 같음.
- ISSUE-004 고쳐짐(예): HANDOFF:8, gallery.css 세 주석 고쳐짐, gallery.ts·folder-window.ts 주석도 맞음.

실행한 확인:
- 다시 읽기: `ls branches/055-feature-clock-and-dock-keys/ && git status --short && git log --oneline -5` → 문서 5개, 깨끗함, HEAD f224004. `cat DESIGN.md`·`IMPLEMENTATION.md`·`ISSUES.md`·`FIXES.md`, `grep -n "실행·검증 명령" -A 25 .workflow/PROJECT_CONTEXT.md | head -50; cat package.json` → 읽음. 코드 읽기(gallery.css·shortcuts-window.ts·shortcuts.ts·index.html·gallery.ts·시험 파일) → 읽음
- diff: `git diff b09ade8...47aee05 --stat && git diff b09ade8...47aee05` → 6개 파일 +76 −19. `git diff 47aee05 HEAD --stat` → 기록 문서 3개뿐. `git diff --name-status main...47aee05` → 변경 표와 맞음
- 빌드·시험: `npm run build 2>&1 | tail -15` → `built dist/`. `npm run check > …/check055r2.log 2>&1; echo "exit=$?"` → exit=0(tsc 통과, Vitest 29 files·328 tests, Playwright 177 passed (5.2m))
- 경계 값: `node $S/check.mjs $S`, `node $S/place.mjs`, `node $S/wide.mjs`, `node $S/r3.mjs`(스크래치 rv055r2) — R6 크기 9개 폭 한·영 34px·weight 200·오전오후 13px(ko 앞·en 뒤)·날짜 아래·같은 색·세로 줄·가로 스크롤 없음; R6 위치 320·600·720px은 검색 칸이 아래 줄(ISSUE-006), 721px 이상은 오른쪽; R2 기본 키 한 칸, 긴 키 3종·더 긴 키 2종 줄 전체·잘림 0, a) 900에서 연 뒤 넓힘 줄 전체, b) 1440 → 900 좁힘 → 새 폴더를 `Ctrl+Alt+Shift+F11`로 → 1440 넓힘 → 한 칸·"새.."로 잘림(ISSUE-005), c) 다른 탭 저장으로 같은 경로 → 잘림, d·e·f 기대대로; R2 맨 아래·16px 6경우 차이 0; R3 경계 맞음. `git show main:src/gallery/gallery.css | grep -n "max-width: 720px" -A 45 | …` → 720px 이하 검색 칸 배치는 main부터 있음
- 실행·검증 명령: 볼 것에 없어 하지 않음

발행한 ISSUE: ISSUE-005(차단), ISSUE-006(차단)

## 서브 에이전트 3차

대상 커밋: 3180b72 (리뷰: 서브 에이전트)

R별 판정:
- R2 참: 전체 시험 통과(home.spec:365 포함), 독이 숨은 경로 경계 값 13개 모두 맞음, 키 안내는 독 맨 아래·두 칸, 긴 항목 줄 전체·잘림 없음.
- R6 거짓: 모든 폭(1440~320)·한영에서 시간 34px·굵기 200, 오전오후 13px, 날짜 아래, 같은 색, 세로 줄 1px, 가로 스크롤 없음. 한국어는 자리 문장도 모든 폭에서 맞음. 영어 긴 날짜(`Wednesday, September 30`)에서 721·740px은 시계 묶음과 `설정`이 검색 칸 아래 줄로 내려가고, 320px은 `설정`이 시계 아래 줄로 내려감(ISSUE-007).
- R8 참: `npm run build`, `npm run check` 통과.
- R1·R3·R4·R5·R7: 이번 diff가 건드리지 않음, 전체 시험 통과만 확인.

볼 것의 ISSUE:
- ISSUE-005 고쳐짐(예): shortcuts-window.ts:87-93에서 폭 0이면 `fittedWidth = -1`. 보고 경로 e2e 통과, 다른 탭 저장·되돌리기·지우기·1000/1001 경계·창 연 채로 넓히기 모두 맞음.
- ISSUE-006 고쳐짐(예, 보고된 경우에 한해): R6 문장이 한국어 720~320px, 영어 `Monday, December 7` 720~320px에서 실제와 맞음. 영어 긴 날짜는 새 문제(ISSUE-007).

실행한 확인:
- 다시 읽기: `ls branches/055-feature-clock-and-dock-keys/ && git log --oneline -6 && git status --short` → 문서 5개, HEAD 97d7970, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES, §17·package.json, 시험·CSS·index.html·gallery.ts 읽음
- diff: `git diff 47aee05...3180b72 --stat && git diff 47aee05...3180b72` → 7개 파일, 소스는 shortcuts-window.ts(+7/−1)·home.spec.ts(+21). `git diff 97d7970 3180b72 --stat` → 기록 문서 3개뿐. `git diff main...3180b72 -- src/gallery/gallery.css` → 머리글 배치 규칙은 안 바뀜. `git show main:src/gallery/gallery.css | grep …` → 720px 이하 배치 규칙 같음. `git diff --name-status main...3180b72` → 17개, 변경 표와 맞음
- 빌드·시험: `npm run build > …/build.log 2>&1` → build exit 0. `npm run check > …/check.log 2>&1` → exit 0(tsc 통과, Vitest 29·328, Playwright 177 passed (5.3m))
- 경계 값: `node <스크래치>/rv055r3/keys.mjs` → bad=0(ISSUE-005 경로 13개). `node <스크래치>/rv055r3/clock.mjs` → bad=3(영어 `12:59 PM`/`Wednesday, September 30`의 740·721·320px). `node <스크래치>/rv055r3/scan.mjs` → 2026년 365일 영어 날짜: 721px 97일·740px 17일·750px 6일·760px 0일이 검색 칸 오른쪽 아님, 320px 57일·340px 8일·360px 0일 `설정`이 옆에 안 옴
- 실행·검증 명령: 볼 것에 없어 하지 않음(§17 읽기만)

발행한 ISSUE: ISSUE-007(차단)

## 서브 에이전트 4차

대상 커밋: 6015411 (리뷰: 서브 에이전트)

R별 판정:
- R6 거짓: 자리(721px 이상 검색 칸 오른쪽 한 줄, 720px 이하 검색 칸 아래 줄·`설정`은 시계 옆, 한영·2026년 365일), 머리글로 인한 가로 스크롤 없음, 720px 이하 날짜 말줄임 범위(349px까지 다 보임, 340px부터 줄어듦), 시간 크기·글꼴·오전오후·날짜 줄·색·세로 줄은 참. 그러나 721~756px 영어 긴 날짜에서 검색 칸이 300px 넘게 남았는데 날짜가 먼저 말줄임됨(ISSUE-008), 동기화 경고 줄이 보이면 시간이 그 줄과 겹치고 날짜가 크게 줄어듦(ISSUE-009).
- R8(볼 것 밖) 참: `npm run build`, `npm run check` 통과.

볼 것의 ISSUE:
- ISSUE-007 고쳐짐(예): 721·730·740·750·757·760px 영어 365일 모두 검색 칸 오른쪽, 720·360·349·340·320px 365일 모두 `설정`이 시계 옆·검색 칸 아래 줄, 가로 스크롤 0. DESIGN·IMPLEMENTATION이 CSS와 맞음. 고친 방식에서 새 문제(ISSUE-008·009).

실행한 확인:
- 다시 읽기: `ls branches/055-feature-clock-and-dock-keys/ && git log --oneline -8 && git status --short` → 문서 5개, HEAD 445f9ac, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음. 코드 읽기(gallery.css 머리글 규칙, index.html, gallery.ts 동기화 줄, main의 같은 규칙, 시험 파일, DECISIONS) → 읽음. main은 `.gallery-bar`·`.gallery-tools`·`.home-status`가 모두 wrap
- diff: `git diff 3180b72...6015411 --stat && git diff 3180b72...6015411` → 7개 파일 +127 −9(소스는 gallery.css +31 −1, language.spec.ts +38). `git diff 6015411 HEAD --stat && git diff --name-status main...6015411` → 기록 문서 3개만 다름, 변경 표와 맞음
- 빌드·시험: `npm run build 2>&1 | tail -5 && npm run check > …/rv055r4/check.log 2>&1; echo "exit=$?"` → `built dist/`, exit=0(tsc 통과, Vitest 29·328, Playwright 178 passed (5.1m), language.spec.ts:94 통과)
- 경계 값: `node place.mjs widths`, `node over.mjs`, `node place.mjs sync`, `node place.mjs scan`, `node cause.mjs`(스크래치 rv055r4) — 영어 `Wednesday, September 30` 1440~757px 맞음, 750·740·730·725·721px 검색 칸 317~302px인데 날짜 178~164/181px 말줄임(ISSUE-008), 720~349px 맞음, 340~300px 말줄임(R6대로), 280px 머리글은 화면 안(가로 스크롤 11px은 레일, 작업 밖 원인). 영어 `Monday, December 7`·한국어 두 날짜 모든 폭 맞음. 365일 훑기: 자리 문제 0일, 721px 90일·730px 46일·740px 16일·750px 4일 날짜 잘림. 동기화 경고 줄 보임: 영어 800px부터 날짜 잘림, 721px 시간이 빨간 점과 3px 겹침, 360·320px 겹침, 한국어 721px 8px 겹침·320px 겹침(ISSUE-009). `.gallery-tools { flex-shrink: 0 }`을 임시로 넣으면 721px 검색 칸 285px·날짜 전체
- 실행·검증 명령: 볼 것에 없어 하지 않음

발행한 ISSUE: ISSUE-008(차단), ISSUE-009(차단), ISSUE-010(권고)
작업 밖 원인: 영어 290px 이하 가로 스크롤(290px 1px, 280px 11px, 260px 31px)은 `.rail-categories`에서 생김(이 작업의 diff 밖, main에서 같은지는 확인하지 않음). 문제로 쓰지 않음.

## 서브 에이전트 5차

대상 커밋: 6bd80ff (리뷰: 서브 에이전트)

R별 판정:
- R6 참: 한·영 1440·721·720·360·320px에서 시간 34px·굵기 200·오전오후 13px·날짜 아래 줄·같은 색·투명 배경·세로 줄. 2026년 365일 × 오전오후 × 경고 줄 있음·없음 × 한영으로 721~760px 7개 폭과 720~320px 8개 폭에서 어긋난 판정 0(721px 이상 검색 칸 오른쪽·검색 칸 160px 이상·날짜 잘림 없음, 720px 이하 검색 칸 아래 줄·`설정`은 시계 옆, 가로 스크롤 없음, 시간 잘림 없음). 날짜 말줄임은 영어에서만, 349px까지 다 보이고 340px 12건·320px 104건(R6 "약 350px 미만"과 맞음).
- R8 참: `npm run build` exit 0, `npm run check` exit 0(tsc, Vitest 29·328, Playwright 178 passed (5.2m)).
- R1~R5·R7: 이번 diff가 건드리지 않음, 전체 시험 통과(R7 순서도 스타일 확인에서 맞음).

볼 것의 ISSUE:
- ISSUE-008 고쳐짐(예): `gallery.css:583-586` 721px 이상 `.gallery-tools { flex-shrink: 0 }`. 721px 검색 칸 284.6px·날짜 181.3px 다 보임. 7개 폭 365일 × AM/PM 날짜 잘림 0.
- ISSUE-009 고쳐짐(예): `.home-status`의 `nowrap` 지워짐. 경고 줄을 보이게 하고 1440~320px 31개 폭 한·영에서 시간·날짜와 겹치지 않고 잘리지 않고 가로 스크롤 없음. 자리가 없으면 시계 아래 줄(영어 360px sync y=75, 날짜 아래 71).
- ISSUE-010 고쳐짐(예): `docs/DECISIONS.md:300`에 머리글 배치 결정, 실측과 맞음.

실행한 확인:
- 다시 읽기: `ls branches/055-feature-clock-and-dock-keys/ && git log --oneline -12 && git status --short` → 문서 5개, HEAD 01c166a, 깨끗함. DESIGN·IMPLEMENTATION·ISSUES·FIXES, index.html·gallery.css 머리글 규칙·gallery.ts 시계·경고 줄·language.spec·fixtures·§17·package.json·DECISIONS 읽음
- diff: `git diff 6015411...6bd80ff --stat && git diff 6015411...6bd80ff` → 8개 파일(gallery.css +5/−1, language.spec.ts +23, DECISIONS.md +1, 기록 문서). `git diff --stat 6bd80ff 01c166a && git diff --name-status main...6bd80ff` → 기록 문서 3개만 다름, main...6bd80ff 17개에 변경 표 12개 파일 모두 있음. `git show main:src/gallery/gallery.css | …` → main의 `.home-status`는 wrap
- 빌드·시험: `npm run build > …/rv055r5/build.log 2>&1` → build exit 0. `npm run check > …/rv055r5/check.log 2>&1` → check exit 0(실패 0, language.spec:44·:94 통과)
- 경계 값: `node $S/header.mjs $S/shots`(스크래치 rv055r5) → exit 0, 고정 날짜 124건 모두 ok, 날짜 스캔 60조합 × 730건 어긋난 판정 0. 경고 줄 31개 폭 한영 겹침·잘림·스크롤 없음
- 실행·검증 명령: 볼 것에 없어 하지 않음

발행한 ISSUE: 없음
A 확인: `git diff --name-only 6bd80ff HEAD -- . ':!branches/'` → 출력 없음(대상 커밋 뒤 기록 폴더 밖 변경 없음)

## 최종 확인

대상 커밋: 6bd80ff

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
