# 043 패널과 함께 보이는 독
상태: A 작업

## A 1차

- 대상 커밋: 6446674 (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: drag-sort "the folder opens as a panel…", home "the dock shows the library…" 통과. 1001×800 패널 x 288.7~589·독 x 613·아래 끝 736, 1280×500 y 18·높이 418, 1280×400 y 16·높이 320, 1440→1000→1440 원래 칸.
  - R2 거짓(경계): 기본·독 이름 바꾸기·태그·포커스·독 누르기는 맞음. 같은 항목이 바깥 목록에도 있으면 바깥 타일이 골라지고 편집기가 바깥에 열림(ISSUE-001).
  - R3 참: "a press on a tile chooses it…", "the dock keeps one size…"(340×620).
  - R4 참: 패널 타일 막대 1001·1280 `none`, 1000 `flex`, 1000은 독 없음·패널 x 580 폭 420 높이 800.
  - R5 거짓(경계): 기본 맞음, 패널에서 고르면 패널 타일만 0.72. 겹침 경우 바깥 타일이 떠오름(ISSUE-001).
  - R6 참: `npm run check`, 1400×1100(독 있음) 안팎 끌기 `['M1','A','B','C','음악','공부']`·`['C','재즈']`, 편집기·키보드·Esc·빈 곳 닫기.
  - R7 참: `npm run check` 0(단위 306, 브라우저 145).
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION 읽음. CHANGELOG 없음, HANDOFF·DECISIONS 갱신됨(145 맞음).
  - diff: `git diff --name-status main...6446674` → 11개(변경 표 8 + 기록 3). `git diff main...6446674` → 482줄 읽음. `git diff main...6446674 --stat | tail -3` → 11 files, +256 −35.
  - 빌드·시험: `npm run build` → 0. `npm run check` → 0, 26 files·306 passed, 145 passed (4.0m).
  - 경계 값: `npx playwright test --config <스크래치>/pw.config.mjs`(처음: E3 실패는 시험 스크립트의 Control+A, 이전 세션 edge2·edge3는 관계없음), `edge/edge.spec.ts`(Meta+A) → 9 passed, `edge/edge4.spec.ts` → 1 passed, `edge/edge5.spec.ts` → 1 passed. 1280×500·400 → 머리글 화면 안·키 안내 위 → 맞음. 1001/1000 → 칸·막대 숨김/덮개·막대 보임 → 맞음. 1440→1000→1440 → 맞음. 넓은 창 안팎 끌기 → 맞음. 패널 북마크 독 이름·태그 → 저장·패널 유지 → 맞음. 독 그림 누르기 → 패널 유지 → 맞음. 바깥 빈 곳·Esc → 닫힘 → 맞음. 두 목록에 같은 항목(최근 추가 M1, 검색 'example' M1, 폴더 재즈) → 패널 타일 선택 → 바깥 `cards` 선택(틀림). 보기·폭별 패널 열 수 → 2열 → 1001·1100 모두 1, 1233 작은 2·보통 1·큰 1, 1234~1920 작은·보통 2·큰 1(다름).
  - 실행·검증 명령: §17이 package.json·`scripts/*.mjs`·vitest 설정·`tests/unit`·`tests/e2e`와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단)

## A 2차

- 대상 커밋: 6746674 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 6446674, 볼 것 ISSUE-001·002
- ISSUE별: ISSUE-001 예(`dock.ts:76-89` `chosenList`·`isChosen`, `gallery.ts` `EditAction.tile`; B1~B6 기대대로). ISSUE-002 예(`.folder-window .cards.folder-window-cards` 0,3,0이 `[data-view='large'] .cards` 0,2,0을 이김; B7 모든 폭·보기에서 설계와 같음, B8 1000px은 걸리지 않음; DESIGN·DECISIONS·주석 맞춤).
- R별 판정: R2 참(B1·B2·B3·B4·B6 패널 쪽 고르기·편집기·저장, 바깥 쪽 누르면 바깥 쪽·링크 안 열림). R3 참(B4 처음 고르기만, 다시 누르면 엶). R5 참(B1·B3·B5 선택 늘 하나). R6·R7 참. R1·R4는 범위 밖(전체 시험 통과).
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION·ISSUES·FIXES 읽음. `git rev-parse --short HEAD && git diff 6746674 HEAD --stat && grep ... src/gallery/dock.ts; grep -n "tileOf(" src/gallery/gallery.ts` → HEAD 292a1e1, 대상 뒤는 FIXES·REVIEW만.
  - diff: `git diff 6446674...6746674 --stat && git diff 6446674...6746674 && sed -n '/실행·검증 명령/,/^## [^실]/p' .workflow/PROJECT_CONTEXT.md` → 9개, +111 −27. `git diff --name-status main...6746674` → 변경 표 파일 모두 있음(dock.ts 포함). `git show 6746674:src/gallery/gallery.css | sed -n 1830,1836p`, `git show 6746674:docs/DECISIONS.md | grep -n "타일 두 줄"`, `grep -n -- "--tile-min" src/gallery/gallery.css`(`:2276`은 좁은 창 미디어 쿼리).
  - 빌드·시험: `npm run check` → 0, 단위 306, 브라우저 147(HANDOFF와 같음).
  - 경계 값: `npx playwright test -c <scratchpad>/e2e/playwright.config.ts`(첫 실행에 예전 edge*.spec.ts가 섞여 버림), `... boundary.spec.ts` → 10 통과·4 실패(시험 순서 잘못: `최근 추가`에서 폴더를 열려 함), 고쳐 `... -g "B1|B3|B5|B6"` → 4 통과, `... -g "B9"` → 2 통과. B1 `최근 추가` 패널 `재즈 라디오` → 독 이름·태그·썸네일 → 패널 쪽에만 → 같음; 바깥 쪽 누르기 → 바깥 쪽 선택·링크 안 열림 → 같음. B2 검색 `재즈` 패널 이름 바꾸기 `재즈 라디오 2` → 둘·크롬 모두 새 이름 → 같음. B3 포커스 바깥→패널 → 패널 쪽 하나 → 같음. B4 `폴더` 바깥 고른 뒤 패널 쪽 두 번 → 고르기·열기 → 같음. B5 패널 선택 뒤 다시 그림 → 유지 → 같음. B6 1000px 패널 이름·태그 버튼 → 패널 쪽 → 같음. B7 1001/1233/1234/1440/1600·1920·2560 → 1/1/2/2/2 → 같음(패널 폭 300.3/369.9/370.2/432/480). B8 1000px → 보기 규칙 그대로 → small 2열·medium 1·large 1. B9 패널 쪽 고른 뒤 닫기 → (정하지 않음) → `전체`는 포커스가 음악으로 돌아가 독 `음악`, `최근 추가`는 독 `재즈 라디오`·강조 0개(권고).
  - 실행·검증 명령: 범위 밖.
  - A 확인: 권고 둘을 고쳐 대상 커밋이 바뀜(아래 최종 확인). 고친 뒤 `npm run check` → 0, 단위 306, 브라우저 148(4.9m).
- 발행한 ISSUE: ISSUE-003(권고, 닫은 뒤 독과 강조), ISSUE-004(권고, DECISIONS 문구)

## A 3차

- 대상 커밋: 49030f3 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 6746674, 볼 것 ISSUE-003·004
- ISSUE별: ISSUE-003 닫기는 예(`gallery.ts:1485-1486`, `dock.ts:115`; 닫기 버튼·Esc·빈 곳 모두 맞음), 다시 그리기는 아니오(새 ISSUE-005). ISSUE-004 예(`docs/DECISIONS.md:204`, `gallery.css:1833` 주석 조건부).
- R별 판정: R2·R5 거짓(패널 안 이동으로 고른 타일이 사라질 때, ISSUE-005). 그 밖은 범위 밖, 전체 시험 통과.
- 실행한 확인:
  - 다시 읽기: `git log --oneline -8` → HEAD 7c5ce08. `git diff --name-status 49030f3 7c5ce08` → 기록 폴더만.
  - diff: `git diff --stat 6746674...49030f3` → 10개, +93 −9. `git diff 6746674...49030f3` → 전체 읽음. `git show 49030f3:docs/DECISIONS.md | grep -n "두 줄\|한 줄"` → 조건부만.
  - 빌드·시험: `npm run build` → 0(두 번). `npm run check` → 0, 단위 306, 브라우저 148 (4.9m).
  - 경계 값: `npx playwright test --config <스크래치패드>/pw.config.mjs i3.spec.ts` → 7개 중 5 통과(E5는 시험 기다림 부족, E4 진짜 실패), `-g "E4|E5"` → E5 통과·E4 실패, `-g "E4b|E4c"` → E4b 실패·E4c 기록. E1 `최근 추가` 패널 고르기 → Esc → 바깥 하나·독 같음 → 맞음. E2·E2b `전체` 닫기 버튼·Esc → 선택 ≤1·독 일치 → `cards:음악`(맞음). E3 빈 곳 누르기 → 맞음. E4 `최근 추가` 경로 `음악` → 바깥 `재즈 라디오` 선택 → 선택 0·독 `재즈 라디오`(틀림). E4b `전체` 같은 조작 → 라이브러리 → 선택 0·독 `재즈 라디오`·이름 바꾸기 입력란 0(틀림). E4c → 다음 독 버튼에서야 맞춰짐. E5 1000px 닫기 → 1.5초 뒤 바깥 선택(맞음). E6 바깥 고른 뒤 닫기 → 유지(맞음).
  - 실행·검증 명령: 범위 밖.
  - A 확인: ISSUE-005를 고쳐 대상 커밋이 바뀜. 고친 뒤 `npm run check` → 0, 단위 306, 브라우저 149 (4.9m).
- 발행한 ISSUE: ISSUE-005(차단)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
