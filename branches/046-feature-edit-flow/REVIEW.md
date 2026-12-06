# 046 편집 흐름 다듬기
상태: 병합 가능

## A 1차

대상 커밋: 11c2f0c (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `#status` `position: fixed`, 머리글 밖 키 안내 뒤(index.html:122, gallery.css:618). 메시지가 떠도 타일 위치 그대로(E2, 폭 1440·1001), 알림 아래 끝이 키 안내 글자보다 위(942.8/944 < 967). 실패는 `gallery-status--error`, 지운 알림은 보통 색. 6초 뒤 사라짐, 되돌리기가 있으면 6.5초 남고 8.5초 사라짐(E1).
- R2 참: 북마크·하위 폴더가 있는 폴더 트리가 같게 돌아옴, 폴더 안 index 1 같은 자리(E3), 원래 폴더가 지워졌으면 북마크바 끝(E3), index가 범위를 넘으면 끝(E4), 태그도 돌아옴(E5), "되돌렸습니다.".
- R3 거짓: 바깥 목록 북마크·폴더 F2 저장, F2 뒤 Esc(폭 1440 card-link, 1000 card-edit), 폴더 창의 북마크 M1은 맞으나 폴더 창에서 바꾼 폴더 이름은 다시 그린 뒤 바깥 목록으로 포커스가 감(ISSUE-001).
- R4 참: Delete로 같은 자리·마지막이면 앞, 독 따라감, 독의 `지우기`, `태그 없음`, 폴더 창 안 Delete(M2), 폭 1000 Delete → B(E9).
- R5 참: F2·Delete·Shift+F10·ContextMenu, 독 Esc → 타일, `F2`·`Del` 표시, Ctrl/Alt/Meta와 함께는 무시(E8), Delete 확인 창 Esc 취소 뒤 타일 유지(E9).
- R6 참: F2·F10·Shift+F10·ContextMenu·Delete 단축키 창에서 거절(E11), 바꿀 수 없는 키 7줄, 단위 시험 통과.
- R7 참: `npm run check` 통과(단위 316, 브라우저 158).

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, §17과 package.json(일치), docs/DECISIONS.md·HANDOFF.md(시험 수 158 맞음)
- diff: `git diff --name-status main...11c2f0c` → 14개 파일, 변경 표 11개 모두 포함, 줄 참조 일치. `git diff main...11c2f0c -- . ':!branches' | head -c 200000 | wc -c; git diff main...11c2f0c`(46128바이트, 전체 53.5KB는 파일로), `git diff main...11c2f0c -- src`, `git diff main...11c2f0c -- tests docs`로 나눠 읽음
- 빌드·시험: `npm run check 2>&1 | tail -40` → 종료 코드 0, 브라우저 158 passed(6.2m). `npm run typecheck 2>&1 | tail -3` → 오류 없음. `npm test 2>&1 | grep -E "Test Files|Tests "` → 27 passed, 316 passed
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs` → 12개 중 11 passed, E7 1 failed(`-g E7` 다시 실행, 포커스 위치 로그). E1 되돌리기 알림 6.5초·8.5초 → 남음·사라짐(일치). E2 실패 메시지 폭 1440·1001 → 타일 그대로·키 안내와 안 겹침(일치). E3 폴더 창 재즈(index 1) Delete 뒤 되돌리기 → 같은 자리·포커스 M2(일치), 부모를 지운 뒤 되돌리기 → 북마크바 끝 `{재즈:[J1]}`(일치). E4 마지막 C를 지우고 A·B를 다른 곳에서 지운 뒤 되돌리기 → 끝(일치). E5 태그 붙은 B → 태그도(일치). E6 F2 → Esc → 그 타일(일치). E7 폴더 창 안 폴더 이름 바꾸기 → 창 타일에 남음 → 다시 그린 뒤 바깥 목록(불일치), 북마크는 일치. E8 Ctrl·Alt·Meta+F2/Delete → 무시(일치), Shift+F2·Shift+Delete·Ctrl/Alt+Shift+F10·F10 → 아무 일 없음. E9 ContextMenu → 독, Esc → 타일(일치), Delete 뒤 취소 → 타일 유지(일치), 폭 1000 Shift+F10 → 아무 일 없음. E10 폴더 창의 하나뿐인 타일 Delete → 포커스 body(이 작업 전과 같음), 되돌리기 정상. E11 단축키 창 F2·F10·Shift+F10·ContextMenu·Delete → 거절(일치). E12 태그 편집이 열린 채 B로 옮겨 F2 → 앞 편집이 끝난 뒤 B 이름 편집
- 실행·검증 명령: §17 명령이 package.json과 모두 맞음

발행한 ISSUE: ISSUE-001(차단). 작업 밖 원인: Windows의 메뉴 키 keyup 문맥 메뉴는 macOS라 확인 못 함(합성 키로 독 이동만 확인). E7의 기본 브랜치 비교는 브랜치를 옮기지 않아 확인 안 함(main에는 F2가 없어 같은 경로 없음).

## A 2차

대상 커밋: c5f9bb4 (리뷰: 서브 에이전트)

R별 판정:
- ISSUE-001 고쳐짐: `rememberFocus` 복원(`gallery.ts:579`)과 편집 끝 포커스(`:1181`)가 `tileIn(list, id, kind)`로 기억한 목록을 먼저 찾음. 새 시험 통과, S1·S2·S4 기대대로.
- R3 참: 저장 뒤, 취소 뒤(S1), 폴더 창 북마크 이름 바꾸기(S2), 바깥 목록에서 바꾼 경우(S4) 모두 편집한 목록의 타일에 포커스, 1.2초 뒤 다시 그린 뒤에도 같음.
- R4 거짓: 폴더 창 안에서 지우면 같은 목록의 앞 타일(S3)은 맞으나, 폴더 창이 열린 채 `태그 없음`에서 태그를 붙이면 폴더 창의 같은 북마크로 감(S5, ISSUE-002).

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, ISSUES.md·FIXES.md의 ISSUE-001
- diff: `git log --oneline -6`, `git status --short` → HEAD 437351a, 깨끗함. `git diff 11c2f0c...c5f9bb4 --stat && git diff 11c2f0c...c5f9bb4` → 5개 파일. `git diff --stat c5f9bb4 HEAD -- . ':!branches'` → 없음. `git diff --name-status main...c5f9bb4` → 14개 파일, 변경 표와 맞음
- 빌드·시험: `npm run build` → built dist/. `npm run check 2>&1 | tail -40` → 브라우저 159 passed(6.3m). `npm run typecheck` → 종료 코드 0. `npm test | grep -E "Test Files|Tests "` → 27 files, 316 passed
- 경계 값: `npx playwright test -c pw.config.ts extra.spec`(scratchpad, S2는 카테고리 이름 오타로 시간 초과 뒤 `-g S2`로 다시 통과). S1 `폴더`, 음악 창 재즈 F2 → `블루스` → Esc → 폴더 창의 재즈(통과). S2 음악 창 + `최근 추가`, 창 안 M1 F2 → `M9` → Enter → 폴더 창의 M9(통과). S3 `폴더`, 창 안 [M1, 재즈]의 재즈 Delete → 창 안의 M1(통과). S4 `폴더`, 창이 열린 채 바깥 재즈 F2 → `블루스` → `#cards`의 블루스(통과). S5 음악 창 + `태그 없음`, 바깥 M1 → 독 `태그` → `정리 ` → Enter → 기대 `#cards`의 J1 → 폴더 창의 M1(틀림)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고). ISSUE-001 확인됨. 작업 밖 원인: 새 시험이 고치기 전 코드에서 실패하는지는 커밋을 옮기지 않아 확인 안 함.

## A 3차

대상 커밋: add56c3 (리뷰: 서브 에이전트)

R별 판정:
- R3 참: `focusTarget`(gallery.ts:564)이 원래 목록 안에서만 찾고(같은 타일, 없으면 같은 자리) 목록이 없어졌을 때만 `tileOf`. `rememberFocus` 복원(:595)과 편집 끝(:1192)이 함께 씀. 바깥 F2 뒤 Esc·저장은 그 타일, 폴더 창이 열린 채여도 같음(B7). 폴더 창 폴더 이름 시험 통과.
- R4 참: `태그 없음`에서 창을 연 채 바깥 M1 태그 → `#cards` J1(새 시험, B3), 마지막이면 앞(B2), 창 타일 태그는 창 M1(B4), Delete는 같은 자리(B6), 1.2초 뒤에도 같음.
- ISSUE-002 고쳐짐: 목록이 문서에 있으면 `tileOf`로 넘어가지 않음(:565–570), 다시 그리기(B3)·편집 끝(새 시험, B2) 모두 `#cards`.
- ISSUE-003 고쳐짐: `tileIn`(:553), `focusTarget`(:558–563), `rememberFocus`(:573–576) 설명이 제자리.
- ISSUE-004 고쳐짐: gallery.ts 줄 번호 대신 함수 이름, 남은 줄 번호(css :618·:656, html :122) 맞음, 변경 표 11개 파일 모두 diff에 있음, 시험 수 160 맞음.

실행한 확인:
- 다시 읽기: `ls branches/046-feature-edit-flow/ && cat … DESIGN.md IMPLEMENTATION.md ISSUES.md FIXES.md` → 읽음
- diff: `git diff c5f9bb4...add56c3 --stat && git diff c5f9bb4...add56c3 && sed -n '/실행·검증 명령/,/^## /p' .workflow/PROJECT_CONTEXT.md` → 8개 파일(기록 밖은 gallery.ts, edit-flow.spec.ts, docs/HANDOFF.md). `git diff --stat add56c3 ae0b397` → 기록 문서 3개만. `git diff --name-status main...add56c3` → 16개 파일, 변경 표 11개 포함. grep·sed로 코드와 줄 번호 확인
- 빌드·시험: `git rev-parse --short HEAD && git status --short && npm run check > <scratchpad>/check.log 2>&1; echo "exit $?"` → ae0b397, 깨끗함, exit 0(타입 검사 오류 없음, 단위 27개 파일 316개, 브라우저 160개 5.3m)
- 경계 값: `npx playwright test --config <scratchpad>/pw2/pw.config.mjs` → 7 passed(17.3s). B1 창을 연 채 `태그 없음`이 [M1] 하나, M1 태그 → 창 M1로 가지 않음 → body(R이 정하지 않은 경우, 창으로 가지 않음). B2 [A, B, M1] 마지막 M1 태그 → `#cards` B(일치). B3 [M1, J1, A, B, C] 바깥 M1, 서비스 워커가 태그 저장 → `#cards` J1(일치). B4 창 안 M1에 독으로 태그 → 창 M1(일치). B5 `전체`에서 창을 연 채 바깥 A, 서비스 워커가 A를 음악으로 → `#cards` B(일치). B6 바깥 M1 Delete → J1(일치). B7 바깥 M1 F2 → Esc, F2 → M9 → Enter → 바깥 M1, 바깥 M9(일치)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: 없음. ISSUE-002·003·004 확인됨. 작업 밖 원인 없음(목록 자체가 없어지는 분기는 화면 조작으로 만들 수 없어 코드로 확인).
A 확인: `git diff --name-only add56c3 HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: add56c3

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
