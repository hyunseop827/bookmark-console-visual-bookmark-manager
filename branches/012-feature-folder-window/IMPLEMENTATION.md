# 012 폴더 창과 폴더 관리, 삭제 확인 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/bookmarks.ts` | 수정 | `countContents`(바로 안·하위까지), `topLevel`(북마크바와 비어 있지 않은 다른 최상위), `folderTrail`(창 경로), `isChangeable`(최상위·관리 제외) | R1, R2, R4, R5 |
| `src/gallery/render.ts` | 수정 | 폴더 타일 `createFolderCard`·`folderSummary`, 타일 목록 `renderTiles`, 카드 `🗑` 버튼 | R1, R2, R4, R5 |
| `src/gallery/gallery.ts` | 수정 | 바깥 화면·검색 화면 전환, 폴더 창 그리기·열기·닫기·경로, 새 폴더 이름 창(`askFolderName`)과 만든 뒤 타일 포커스·검색 중 안내, 다시 그릴 때 포커스 되돌리기(`rememberFocus`), 폴더 이름 바꾸기(편집 종류 `folder`), 삭제와 확인 창, 카드 찾기·태그 줄 고치기를 문서 전체로, 두 목록(바깥·창)에 같은 누름 처리 | R1~R8 |
| `src/gallery/index.html` | 수정 | `+ 새 폴더` 버튼, 폴더 창 `<dialog>`, 확인 창 `<dialog>`, 새 폴더 이름 창 `<dialog>` | R2, R3, R5 |
| `src/gallery/gallery.css` | 수정 | 폴더 타일, 버튼 자리(`🗑`), 새 폴더 버튼, 폴더 창·배경·경로·닫기, 확인 창, 새 폴더 이름 창(입력란·`만들기`·누를 수 없는 버튼), 움직임 줄이기 | R1~R5 |
| `tests/e2e/folders.spec.ts` | 생성 | 바깥 화면, 창 열기·하위·경로·닫기 셋·다른 최상위·빈 폴더, 새 폴더 이름 창(취소·Esc·빈 이름·Enter·창 안, 다시 그린 뒤에도 새 타일에 포커스), 다시 그린 뒤 같은 버튼(카드 `✎`·`🗑`, 폴더 `🗑`·`✎`)에 포커스과 검색 중 새 폴더, 이름 없는 폴더(타일·경로·확인 문구·빈 이름으로 바꾸기), 폴더 이름, 지우기와 취소·Esc·Enter, 창 안 이름·태그·지우기, 검색 전환, 다른 곳 변경과 열린 폴더 삭제 | R1~R8 |
| `tests/e2e/cards.spec.ts` | 수정 | 시험 북마크를 북마크바에 바로 넣음, 폴더 경로 확인을 북마크바 이름으로, 지우기를 북마크바 내용 지우기로 | R1 |
| `tests/e2e/rename.spec.ts` | 수정 | 시험 북마크를 북마크바에 바로 넣음 | R8 |
| `tests/e2e/tags.spec.ts` | 수정 | 시험 북마크를 북마크바에 바로 넣음, 다시 그리지 않음 시험에서 검색 화면으로 바뀐 뒤 표시를 다시 닮 | R6, R8 |
| `tests/e2e/youtube.spec.ts` | 수정 | 시험 북마크를 북마크바에 바로 넣음 | R1 |
| `docs/DECISIONS.md` | 수정 | 폴더(012) 절 | — |

## 설계와 달라진 점

없음.
