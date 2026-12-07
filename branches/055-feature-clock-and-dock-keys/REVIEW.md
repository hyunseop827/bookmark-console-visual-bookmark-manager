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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
