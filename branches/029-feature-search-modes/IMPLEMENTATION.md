# 029 전체 검색과 태그 검색 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/search.ts | 생성 | `SEARCH_MODES`, `isSearchMode`, `parseSearch`, `matchesSearch`(전체·태그, `#`, 주소를 `decodeURIComponent`로 디코드), `isTagQuery` | R2~R4, R6 |
| src/gallery/tags.ts | 수정 | `parseQuery`·`matchesTags` 제거, `TERM_SEPARATORS`·`fold` 공개 | R3 |
| src/gallery/gallery.ts | 수정 | 범위 상태·기억(`gallery.searchMode`), `showSearchMode`(tabindex 포함)·`setSearchMode`·`chooseSearchMode`·`moveSearchMode`(방향키), `searchableOf`, 필터·칩 눌림·결과 없음 문구를 범위에 맞게, 칩을 누르면 `태그` | R1~R7 |
| src/gallery/index.html | 수정 | 검색 상자를 `div`로, 범위 버튼 묶음, 안내 글·`aria-label` | R1, R5 |
| src/gallery/gallery.css | 수정 | 범위 버튼 모양, 검색창 오른쪽 여백 | R1 |
| tests/unit/search.test.ts | 생성 | 검색 함수 시험(예약 문자 디코드 포함) | R2~R4, R6 |
| tests/unit/tags.test.ts | 수정 | 옮긴 검색 시험 제거 | R3 |
| tests/e2e/tags.spec.ts | 수정 | 기존 태그 검색 시험은 `태그`를 고르고 시작, `전체` 범위 시험(방향키 포함) 추가 | R1~R6 |
| docs/DECISIONS.md | 수정 | 검색 범위(029) | - |
| docs/HANDOFF.md | 수정 | 029 상태, 시험 수(단위 251, 브라우저 89) | - |
| docs/STORE.md | 수정 | 상세 설명의 검색 문구 | - |

## 설계와 달라진 점

없음.
