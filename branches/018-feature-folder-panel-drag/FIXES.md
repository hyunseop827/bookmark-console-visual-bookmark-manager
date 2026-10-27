# 018 FIXES

## ISSUE-001

- 수정: `src/gallery/gallery.ts` dropPlacement에서, 앞·뒤(틈 포함) 놓기의 대상 타일 폴더(`node.parentId`)가 끄는 폴더 자신이거나 그 안이면 받지 않는다(`isInside(node.parentId, id)`). 그래서 표시가 뜨지 않고 놓아도 아무 일이 없다. 정렬 중 다른 폴더 끝으로 옮기는 경우도 같은 검사를 거친다. 시험은 `tests/e2e/drag-sort.spec.ts` "a folder cannot be dropped beside the tiles of its own panel or of a folder inside it"이고, 설계는 `DESIGN.md` "끌어 놓을 곳 찾기"에 더했다. 커밋 beefee4.

## ISSUE-002

- 수정: `src/gallery/gallery.ts` closePanelOnEscape가 입력란(`input, textarea, select`)에서 누른 Esc는 넘긴다. 그래서 검색란의 Esc는 검색어만 비우고 패널은 열려 있다. 시험은 `tests/e2e/folders.spec.ts` 폴더 창 시험에 더했고, 설계는 `DESIGN.md` R8과 "옆 패널"에 더했다. 커밋 beefee4.

## ISSUE-003

- 수정: 기록 폴더 문서만 고침. `DESIGN.md` R8에 "입력란(검색란, 정렬 선택 `select` 포함)"을, "옆 패널" 절에 "입력란(`input`, `textarea`, `select`: 검색란, 정렬 선택 등)"을 적어 구현(`src/gallery/gallery.ts` closePanelOnEscape)과 맞췄다. 코드는 바꾸지 않았다.
