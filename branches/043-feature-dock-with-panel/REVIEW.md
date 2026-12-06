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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
