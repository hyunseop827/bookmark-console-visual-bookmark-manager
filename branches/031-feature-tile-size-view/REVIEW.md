# 031 타일 크기와 목록 보기
상태: 병합 가능

## A 1차

- 대상 커밋: a67fbe4 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: index.html:48 `#view`, view.ts:8-13, 기본 `medium`(gallery.ts:111, view.ts:27), views.spec 통과.
  - R2 참(넓은 창): 1400px에서 small 168(8열, 170), medium 216(6열, 226.7), large 300(4열, 340), 글자 13.12/14.4/16px, 판 44/56/68px. 좁은 창은 ISSUE-001.
  - R3 참: 줄 폭=목록 폭, 그림→이름→사이트→태그, 버튼 세로 가운데 오른쪽 끝. 올리면 버튼이 태그를 가림(ISSUE-002).
  - R4 참: `#folder-cards`도 한 열(559px), 줄마다 그림 옆 이름.
  - R5 참: 잘못된 저장값·저장소 예외 → medium, 다시 열면 list.
  - R6 참: 목록 폴더 줄 위 1/4 앞·가운데 안·아래 1/4 뒤, 일반 줄 위·아래 절반, 격자 기존 그대로.
  - R7 참: `npm run check` exit 0.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...a67fbe4` → 13개, 변경 표 모두 있음. `git diff main...a67fbe4 -- . ':!branches'`(branches는 name-status로). `git rev-parse --short HEAD` → a67fbe4.
  - 빌드·시험: `npm run check` → exit 0, tsc 통과, 20 files·256 passed, 브라우저 94 passed (3.1m). `npx playwright test --config <scratchpad>/pw.config.mjs` → 26 passed(임시 경계 시험).
  - 경계 값: 저장값 `LIST`·`""`·`"list "`·`grid`·`"\"list\""` → medium → medium. 저장소 예외 → medium, 고르면 바뀜, 오류 없음 → 같음. 600px 창 small·large → 160px(설계) → 168px(3열)·300px(1열)(ISSUE-001). 목록·태그 4개·마우스 올림 → 겹치지 않음 → 태그 x 1145-1370, 버튼 x 1240-1366 겹침(ISSUE-002). 목록 D를 폴더 F 0.1/0.5/0.9 → 앞/안/뒤 → [A,B,D,F] / F=[F1,F2,D] / [A,B,F,D]. 격자 A를 B 0.8 → 뒤 → [B,A,F,D].
  - 실행·검증 명령: §17이 package.json scripts와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## A 2차

- 대상 커밋: 2ead7bd (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 a67fbe4, ISSUE-001·002)
  - ISSUE-001 고쳐짐(예): gallery.css:1451-1453 `.cards, [data-view] .cards` 160px, 720·600px 세 크기·패널 모두 160px, 721px 168/216/300px.
  - ISSUE-002 고쳐짐(예, 넓은 창): 1400px 태그 5·35개 태그 끝 1222 ≤ 버튼 1240, 버튼 막대 66·126px. 좁은 창 넘침은 ISSUE-003.
  - R2 참, R3 거짓(좁은 창, ISSUE-003), R7 참.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff a67fbe4...2ead7bd` → DESIGN·IMPLEMENTATION·HANDOFF·gallery.css·views.spec.ts. `git diff --name-status main...2ead7bd` → 13개, 변경 표 모두 있음.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → 종료 0, 브라우저 95 passed (3.2m).
  - 경계 값: `npx playwright test -c <scratchpad>/e2e/pw.config.ts`(probe.spec.ts). 721/720/600px × 세 크기 `--tile-min` → 721은 168·216·300, 720·600은 160 → 같음. 목록 1400px 태그 5·35개 → 태그 끝 ≤ 버튼 → 1222 ≤ 1240. 폴더 줄 버튼 → 148 안 → 66px. 720px 태그 5개 → 줄=목록 → 712/720. 600px 태그 5개 → 줄 ≤ 목록 → 642.8 > 600(틀림). 400px 태그 0개 → 줄 ≤ 목록 → 425.9 > 400(틀림). 600px 태그 35개 → 태그 잘림·줄=목록 → 914.9px·태그 475px(틀림). padding-right 0 덮어쓰기 → 766.9px(원인 확인).
  - 실행·검증 명령: 볼 것에 들지 않음.
- 발행한 ISSUE: ISSUE-003(차단)

## A 3차

- 대상 커밋: 669b2d1 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 2ead7bd, ISSUE-003)
  - ISSUE-003 고쳐짐(예): 목록 `minmax(0, 1fr)`, `.card-link`·`.card-body`·`.card-meta` min-width 0, 720px 이하 그림 80px·편집란 104px. 320~1000px에서 태그 35개·300자 이름·긴 주소·200자 폴더 이름 모두 줄 ≤ 목록, 스크롤 없음, 태그가 버튼을 넘지 않음.
  - R3 참, R4 참(패널 299/291px), R7 참. R1·R2·R5·R6 이번 diff와 무관(전체 시험 통과).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 2ead7bd...669b2d1 --stat && git diff 2ead7bd...669b2d1` → 7 files +74 −5(gallery.css, views.spec.ts, 기록 문서). `git diff --name-status main...669b2d1` → 15개, 변경 표 모두 있음.
  - 빌드·시험: `git rev-parse --short HEAD && npm run check 2>&1 | tail -25` → 16ccba7, exit 0, 브라우저 95 passed (3.3m). `npx playwright test --config <scratchpad>/pw.config.mjs` → 첫 실행 ERR_MODULE_NOT_FOUND, 고친 뒤 29 passed(narrow.spec.ts 2개 사용).
  - 경계 값: 목록·태그 35개·긴 이름·주소·폴더 이름. 320px → 줄 ≤ 목록·스크롤 없음·태그 ≤ 버튼 → 312/320, 158 ≤ 176. 400px → 392/400, 238 ≤ 256. 600px → 592/600, 438 ≤ 456. 720px → 712, 558 ≤ 576, 그림 80. 721px → 681, 543 ≤ 561, 그림 112. 1000px → 960, 822 ≤ 840. 패널 320·400·600px → 291/299, 스크롤 없음. 400px 태그 편집란 → 그림 오른쪽·줄 안 → x 108, 끝 396.
  - 실행·검증 명령: 볼 것에 들지 않음.
  - A 확인: `git diff --name-only 669b2d1 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 669b2d1

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
