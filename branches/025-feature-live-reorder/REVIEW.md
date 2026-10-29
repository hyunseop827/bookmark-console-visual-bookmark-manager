# 025 끄는 동안 타일이 비켜서는 순서 바꾸기
상태: A 작업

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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
