# 059 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.css` | 수정 | 보기별 타일 그림 규칙(목록의 그림·폴더 종이·첫 글자, 작은·큰 보기의 첫 글자)을 `.cards` 안으로; 검색 알약을 상자로(범위 메뉴·글 칸·×, 결과일 때 강조 테두리·범위 강조색, 크롬 기본 × 숨김, 좁은 창에서 글 칸이 먼저 줄어듦, 721px 이상 최소 200px); 레일의 카테고리·구분선 규칙 삭제, 태그가 없을 때 레일 숨김; 끌기 안내(도구 자리, 도구 숨김); 숨긴 폴더 타일 | R1, R2, R5, R6 |
| `src/gallery/index.html` | 수정 | 검색 알약 안 범위 메뉴 `#scope`와 × `#search-clear`, 구역 제목 줄의 `#drag-hint` | R2, R5, R6 |
| `src/gallery/gallery.ts` | 수정 | `category` → `scope`(검색 알약의 메뉴), `atHome`·`setScope`·`showScope`·`clearSearch`; 범위 타일을 그린 뒤 검색어로 거름(`searchTargetOf`, 폴더는 `pathAbove`), 중복은 순서 그대로, 범위 안 개수 알림, 빈 범위는 빈 글만, 폴더 범위의 맞는 것 없음 글(찾은 타일이 있었는데 맞는 것이 없을 때, 북마크가 없어도), 검색창 Enter로 첫 폴더 열기, 범위 제목 표기; 결과도 끌 수 있고(`draggableId`) 결과 목록 안은 폴더 타일 위만(`dropPlacement`), 검색 중 폴더 창 끌기, 끌기 안내; 레일은 태그만(`renderTagBar`), 태그 칩은 범위를 전체로; ↑·레일 키(`focusRail`·`moveAlongRail`); 검색창 Esc(`clearSearchOnEscape`, 공백만이면 범위까지)·× | R2~R8 |
| `src/gallery/rail.ts` | 수정 | 카테고리가 검색 알약의 범위가 된 설명 | R2 |
| `src/gallery/messages.ts` | 수정 | `search.scope`·`search.clear`·`drag.resultsHint`·`count.foundIn`·`empty.noMatchFolders` 더함, `rail.categories` 지움 | R3, R5, R9 |
| `tests/e2e/search-scope.spec.ts` | 생성 | 결과를 폴더 창·폴더 타일로 옮기기와 결과 사이 놓기 없음, 검색 중 폴더 창 순서 바꾸기; 끌기 안내(결과·정렬, 홈에서는 없음); Esc 순서·공백만과 폴더 창; 폴더 범위 Enter와 폴더 안내 글(북마크가 없을 때도); 보기마다 같은 독 그림; 영어 이름 | R1, R3~R6, R9 |
| `tests/e2e/home.spec.ts` | 수정 | 카테고리 시험을 범위 메뉴 시험으로(범위 안 검색, 폴더 이름·위 폴더, `#` 낱말과 폴더 안내 글, 범위를 바꿔도 남는 검색어, 빈 범위, ×); 휠의 Home, 독 칸 시험을 타일 칸 기준으로, 다른 시험의 카테고리 누르기를 범위 고르기로 | R2, R3, R6, R8 |
| `tests/e2e/keyboard.spec.ts` | 수정 | ↑가 첫 태그로, 레일 ←→·Home, 태그가 없으면 레일 숨김과 ↑가 검색창으로 | R2, R8 |
| `tests/e2e/tags.spec.ts` | 수정 | `전체` 단추 대신 다른 범위에서 누른 칩이 범위를 전체로·다시 누르면 검색어만 지움, 결과일 때 Tab이 ×를 거침 | R6, R7 |
| `tests/e2e/edit-flow.spec.ts` | 수정 | 카테고리 누르기를 범위 고르기로 | R2 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 검색 결과도 끌 수 있음 | R4 |
| `docs/HANDOFF.md` | 수정 | 059 상태(범위 메뉴, 결과 끌기, 키보드, 독), 시험 수, 다음 번호 060 | R10 |
| `docs/DECISIONS.md` | 수정 | 059 결정 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 059 | — |

## 설계와 달라진 점

- 없음. 시험 수(단위 340·브라우저 207)는 `npm run check` 결과.
