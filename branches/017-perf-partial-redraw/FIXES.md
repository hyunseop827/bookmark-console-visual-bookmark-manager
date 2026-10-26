# 017 FIXES

## ISSUE-001
수정: 폴더 이름·아이콘 저장 뒤 그 자리에서 타일을 고칠 때 `data-signature`를 지워, 다음 다시 그리기에서 크롬 이름으로 새로 만들게 함(`src/gallery/gallery.ts` 편집 끝 처리, `setFolderCardTitle` 다음). 브라우저 시험 `tests/e2e/redraw.spec.ts`에 리뷰의 재현(이름 입력란을 연 채 다른 카드의 태그 버튼을 눌러 다시 그리기를 미루고, 그 사이 크롬에서 되돌림)을 더함. 고친 줄을 잠시 빼고 돌려 이 시험이 실패하는 것(화면 `노래`)을 확인한 뒤 되돌림. `DESIGN.md` 설계와 이유, `IMPLEMENTATION.md` 변경 표를 맞춤. 커밋 b5c13a6.

## ISSUE-002
반박: `docs/HANDOFF.md`는 다음 창이 `main`에서 읽는 인계 문서라 병합된 뒤의 상태로 쓴다. 사용자가 이 작업을 병합·push·빌드까지 맡겼고("작업 후, 병합 및 푸쉬까지 이후 빌드도 해보세요"), 015·016에서도 같은 지적을 같은 이유로 철회했다.

## ISSUE-003
수정: `docs/DECISIONS.md` 017 절에 "갤러리에서 폴더 이름·아이콘을 저장해 그 자리에서 고친 타일은 다음 다시 그리기에서 크롬 이름으로 새로 만듦" 규칙을 더함. `IMPLEMENTATION.md` 변경 표의 DECISIONS 줄을 맞춤. 커밋 21af5e2.
