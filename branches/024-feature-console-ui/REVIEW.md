# 024 콘솔풍 UI와 라이트 다크 테마
상태: 병합 가능

## A 1차

- 대상 커밋: fc21eff (리뷰: 서브 에이전트)
- R별 판정
  - R1 거짓: `color-scheme: light dark`(gallery.css:4, index.html:6), `prefers-color-scheme: dark` 토큰 전환(:43), 설정 UI 없음. 그러나 토큰 밖 색 리터럴 6곳(gallery.css:508, :538, :547, :584, :1134, :1263 `#ffffff`)(ISSUE-001). 실측 다크 `--bg #060914`·`--ring #ffffff`·body rgb(6,9,20), 라이트 `--bg #edf1f8`·`--ring #2f6fe4`.
  - R2 참: `.backdrop` glow 두 개, `::before` SVG 마스크 리본과 `backdrop-drift` 38s(gallery.css:97-125), 스크린샷에서 테마별 색 다름.
  - R3 참: 16:9, 올림 시 떠오름·링(라이트 box-shadow `rgb(47,111,228) 0 0 0 3px`), `ART_HUES` 12색·`artHueOf`, 대체 아트 판, 폴더 판 겹침.
  - R4 참: `.card-actions` 막대, 순서 썸네일·태그·이름·지우기, aria-label·title·클래스 그대로, 글자 `""`, 올리면 opacity 1.
  - R5 참: 머리글 구조, `새 폴더` 글자 변경은 IMPLEMENTATION에 있음. 좁은 화면 넘침은 ISSUE-004.
  - R6 참: 태그 0개면 줄 숨김, `전체` 첫 항목, 칩 글자 `"#x 1"`.
  - R7 참(문제 둘): reduced motion에서 animation·backdrop·transform none. 다시 보이는 타일이 재생됨(ISSUE-002), "24번째부터"가 코드와 한 칸 어긋남(ISSUE-003).
  - R8 참: 아이콘 사본 출력과 커밋된 4장 바이트 동일, 128·16px 설계와 맞음, 로고 naturalWidth 48.
  - R9 참: `npm run screenshots` → 1280×800 다크·라이트, 예시 태그 칩.
  - R10 참: `npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --stat main...fc21eff`, `git diff --name-status main...fc21eff` → 22개 파일, 변경 표 파일 모두 있음. `git diff main...fc21eff -- . ':!src/gallery/gallery.css' ':!branches'`, `git diff main...fc21eff > /dev/null`(2330줄, CSS는 새 파일을 그대로 읽음).
  - 빌드·시험: `npm run check` → exit 0(타입 통과, 17 files·253 passed, 브라우저 85 passed 2.9m). 아이콘 스크립트 사본 실행 후 `cmp` → 4장 같음, `file` → RGBA PNG 크기 맞음. `npm run screenshots` → 두 장. `npm run package` → zip 9개 파일, 이후 `npm run build`. `git status --short` → 깨끗함.
  - 경계 값: scratchpad Playwright headless 탐침(probe.mjs, probe2.mjs), 북마크 30개. 태그 0개 → 줄 숨김 → hidden. 태그 뒤 → 줄 보임·`전체` 눌림 → 그대로. 검색 `"   "` → `전체` 눌림 → 눌림·30개. `#x` → `전체` 해제·칩 눌림 → 그대로·1개. `zzz` → 둘 다 해제 → 그대로·0개. `X` → 정하지 않음 → 칩 눌림·1개(기존 규칙). `전체` 누름 → 검색 지움·모두 → `""`·30개. 30개 `--i` → 0~23 차례 뒤 같음 → 0…24 뒤 24 반복. 필터로 숨긴 뒤 풀기 → 새 타일만 등장 → 12개 모두 `tile-in` running. reduced motion → 모두 끔 → none. 폭 360px → 넘침 없음 → scrollWidth 384. 폭 400/480/600/720 → 넘침 없음 → 없음.
  - 실행·검증 명령: §17(.workflow/PROJECT_CONTEXT.md:247-259)이 package.json scripts와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고), ISSUE-005(권고)

## A 2차

- 대상 커밋: 4f8c79b (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 fc21eff, ISSUE-001·002·003·004)
  - ISSUE-001 고쳐짐(예): 리터럴 6곳이 토큰으로, 남은 것은 마스크 SVG의 `black`뿐.
  - ISSUE-002 고쳐짐(예, 적힌 경우): 카드는 검색 `zzz`→빈 값 뒤 애니메이션 0, 정렬 바꿔도 0. 폴더 타일 재생은 ISSUE-006.
  - ISSUE-003 고쳐짐(예): DESIGN R7·render.ts 주석 "25번째부터", 24번째 0.598s·25번째 0.624s.
  - ISSUE-004 고쳐짐(예): 360px scrollWidth 360, theme.spec.ts 통과.
  - R1 참: 토큰 밖 리터럴 없음, 지우기 글자 두 테마 rgb(255,255,255), 배경 라이트 rgb(237,241,248)·다크 rgb(6,9,20).
  - R5 참: 360px 넘침 없음(320px은 ISSUE-007).
  - R7 거짓: 검색을 풀면 폴더 타일이 새로 만들어져 다시 재생(ISSUE-006).
  - R10 참: `npm run check` 통과(브라우저 88).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --stat fc21eff...4f8c79b && git diff fc21eff...4f8c79b` → 6개 파일 +98 −15. `git diff --name-status main...4f8c79b` → 23개, 변경 표 파일 모두 있음. `git diff --name-status 4f8c79b e82daef` → 기록 폴더만.
  - 빌드·시험: `git rev-parse --short HEAD && git status --short && npm run build && npm run check` → HEAD e82daef, 깨끗함, built dist/, 브라우저 88 passed(2.8m), 타입·단위 통과. `git show 4f8c79b:src/gallery/gallery.css`에서 색 리터럴 grep → 마스크 `black`만.
  - 경계 값: scratchpad/edge.mjs(폴더 2 + 카드 30), edge2.mjs(폴더 2 + 카드 3) headless. 지연 24/25/32번째 → 598/624/624ms → 0.598/0.624/0.624s. 등장 뒤 `tile--shown` → 모두 → 카드 30/30·폴더 2/2. 검색 `zzz`→빈 값 → 0 → 카드 0·폴더 2 재생(틀림). `T1`→빈 값 → 0 → 2(틀림). 정렬 name → 0 → 0. 등장 전 100ms 안 검색 왕복 → 다시 재생 → 32. 폴더 창 카드 → shown → 1/1. 지우기 글자색 → #ffffff → rgb(255,255,255). 360px → 넘침 없음 → 360. 320/280/1px → 정하지 않음 → 321/280/258.
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-006(차단), ISSUE-007(권고)

## A 3차

- 대상 커밋: ed98996 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 4f8c79b, ISSUE-006·007, 더한 요청 R11)
  - ISSUE-006 고쳐짐(예): 검색 왕복 뒤 폴더 타일 포함 애니메이션 0, 패널 다시 열어도 0.
  - ISSUE-007 고쳐짐(예): 320px scrollWidth 320, 타일 올린 상태 시험 통과, 300·280px 넘침 없음.
  - R5 참: body `overflow-x: clip`, 320·300·280px 패널 열림 상태도 창 폭, 스크롤 뒤 머리글 top 0.
  - R7 참: `cameIn`으로 다시 만든 타일 바로 `tile--shown`, 새 북마크만 tile-in 1.
  - R10 참: `npm run check` 통과(단위 253, 브라우저 91).
  - R11 참: 500ms 빛남만·800ms 열림, 벗어났다 돌아오면 다시 셈, 가장자리 안 열림, 정렬 중 가장자리 열림, 자기 하위 폴더 안 열림, 폴더 타일 끌어도 열림, 패널 하위·경로 단계, Escape(기다리는 중 정리·열린 뒤 패널 유지), 같은 폴더 다시 안 엶. 이미 열린 폴더 위 빛남은 ISSUE-008.
  - 기록 문서: 변경 표 파일 모두 diff에 있음, HANDOFF 시험 수 맞음.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...ed98996`, `git diff --stat 4f8c79b...ed98996`(13개), `git diff 4f8c79b...ed98996 -- . ':!branches'`, `git diff 4f8c79b...ed98996 -- branches`, `git diff --stat ed98996 HEAD -- . ':!branches'` → 출력 없음.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → exit 0, 브라우저 91 passed (3.1m). `npm run typecheck` → 오류 없음. `npm test` → 17 files, 253 passed. `npx playwright test --config <scratchpad>/pw/pw.config.ts` → 임시 경계 시험 10 passed, `... i6.spec` → 1 passed.
  - 경계 값: 음악 가운데 500ms → 안 열림·빛남 → 닫힘·drop-spring 1. 800ms → 열림 → 열림. 400ms·C·400ms → 안 열림 → 닫힘, 이어 800ms 열림. 바깥 음악을 패널 재즈에 1000ms(자기 하위) → 안 열림 → 그대로. 이름 정렬 가장자리 1000ms → 열림 → 열림. 기다리는 중 Escape → 정리 → 닫힘·drop-spring 0·tile--dragging 0. 열린 뒤 Escape → 패널 유지·트리 그대로 → 그대로. 공부를 음악에 머문 뒤 M1 오른쪽 → 음악 안 → ["M1","공부","재즈"]. 패널 J1을 바깥 공부에 → 공부 열림 → 열림·J1 공부 안. 이미 열린 음악에 1000ms → 다시 안 엶 → 안 엶, 300ms에 빛남(ISSUE-008). 패널 다시 열기·검색 왕복 → tile-in 0 → 0. 새 북마크 → 1 → 1. 320/300/280px 패널 열림 → 창 폭 이하 → 320/300/280.
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-008(권고), ISSUE-009(권고)

## A 4차

- 대상 커밋: 13a3d99 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 ed98996, ISSUE-008·009)
  - ISSUE-008 고쳐짐(예): `springable`이 거짓(패널이 열려 있고 그 폴더)이면 `drop-spring` 없음(drag.ts dragover, gallery.ts:1021), 시험 drag-sort.spec.ts:440-444, DESIGN·IMPLEMENTATION 반영.
  - ISSUE-009 고쳐짐(예): DECISIONS.md:140 "25번째부터 같음", render.ts:113 `Math.min(entrance, 24)`(0부터 셈)와 맞음.
  - R11 참: 이미 열린 폴더 위 빛남·기다림 없음, 다른 폴더·패널 하위·경로 단계는 빛난 뒤 열림.
  - R7 참(문서), R10 참.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --stat ed98996...13a3d99` → 9개 파일 +62 −11. `git diff --name-status main...13a3d99` → 26개, 변경 표 파일 모두 있음. `git diff ed98996...13a3d99`. `git diff --name-status 13a3d99 89997ff` → 기록 폴더 3개만.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → exit 0, 브라우저 91 passed (3.2m). `npm run typecheck` → 오류 없음. `npm test` → 17 files, 253 passed.
  - 경계 값: scratchpad/spring.mjs(headless, reduced motion). 닫힌 패널에서 A를 바깥 음악에 900ms → 열림(음악) → 열림. 열린 뒤 바깥 음악에 머묾 → drop-into만·패널 그대로 → 100ms·1000ms 모두 "folder-card drop-into". B 갔다 음악 → 빛남 없음 → 그대로. 패널 재즈 → 빛난 뒤 재즈 → 그대로. 경로 단계 음악 → 빛난 뒤 음악 → 그대로. 패널 음악일 때 바깥 공부 → 공부 → 공부. 패널 공부일 때 바깥 음악 → 음악 → 음악. Escape 뒤 `.drop-spring` → 0 → 0. 패널 닫고 B를 음악에 → 빛난 뒤 열림 → 열림. `git grep -n "24번째\|25번째" 13a3d99 -- docs src branches` → DECISIONS는 25번째, 24번째는 기록 폴더 과거 서술뿐.
  - 실행·검증 명령: 볼 것에 들지 않음.
  - A 확인: `git diff --name-only 13a3d99 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 13a3d99

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
