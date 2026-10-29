# 025 ISSUES

## ISSUE-001 (권고) 빈칸이 포인터 아래로 온 직후 놓으면 놓기가 거절될 수 있음
- 상태: 수정됨
- 관련 R: R2, R3
- 위치: src/gallery/drag.ts dragover·drop(dragenter 처리 없음)
- 기대·실제: 그 자리로 옮겨져야 하나, 포인터 아래 요소가 바뀐 직후(dragenter만 오고 dragover 전) 놓으면 drop이 오지 않고 dragend만 와 처음 자리로 돌아감.
- 근거: scratchpad b5.spec.ts. Chromium은 대상이 바뀔 때 dragenter 취소 여부로 받아들임을 정함. dragenter도 dragover와 같은 판정으로 preventDefault 권장.
