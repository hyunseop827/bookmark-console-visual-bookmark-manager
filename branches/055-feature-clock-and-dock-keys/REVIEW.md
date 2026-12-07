# 055 시계와 독 안의 키 안내
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
