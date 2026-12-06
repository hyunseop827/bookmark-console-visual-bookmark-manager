# 040 콘솔 홈 레이아웃
상태: 병합 가능

## A 1차

- 대상 커밋: be2d04f (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: 시계·날짜, 검색 알약, `#sync-state`·`#count`, `단축키`·`테마`. `startClock`이 15초마다(`setInterval(show, 15_000)`). `showStorageWarnings`가 `동기화됨`/`저장 확인 필요`. 실행: `오전 11:00`, `12월 6일 일요일`(시안 `Home.dc.html:218`과 같은 Intl 형식).
  - R2 참: 카테고리 넷, 처음 `전체`. 최근 추가 35개 중 30개 새것 먼저(n34 → n5), 정렬을 섞기로 바꿔도 그대로. `data-folder-id`는 `전체`일 때만(`1`), 최근 추가에서 null. 최근 추가에서 끌어도 북마크바 순서 그대로.
  - R3 참: 검색하면 눌린 카테고리 0개, `검색`·`‘n3’`·6. 지우면 `최근 추가` 30개로. 검색 중 `전체`를 누르면 검색 `""`·`전체` 눌림.
  - R4 참: 태그 4개면 넷 다·버튼 0·마우스 휠로 안 돎. 5개면 버튼 2, ‹ → [t5,t1,t2,t3], › 두 번 → [t2,t3,t4,t5]. 방향키·End·Home은 e2e 통과.
  - R5 참: 카테고리 `라이브러리`·이름, 태그 `태그`·`#t2`·1, 검색 `검색`·`‘검색어’`(앞뒤 공백 잘림 `‘n2’`), 도구가 구역 제목 옆.
  - R6 참: 폴더 `폴더`·`북마크 1`·`열기⏎`·`이름 바꾸기`·`지우기`; 재생목록 `유튜브 재생목록`·`youtube.com`·`북마크바`; `javascript:` 북마크는 열기 없이 넷; 지우거나 검색으로 숨기면 라이브러리; 독 `열기`로 패널을 열면 독 숨음; 1001px 있음·1000px 없음.
  - R7 참: 키 안내 8개(`⏎ 열기 / ← ↑ ↓ → 이동 / / 검색 / T 테마 / V 보기 / N 새 폴더 / ? 단축키 / Esc 닫기`), 721px 보임·720px 숨음, 단축키 따라감(home.spec).
  - R8 참: 전체 시험 통과, 태그 없을 때 ↑ → `전체`, 1001·1000·721·720·320px 가로 스크롤 없음.
  - R9 참: `npm run check` exit 0.
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION 읽음. 규칙 문서는 `README-workflow.md` 외 없음. HANDOFF·DECISIONS·PROJECT_CONTEXT 상태 줄 형식 같음, HANDOFF 시험 수(306·134)가 실제와 같음.
  - diff: `git diff --name-status main...be2d04f` → 19개(A 7, M 12), 변경 표 16개 모두 있음(밖은 기록 폴더 3개). `git diff main...be2d04f --stat` → +1442 −152. `git diff main...be2d04f -- src/gallery/rail.ts src/gallery/dock.ts src/gallery/shortcuts.ts src/gallery/shortcuts-window.ts src/gallery/index.html` → 읽음. `git diff main...be2d04f -- src/gallery/gallery.ts` → 읽음. `git diff main...be2d04f -- src/gallery/gallery.css | grep -nE '^\+.*(@media|dock|key-legend|folder-open|:has|display: none|overflow)'` → 숨김 규칙 확인. `git diff main...be2d04f -- tests/e2e/keyboard.spec.ts tests/e2e/tags.spec.ts tests/e2e/rename.spec.ts tests/e2e/drag-sort.spec.ts docs .workflow` → 읽음. 경로 없는 diff 한 번은 실행하지 않고 경로별로 나눠 읽음(gallery.css 본문은 grep으로만, 새 시험 파일·기록 문서 diff 본문은 읽지 않음).
  - 빌드·시험: `npm run check` → exit 0, typecheck, 26 files·306 passed, 134 passed (4.6m), 빌드 포함.
  - 경계 값: `npx playwright test --config <scratchpad>/edge/pw.config.ts`(첫 실행 ESM 설정 오류, 둘째 4 passed / 1 failed는 리뷰 스크립트 선택자 모호성, 고쳐 1 passed). 태그 4개 → 버튼 없음·안 돎 → 같음. 5개 ‹ → [t5,t1,t2,t3] → 같음. 태그 0개 → 레일만·↑ → `전체` → 같음. 유튜브 0개 → (정하지 않음) → `유튜브 북마크가 없습니다.`·0. 35개 최근 추가 → 30개 → 같음. 최근 추가에서 정렬 변경 → 유지 → 같음. 검색어 `'  n2  '` → `‘n2’` → 같음. 이름 없는 폴더 → `이름 없는 폴더` → 같음. `javascript:` 북마크 → 동작 넷 → 같음. 고른 타일 삭제·숨김 → 라이브러리 → 같음. 1001/1000/721/720/320px → 독 1000 이하·키 안내 720 이하 숨김·가로 스크롤 없음 → 같음. 태그 0개 통계 → 4·3·0·0% → 같음.
  - 실행·검증 명령: §17의 build·typecheck·test·test:e2e·check·icons·package·screenshots가 package.json·`scripts/`에 있음, 빠지거나 미정 없음(실행은 check만). `ls scripts`·`git status --short` → 4개, 깨끗함.
- 발행한 ISSUE: ISSUE-001(권고, 독의 폴더 경로), ISSUE-002(권고, 휠 버튼 포커스)

## A 2차

- 대상 커밋: a21cf07 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 be2d04f, 볼 것 ISSUE-001·002
- ISSUE별: ISSUE-001 예(`describe`가 `folder.parentId`부터 `rootId` 앞까지 거슬러 `folderName`을 앞에 붙임; L1 → `북마크바`, 그 아래 → `북마크바 › L1`, 3단계 → `북마크바 › L1 › 이름 없는 폴더`, 다른 북마크 아래 → `기타 북마크`·`기타 북마크 › 기타`, 최상위 폴더 → 빈 값·줄 숨음). ISSUE-002 예(‹ 누르면 포커스가 ‹에 남음, Enter로 한 칸 더, 태그가 4개로 줄면 버튼 숨고 `전체`로, 카테고리 포커스 되살리기 그대로).
- R별 판정: R4 참, R6 참, R8 참(전체 시험), R9 참. 그 밖의 R은 이번 diff가 건드리지 않음.
- 실행한 확인:
  - 다시 읽기: ISSUES·FIXES·IMPLEMENTATION 읽음, IMPLEMENTATION 변경 표·달라진 점이 실제와 맞음.
  - diff: `git diff be2d04f...a21cf07 --stat`·`git diff be2d04f...a21cf07` → 5개(IMPLEMENTATION.md, ISSUES.md, docs/HANDOFF.md 134→135, src/gallery/gallery.ts, tests/e2e/home.spec.ts), +49 −7. `git diff --stat a21cf07 80ff38f`·`git status --short` → 대상 뒤는 FIXES·REVIEW만, 깨끗함.
  - 빌드·시험: `npm run check` → 0, tsc 통과, 26 files·306/306, 135 passed (4.4m).
  - 경계 값: `npx playwright test -c <scratchpad>/e2e/playwright.config.ts edge.spec.ts` → 2 passed(처음 파일 이름 없이 돌려 옛 edge2~4가 함께 돌고 edge2가 `#sound` 없음으로 실패, 무관). 폴더 경로·휠 버튼 경계는 위 ISSUE별과 같음. 최상위 폴더 경로 → (정하지 않음) → 빈 값(북마크도 최상위 위 경로 없음). 버튼 포커스 중 ArrowRight → (정하지 않음) → 아무 일 없음.
  - 실행·검증 명령: `sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` → 절 있음(볼 것 아님).
  - A 확인: `git diff --name-only a21cf07 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: ISSUE-003(권고), ISSUE-004(권고) — 둘 다 반박해 철회(FIXES).

## 최종 확인

대상 커밋: a21cf07

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
