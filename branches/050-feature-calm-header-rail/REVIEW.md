# 050 상단 정보와 레일 정리
상태: 병합 가능

## A 1차

대상 커밋: c61dfcf (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `#count` 늘 "북마크 N개", 찾은 수 `#section-count`, 알림 "북마크 N개 중 M개"(applyFilter), `.home-status` 한 판, `tabular-nums`. 경계 값에서 `#count` 그대로, 상태 줄 x·폭 같음.
- R2 참: `CATEGORIES` 네 개(`rail.ts:9-14`), 정렬 메뉴 '최근 추가' 남음(`sort.ts:8`), `newestFirst`·`RECENT_COUNT`·`'recent'` 카테고리 참조 없음, 카테고리 저장 코드 없음.
- R3 거짓: 칩 폭 1440·1001·721·720px 112px, 400·300px 56px, title `#이름 (개수)`, 화살표 x 그대로. 이모지 태그가 드나들 때 화살표 y 108↔113(ISSUE-001).
- R4 거짓(문서와 다름): 타일 아래 빈 곳·구역 제목·시계 누르면 풀림, 폴더 창 목록 빈 곳 풀림·창 열린 채, 독·정렬 메뉴·레일 빈 곳·폴더 창 제목 줄은 그대로. 키 안내를 눌러도 풀림(ISSUE-002).
- R5 참: 숫자는 `.home-status` 안, 독에 `.dock-stats` 없음, 새 폴더 4→5·새 태그 0→1 바로 바뀜(`showStats`가 `renderTagBar` 안, `render`·`refreshTags`에서 불림).
- R6 참: `--panel-bg` 라이트 0.96·다크 0.95(`gallery.css:18`, `:66`), `.dock`(`:983`)·`#folder-window`(`:1895`)·`.home-status`에 쓰이고 `backdrop-filter` 지움, 새 시험 통과.
- R7 참: `npm run check` 종료 코드 0(단위 28파일 324개, 브라우저 172개).

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN·IMPLEMENTATION, §17과 package.json(일치), README-workflow.md(작업 방식 문서), CHANGELOG 없음
- diff: `git diff --name-status main...c61dfcf` → 16개 파일, 변경 표 모두 포함. `git diff main...c61dfcf -- src tests`, `git diff main...c61dfcf -- docs .workflow`, `git diff main...c61dfcf | wc -l` → 920줄 16 files +372/-147(나머지는 branches/ 기록, 작업 트리와 같음). grep으로 남은 참조(정렬의 'recent'뿐), `.key-legend` `pointer-events: none`(`gallery.css:1204`) 확인
- 빌드·시험: `git rev-parse HEAD` → c61dfcf, 깨끗함. `npm run check > …/check.log` → exit 0, Vitest 28 passed 324, Playwright 172 passed(4.6m)
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs` → 6 passed(이전 세션 wrap.spec.ts 함께, 무관), `… edge2` → 3 passed 1 failed(시험 쪽 문제, 키 안내 locator 누르기 시간 초과), 고쳐 다시 → 2 passed. R1: 빈 라이브러리 'a' → "북마크 0개"·폭 그대로·알림 "북마크 0개 중 0개". 공백 → 그대로·알림 없음·section-count 4. 'zzzz-nothing'·'#없는태그' → 그대로·section-count 0·결과 없음 알림. 'B' → 그대로·3·"북마크 4개 중 3개". 1200개에서 'n1'·'n11'·'n1199'·'zz' → "북마크 1,200개" 그대로·311·111·1·0. R4: 레일 빈 곳 → 그대로. 키 안내 → 기대 그대로 → 풀림(ISSUE-002). 오른쪽·가운데 버튼·Ctrl → 정하지 않음, 그대로. 시계 → 풀림. 구역 제목 → 풀림. 폴더 창 제목 줄 → 그대로. 폴더 창 목록 빈 곳 → 풀림·창 열린 채. 폴더 창 모서리 → 풀림. R3: 한글·영문 태그 6번 넘김 → x·y 그대로·112px. 이모지 태그 섞어 6번 → x 그대로·y 113↔108·레일 높이 61↔56·구역 제목 y 171↔166(ISSUE-001). 36자 영문 태그는 칩으로 안 나옴(기존 길이 제한). 1440·1001·721·720px → 112px, 400px → 56px·넘침 없음, 300·340px → 56px·scrollWidth 342(ISSUE-003). R5: 새 폴더 4→5, 새 태그 0→1·저장 0%, 독 숫자 없음
- 실행·검증 명령: §17 명령 모두 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고). 작업 밖 원인 없음(main 비교는 checkout 금지로 안 함, 실제 크롬 대신 Playwright Chromium).

## A 2차

대상 커밋: 03e500d (리뷰: 서브 에이전트)

R별 판정:
- R3 참: 휠 칩은 모든 폭에서 한 폭·높이 38px(1440·721·720px 112x38, 500px 78x38, 340·320·300px 40x38). 앞 10번·뒤 3번 넘기는 동안 화살표 x·y, 레일 높이, 구역 제목 y가 같음(이모지·국기·가족 ZWJ·티베트어·데바나가리·아랍어·태국어 결합·Zalgo·긴 한글). 300px 이상 scrollWidth가 창 폭과 같음(300px 휠 오른쪽 278). title은 전체 이름과 개수(`#🎵 (1)`). 근거 `gallery.css:745-752`, `:771-773`, `home.spec` 통과.
- R4 참: 키 안내는 배경으로 정의, 키 안내 자리 누르면 `elementFromPoint` `MAIN#cards`, 고른 것 1→0, `#dock-library` 보임, 폴더도 같음(`dock.ts:217-229`에서 `.key-legend` 빠짐, `home.spec` 통과).
- ISSUE-001 고쳐짐: 이모지가 있어도 화살표 y(108)·레일 높이(56) 그대로, 글자 y113-131이 칩(106-144) 안, 시험이 x·y·레일 높이 비교.
- ISSUE-002 고쳐짐: 문서를 바꿔 해결, 쓰이지 않던 선택자 지움, 동작과 문서가 맞음.
- ISSUE-003 고쳐짐: 300·320·340px scrollWidth 300·320·340, 시험에 300px 더함.

실행한 확인:
- 다시 읽기: `ls branches/050-feature-calm-header-rail/ && git log --oneline -5 && git status --short` → 문서 5개, HEAD 5351a2c, 깨끗함. `cat DESIGN.md IMPLEMENTATION.md ISSUES.md FIXES.md` → 읽음
- diff: `git diff c61dfcf...03e500d --stat && git diff c61dfcf...03e500d` → 5개 파일 +23 −14. `git diff c61dfcf..03e500d --name-status; git diff main...03e500d --name-status` → 변경 표 파일 모두 있음. `grep … docs/DECISIONS.md` → 050 절에 낡은 값 없음
- 빌드·시험: `npm run build 2>&1 | tail -5 && npm run check 2>&1 | tail -30` → built dist/, check exit 0, 브라우저 172 passed(4.4m). `npm run typecheck` → exit 0. `npm test` → 28 files, 324 tests
- 경계 값: `…/node_modules/.bin/playwright test -c edge.config.mjs`(scratchpad/edge) → 10 passed. 1440px 섞인 문자 10개 태그 앞 10·뒤 3 → 112x38, 화살표 (293,108)/(853,108), 레일 56, 구역 제목 166 늘 같음. 721px → 112x38·레일 98. 720px → 112x38·scroll 720. 500px → 78x38·scroll 500. 340·320·300px → 40x38·scroll 창 폭·휠 오른쪽 278. 태그 1·3개 → 정하지 않음, 112x38·화살표 안 보임·레일 56(이 작업이 바꾼 동작 아님). 이모지 title → `#🎵 (1)`. 스택 글자 → 칩 안. 키 안내 마지막 항목 → 풀림·라이브러리. 폴더도 풀림
- 실행·검증 명령: `grep -n -A15 "실행·검증 명령" .workflow/PROJECT_CONTEXT.md | head -40; grep -n '"scripts"' -A20 package.json` → 맞음

발행한 ISSUE: ISSUE-004(권고). ISSUE-001~003 확인됨. 작업 밖 원인 없음.

## A 3차

대상 커밋: d5702dd (리뷰: 서브 에이전트)

R별 판정:
- R3 참: 휠 칩 1440·720px 112px, 400px 53px, 340·300px 40px로 각각 한 폭·높이 38px. 긴 이름은 말줄임(`.tag-chip-name` scrollWidth > clientWidth), 이름·개수가 칩 오른쪽을 넘지 않음(countRight ≤ 0). 이모지 태그로 6번 돌려도 ‹ › (x 292.8/852.8, y 108), 레일 56, 구역 제목 y 166 그대로. 300·340·360px scrollWidth가 창 폭과 같음. title `#이름 (개수)`(`gallery.css:745-776`). 다른 R은 볼 것이 아니고 전체 시험 통과.
- ISSUE-004 고쳐짐: `.tag-wheel-window .tag-chip`에서 `overflow: hidden` 빠짐(`gallery.css:745-752`), 칩부터 HEADER까지 `visible`(BODY `overflow-x: clip`은 멀어 무관). 누르기 전후 칩 아래 12px 줄·옆 12px 칸 픽셀이 달라짐(다크 아래 186·옆 147바이트, 라이트 226·141바이트), `::after` box-shadow 다크 `rgba(120,175,255,0.6) 0 0 12px`·라이트 `rgba(47,111,228,0.32) 0 0 12px`. DESIGN R3 설계·`home.spec.ts:828-829`·변경 표 맞음.

실행한 확인:
- 다시 읽기: `git status --short`, `git log --oneline -6` → 깨끗함, HEAD 921ccfb. `cat …DESIGN.md …IMPLEMENTATION.md …ISSUES.md …FIXES.md` → 읽음. grep·sed로 `gallery.css` 휠·칩·overflow 규칙, `gallery.ts:790-830`, PROJECT_CONTEXT §17
- diff: `git diff 03e500d...d5702dd --stat`, `git diff 03e500d...d5702dd` → 6 files +62/-3, 기록 밖은 `gallery.css`(overflow 줄 삭제·주석)와 `home.spec.ts`(+2줄). `git diff --stat d5702dd 921ccfb` → 기록 폴더 세 파일만
- 빌드·시험: `npm run build` → 0, built dist/. `npm run check` → 0, Vitest 28 files 324 tests, Playwright 172 passed(4.6m)
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs` → 11 passed(42.1s, edge4.spec 새로, edge·edge2·wrap 함께 통과). 휠 칩 누름(다크·라이트) → 밑줄 빛이 칩 밖에도 보임(보임). 긴 한글 이름 1440·720px → 말줄임·넘치지 않음(nameCut true, nameRight -13, countRight 0). 개수 1000 태그 400·340·300px(53·40px) → 정하지 않음, 폭 하나·countRight 0·이름 말줄임. 이모지 `#🎵🎵🎵` 1440px → h 38·안 잘림. 300·340px → scrollWidth 창 폭 이하. 이모지 섞어 6번 돌림 → ‹ › x·y·레일 높이 그대로
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: 없음. ISSUE-004 확인됨. 작업 밖 원인 없음(실제 크롬 대신 Playwright Chromium, main 비교 안 함).
A 확인: `git diff --name-only d5702dd HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: d5702dd

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
