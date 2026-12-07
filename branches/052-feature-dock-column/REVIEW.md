# 052 독 칸과 머리글 자리
상태: 병합 가능

## A 1차

대상 커밋: 9091970 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 1001·1200·1440·2560px에서 독 y=94·레일 y=94, 레일 오른쪽(589·788·1028·2148) < 독 왼쪽(613·812·1052·2172), 시험 통과.
- R2 참: 1440px 독 x=1052, 처음 열 때 오른쪽 926, 모서리 +500 → 1044(독 −8), 크게 → 1036(독 −16), 기억 자리 x 2000 → 1044, 1000px(독 없음)은 화면 전체.
- R3 거짓: ISSUE-001.
- R4 참: 높이 620·500·400·300에서 북마크·폴더·긴 이름의 `.dock-kind`·`.dock-title`·`.dock-sub`·`.dock-path`가 줄 높이 이상, 그림만 40px까지, 넘치면 독 안 스크롤.
- R5 거짓: 짧은 한글·영문 검색어는 제목 40·top 224 그대로, 긴 제목은 ISSUE-002.
- R6 참: `npm run check` 통과.

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, §17과 package.json(일치), CHANGELOG·CONTRIBUTING 없음, 변경 표 8개 모두 diff에 있음
- diff: `git diff --name-status main...9091970` → 11개 파일. `git diff main...9091970 -- . ':!tests' ':!branches'`, `git diff main...9091970 -- tests`(합쳐 전체, branches 문서는 cat)
- 빌드·시험: `npm run check` → exit 0(tsc, Vitest 28파일 322, Playwright 176, 5.7분)
- 경계 값: `npx playwright test --config <scratchpad>/edge/playwright.config.ts`(이전 세션 spec도 돌아 무관한 실패 9건), `… edge.spec.ts` → 4개 통과(값 기록용). 타일 칸 1001~2560·900·700·400·320px 작은·보통·큰 → 기대 남는 폭 < 타일·칸 폭이 기본~1.25배에서 채움 → 칸 폭 늘 상한, 보통 1440(243.5)·작은 1440(194)·큰 1001(241)·1366(294)(거짓). 목록 보기 → 980px 한 칸(참). '북마크'·'example'·'0'·' ' → 40px·top 224(참). 'A'×88 → 말줄임 없음·독 쪽 넘침·top 272(거짓). 결과 없는 'gjpqy'·'😀'·'漢字'·'-1'·'1.5' → 기존 동작, top 392~396(문제 아님). 기억 자리 {−500,−500,5000×5000} → 8..1044 × 8..992(참). {2000, 300×200} → x 684·360×280·오른쪽 1044(참). 소수 {0.5,0.5,400.7×300.2} → 8,8,401×300(참). 창 1440→1001→1000→600 → 창 오른쪽 409·독 x 613, 1000px부터 독 숨김(참). 낮은 독 620·500·400·300 → 글자 줄 그대로·그림 40~69·독 안 스크롤(참)
- 실행·검증 명령: §17이 package.json scripts와 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고). 작업 밖 원인 없음.

## A 2차

대상 커밋: ac9c97c (리뷰: 서브 에이전트)

R별 판정:
- R3 참: 바깥 목록 열 `minmax(크기, 1fr)`·타일 `max-width` 1.25배(`gallery.css:2037-2043`), 폴더 창은 고정 폭(`:1221`). 독이 있는 1001~3840px 작은·보통·큰 15개 폭에서 타일 폭 기본~1.25배, 첫 줄 끝 남는 폭 < 타일. 목록 보기 그대로(1440px 한 줄 1개, 폭 980). "tiles keep their size…" 통과.
- R5 참: 1001·1440·1920·3840px과 1000·800·600·420·360px에서 검색어 15종, 결과가 있으면 같은 폭에서 `#cards` top 그대로·제목 40px, 긴 제목은 잘림, 도구가 옆에 들어가는 폭(1440·1920·1000·800px)에서는 같은 줄. 긴 `#태그`('헿'×25)도 1440·1001px에서 잘림·top 그대로.
- ISSUE-001 고쳐짐: 1440 보통 0(타일 236), 1440 작은 0(153.3), 1001 큰 0(264.5), 1366 큰 0(294), 1920 보통 0(198.3).
- ISSUE-002 고쳐짐: `.section-heading` `flex: 1 1 0; min-width: 120px`(`gallery.css:922-926`), 1440px 'A'×88에서 제목 오른쪽 534 < 도구 550, 잘림, top 224. 배경 누르기 시험 자리 바꾼 것 FIXES와 맞음.
- ISSUE-003 고쳐짐: `docs/HANDOFF.md:8`, `gallery.css:1218-1220` 주석, `docs/DECISIONS.md:246`은 048 이력, 277줄(052)은 새 동작과 맞음. 변경 표·DESIGN·시험 수(322·176) 맞음.

실행한 확인:
- 다시 읽기: `ls branches/052-feature-dock-column/ && git log --oneline -5 && git status --short` → 문서 5개, HEAD 27694f5, 깨끗함. `for f in DESIGN IMPLEMENTATION ISSUES FIXES; do … cat …; done` → 읽음. `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md; ls; cat package.json | head -40` → 맞음
- diff: `git diff 9091970...ac9c97c` → 6개 파일. `git diff --name-status main...ac9c97c; git diff --name-status 9091970...ac9c97c` → 변경 표와 맞음. 코드 읽기용 sed·grep(방향키 이동은 offset 기준이라 영향 없음, 태그 25자, 720px 이하 160px)
- 빌드·시험: `git rev-parse --short HEAD && git diff ac9c97c HEAD --stat && npm run check 2>&1 | tail -40` → HEAD 27694f5, ac9c97c 뒤는 기록 폴더 3개뿐, exit 0, 176 passed(5.5m). `npm run typecheck`·`npm test` → 오류 없음, 28 files 322 tests
- 경계 값: `npx playwright test --config <scratchpad>/pw.config.ts`(다른 spec이 함께 돌아 멈춤, 결과 안 씀), `… boundary.spec.ts` → 4 passed. R3: 작은 1001~3840px 타일 150.5~176·남는 폭 0, 보통 1001 237.5/27·1200 237.5/1.2·나머지 0, 큰 1100 300/14·1200 300/64·1440 300/18.7·1700 300/1·나머지 0. 독 없는 1000·800px 범위 안. 720px 이하(320·500) 모든 보기 200·남는 폭 88·28(ISSUE-004). 가로 스크롤 없음. 목록 보기 1개·980. 타일 2개 1920 보통 → 정하지 않음, 198.3·남는 폭 1051.4(이 작업 전과 같은 모양). R5: 결과 있는 검색어 top 3840·1920·1440 224, 1001 272, 1000·800 224, 600 312, 420·360 356(같은 폭에서 그대로), 결과 없음은 안내로 아래(기존 동작), 제목 40, 긴 것 잘림. 긴 태그 1440·1001 잘림·top 그대로
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: ISSUE-004(권고), ISSUE-005(권고). ISSUE-001~003 확인됨. 작업 밖 원인 없음.
A 확인: ISSUE-004·005는 기록 폴더 안 DESIGN.md만 고쳐 다시 읽고 확인됨. `git diff --name-only ac9c97c HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: ac9c97c

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
