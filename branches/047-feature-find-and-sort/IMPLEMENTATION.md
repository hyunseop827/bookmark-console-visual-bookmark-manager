# 047 찾기와 정리 돕기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/search.ts` | 수정 | `searchScore` | R1 |
| `src/gallery/move-picker.ts` | 생성 | `folderChoices`·`filterChoices`·`readRecent`·`withRecent`, `RECENT_FOLDERS_KEY` | R3, R4, R5 |
| `src/gallery/tag-editor.ts` | 수정 | `suggestions` 옵션, 제안 줄(`card-tags-suggestions`), ↑↓·Enter·Tab·누르기로 붙이기, Enter로 붙인 뒤 다시 제안, 대소문자·`#` 무시, 말풍선 자리를 상자 위치로 | R6, R7 |
| `src/gallery/dock.ts` | 수정 | `폴더로 옮기기`(북마크·폴더, `move` 훅) | R3 |
| `src/gallery/gallery.ts` | 수정 | 검색 순서(`data-search-order`, 점수로 다시 놓기), 검색창 Enter, `askMoveTarget`·`moveToFolder`(되돌리기, 최근 폴더), 태그 편집기에 `suggestions`(`suggestedTags`: 대소문자만 다른 태그를 합쳐 셈) | R1~R6 |
| `src/gallery/index.html` | 수정 | `#move-dialog`(일반 글 입력란, 목록, 취소) | R3, R4 |
| `src/gallery/gallery.css` | 수정 | 옮기기 창 목록, 태그 제안, 움직임 줄이기의 떠오름 끄기 선택자 | R3, R4, R6, R8 |
| `tests/e2e/find-sort.spec.ts` | 생성 | 검색 순서·Enter, 옮기기·되돌리기·최근·Esc·누르기, 폴더 자신 제외, 태그 제안, 제안 줄이 있을 때 말풍선, 글을 친 채 Esc, Enter 뒤 제안·`#`·대소문자(합친 횟수 순서) | R1~R7 |
| `tests/unit/search.test.ts` | 수정 | `searchScore` | R1 |
| `tests/e2e/tags.spec.ts` | 수정 | 검색 중 태그를 바꿀 카드 순서(결과가 앞으로) | R1 |
| `tests/e2e/home.spec.ts` | 수정 | 독 버튼 목록에 `폴더로 옮기기`, 움직임 줄이기에서 떠오르지 않음 | R3, R8 |
| `tests/unit/move-picker.test.ts` | 생성 | 폴더 목록·거르기·최근 | R3, R4, R5 |
| `docs/DECISIONS.md` | 수정 | "찾기와 정리 돕기 (047)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 047 이후 상태, 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 047 | — |

## 설계와 달라진 점

없음.
