# 046 FIXES

## ISSUE-001
- 수정: 다시 그린 뒤와 편집이 끝난 뒤 포커스를 줄 타일을 원래 목록에서 먼저 찾는다(`src/gallery/gallery.ts` `tileIn`, `rememberFocus` 복원, 편집 끝의 포커스). `edit-flow.spec`에 "a folder renamed in the folder window…"를 더함(고치기 전 코드에서 실패). DESIGN 설계와 이유·검증 방법에 적음. 커밋 c5f9bb4.
