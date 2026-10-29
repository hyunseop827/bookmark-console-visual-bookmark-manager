# 025 끄는 동안 타일이 비켜서는 순서 바꾸기
상태: 병합 가능

## A 1차

- 대상 커밋: 8f8beb5 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: dragstart가 `draggedTile`을 두고 `tile--dragging`은 requestAnimationFrame 뒤, gallery.css 점선 판, `live`는 `sortOrder === 'bookmark' && !searching`. e2e·B1·B3.
  - R2 참: `slotsBeside`→`moveSlot`, `slide` FLIP `translate` 180ms, 판정은 기존 `dropPlacement`/`resolve`. 틈·패널 시험, B3·B5·B7. 빈칸이 포인터 아래로 온 직후 놓기는 ISSUE-001.
  - R3 참: 빈칸 위 놓기는 `anchor`로 `dropTile`, 안 움직였으면 아무것도 안 함(B1 onMoved 0).
  - R4 참: `finish`가 처음 자리로 되돌리고 안 되면 `redraw`. 머리글 놓기 시험, B7 moves 0.
  - R5 참: 폴더 안 넣기 시험 통과, B6 study=[A].
  - R6 참: 정렬 시험 통과.
  - R7 참: 줄이기면 위치를 재지 않음, B3 움직임 켜면 translate 226→0, 끝나면 inline 비움.
  - R8 참: `npm run check` EXIT 0(단위 253, 브라우저 92).
  - R9 참: `git grep -n -i "spring" 8f8beb5 -- src tests` 비어 있음, "does not open it" 시험 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...8f8beb5`, `git diff --stat main...8f8beb5` → 9개 파일, 변경 표 6개 모두 있음. `git diff main...8f8beb5 -- . ':!branches'`, `git diff main...8f8beb5 > scratchpad/d.txt`(741줄 전체).
  - 빌드·시험: `npm run check` → EXIT 0, 17 files·253 passed, 브라우저 92 passed (2.6m). `git grep -n -i "spring" 8f8beb5 -- src tests`, `git show 8f8beb5:src/gallery/drag.ts | grep -n "drop-spring\|SPRING"` → 없음. `git status --short` → 깨끗함.
  - 경계 값: scratchpad/e2e의 edge.spec.ts·b5.spec.ts(`npx playwright test --config .../pw.config.mjs`). B1 C 오른쪽 갔다 처음 자리로 와서 놓음 → 변화 없음 → [A,B,C,음악,공부], onMoved 0. B4 음악을 A 왼쪽 1/4 → 맨 앞 → [음악,A,B,C,공부]. B7 패널 M1을 C 오른쪽 뒤 머리글 놓음 → 되돌림 → 패널 [9,10], moves 0. B5 M1을 C 뒤 빈칸 위 놓음 → [A,B,C,M1,음악,공부] → 맞음, 단 빈칸이 포인터 아래로 온 직후 놓으면 drop 없이 되돌아감(ISSUE-001). B6 빈칸 옮긴 뒤 공부 가운데 → 공부 안 → 공부=[A]. B9 B를 공부 오른쪽 0.95 → 공부 뒤 → [C,음악,공부,B]. B11 C를 마지막 줄 아래 → 기존 규칙(거절) → 변화 없음. B8 그 밖의 폴더 타일 0.1·0.9 → 옆으로 안 감 → drop-into. B3 움직임 켬 → 미끄러짐 → 226→0.14px, 300ms 뒤 inline 비움.
  - 실행·검증 명령: §17이 package.json scripts(build, typecheck, test, test:e2e, check, icons, package, screenshots)와 맞음.
- 발행한 ISSUE: ISSUE-001(권고)

## A 2차

- 대상 커밋: 8899e28 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 8f8beb5, ISSUE-001)
  - ISSUE-001 고쳐짐(예): drag.ts:290-312 `over`를 dragenter·dragover에, 빈칸 위와 `resolve` 받아들임 모두 preventDefault. 시험 drag-sort.spec.ts:485-492, 바뀐 시험 :299-313, DESIGN·IMPLEMENTATION이 diff와 맞음.
  - R2 참(경계 4~6), R3 참(1~6 거절 없음), R4 참(7), R6 참, R8 참. R1·R5·R7·R9는 이번 변경과 관련 없음(전체 시험 통과).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 8f8beb5...8899e28 --stat`, `git diff 8f8beb5...8899e28` → 4개 파일 +30 −6. `git diff --name-status 8899e28 HEAD` → 기록 폴더 3개만.
  - 빌드·시험: `npm run build` → built dist/. `npm run check` → 성공, 브라우저 92 passed (2.6m).
  - 경계 값: `npx playwright test --config scratchpad/e2e/pw.config.mjs b6` → 7 passed. A를 C 오른쪽 3/4로 1·5·20단계 이동 후 바로 놓음 → 화면 순서가 크롬에 → B,C,A,음악,공부 같음. 패널 M1을 C 오른쪽 후 바로 놓음 → 같음 → A,B,C,M1,음악,공부, 음악=[재즈]. 취소 후 다시 → 같음 → 같음. 바깥 B를 패널 M1 0.85로 바로 놓음 → 패널 그대로 → B,M1,재즈(설계의 떨림 막기대로). A 빈칸을 C 뒤로 옮긴 뒤 머리글 놓음 → 그대로 → A,B,C,음악,공부·DOM 처음 순서.
  - 실행·검증 명령: 볼 것에 들지 않음.
  - A 확인: `git diff --name-only 8899e28 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 8899e28

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
