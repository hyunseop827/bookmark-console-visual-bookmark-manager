# 032 키보드 내비게이션 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/keyboard-nav.ts` | 생성 | `tileTarget`(←→·Home·End·↑↓, 첫 줄 ↑은 `'above'`), `categoryTarget`(↓은 `'below'`) | R1, R2, R3, R4 |
| `src/gallery/gallery.ts` | 수정 | `TILE_FOCUS`·`MOVE_KEYS`(`gallery.ts:88`), `focusableTiles`·`focusTile`(머리글 아래로 스크롤)·`focusCategory`·`isPlainKey`·`moveBetweenTiles`·`moveBetweenCategories`·`searchToTiles`(`gallery.ts:1048`~), `openFromTile`의 키보드 열기(`gallery.ts:1037`), `renderTagBar`의 칩 포커스 유지(`gallery.ts:555`), 패널 닫을 때 포커스 복귀(`panelOpenerId`·`closingByKeyboard`, `gallery.ts:124`, `:506`, `:1253`~), 키 처리기 등록(`gallery.ts:1270`~) | R1~R8 |
| `tests/unit/keyboard-nav.test.ts` | 생성 | 두 함수의 이동·끝·경계 | R1~R4 |
| `tests/e2e/keyboard.spec.ts` | 생성 | 격자·목록·카테고리·검색·Enter 열기·폴더 패널·편집란·머리글 아래 스크롤 | R1~R8 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(키보드), 시험 수, 다음 번호, 3단계 4번 끝남 | — |
| `docs/DECISIONS.md` | 수정 | "키보드 (032)" 결정 | — |
| `docs/STORE.md` | 수정 | 등록 문안에 방향키 한 줄 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄·마지막 업데이트 날짜 | — |

## 설계와 달라진 점

없음.
