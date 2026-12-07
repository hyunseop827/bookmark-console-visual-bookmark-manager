# 054 레일과 검색 정리 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/bookmarks.ts` | 수정 | `flattenBookmarks`의 `folderPath`에서 북마크바(첫 루트의 첫 자식) 이름을 뺌 | R2 |
| `src/gallery/gallery.ts` | 수정 | `폴더` 카테고리(`allFolders`)에서 북마크바 제외, 독의 폴더 경로가 북마크바에서 멈춤, 검색 범위(읽기·저장·단추·방향키·`전체에서 찾기`) 제거, 칩은 늘 `#낱말`, 구역 제목 위 글 제거, 맨 위로 옮긴 알림 | R1, R2, R4~R7 |
| `src/gallery/move-picker.ts` | 수정 | 북마크바 선택지 이름 `맨 위`, 그 아래 경로에서 북마크바 이름 뺌 | R3 |
| `src/gallery/search.ts` | 수정 | `SearchMode`·`SEARCH_MODES`·`isSearchMode` 제거, `matchesSearch`·`isTagQuery`·`searchScore`가 범위 없이 `#`만 봄 | R5, R6 |
| `src/gallery/rail.ts` | 수정 | 카테고리의 `crumb` 제거 | R4 |
| `src/gallery/index.html` | 수정 | 범위 단추·`#section-crumb` 제거, 자리표시 글 키 `search.placeholder` | R4, R5 |
| `src/gallery/gallery.css` | 수정 | 범위 단추·`전체에서 찾기`·crumb 규칙 제거, 검색 칸 오른쪽 여백 20px, 제목 위 여백 0 | R4, R5 |
| `src/gallery/messages.ts` | 수정 | 범위·crumb·태그 범위 빈 결과 글 제거, `search.placeholder`·`move.top`·`move.doneTop` 추가, `folder.created`·`shortcut.newFolder` 글 바꿈 | R3, R5, R8 |
| `tests/unit/bookmarks.test.ts` | 수정 | folderPath 기대값(북마크바 없음), 깊은 중첩 199 | R2 |
| `tests/unit/move-picker.test.ts` | 수정 | 경로 기대값, `맨 위` 시험 추가 | R3 |
| `tests/unit/search.test.ts` | 수정 | 범위 인자 제거, `#` 낱말 시험으로 바꿈, `isSearchMode` 시험 제거 | R5, R6 |
| `tests/e2e/tags.spec.ts` | 수정 | 범위 대신 `#` 검색, 범위 시험을 한 검색 시험(단추 없음·Tab·칩·이전 저장값)으로 바꿈 | R5~R7 |
| `tests/e2e/home.spec.ts` | 수정 | crumb 없음, 폴더 카테고리에 북마크바 없음, 독 경로 | R1, R2, R4 |
| `tests/e2e/cards.spec.ts` | 수정 | 카드 아래 글에 북마크바 없음 | R2 |
| `tests/e2e/find-sort.spec.ts` | 수정 | 옮기기 창 경로 `음악`, `맨 위`로 옮긴 알림과 부모 | R3, R8 |
| `tests/e2e/folders.spec.ts` | 수정 | 새 폴더 알림 글 | R8 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 새 폴더 설명 글 | R8 |
| `tests/e2e/language.spec.ts` | 수정 | crumb 줄 제거, 영어 자리표시 글, 남는 한글에서 북마크바 뺌 | R2, R4, R5 |
| `docs/DECISIONS.md` | 수정 | "레일과 검색 정리 (054)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 054 반영(태그 칩 `#낱말`), 다음 번호 055 | — |
| `docs/PRIVACY.md` | 수정 | 저장하는 화면 설정에서 검색 범위를 빼고 언어를 더함(한·영) | R5 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 054 | — |

## 설계와 달라진 점

- 없음.
