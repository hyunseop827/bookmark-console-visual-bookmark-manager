# 046 FIXES

## ISSUE-001
- 수정: 다시 그린 뒤와 편집이 끝난 뒤 포커스를 줄 타일을 원래 목록에서 먼저 찾는다(`src/gallery/gallery.ts` `tileIn`, `rememberFocus` 복원, 편집 끝의 포커스). `edit-flow.spec`에 "a folder renamed in the folder window…"를 더함(고치기 전 코드에서 실패). DESIGN 설계와 이유·검증 방법에 적음. 커밋 c5f9bb4.

## ISSUE-002
- 수정: `focusTarget`을 더해, 목록이 문서에 있으면 그 목록 안에서만(같은 타일, 없으면 같은 자리 타일) 찾고 목록이 없어졌을 때만 `tileOf`를 쓴다. `rememberFocus` 복원과 편집 끝 포커스가 함께 쓴다(`src/gallery/gallery.ts`). `edit-flow.spec`에 "in 태그 없음 with the folder window open…"을 더함(고치기 전 코드에서 실패). DESIGN 설계와 이유·검증 방법에 적음. 커밋 add56c3.

## ISSUE-003
- 수정: `tileIn`과 `focusTarget`을 `rememberFocus`의 설명 위로 옮겨 설명이 각 함수에 붙음. 커밋 add56c3.

## ISSUE-004
- 수정: 변경 표에서 줄 번호를 빼고 함수 이름으로 가리킴(코드가 바뀌어도 밀리지 않게). 기록 폴더 안 문서, 커밋 add56c3.
