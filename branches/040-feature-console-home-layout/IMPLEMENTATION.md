# 040 콘솔 홈 레이아웃 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/rail.ts` | 생성 | `CATEGORIES`, `WHEEL_SIZE`(4), `RECENT_COUNT`(30), `isCategory`, `wheelWindow`, `turnWheel`, `startShowing`, `newestFirst` | R2, R4 |
| `src/gallery/dock.ts` | 생성 | `startDock`(고르기: pointerover·focusin, 그림 복사, 정보, 동작 버튼 → 타일 자신의 버튼, 라이브러리 통계), `tileKey`, `percent` | R6 |
| `src/gallery/index.html` | 수정 | 숨긴 h1, 시계·날짜, 동기화 줄·`#count`, 홈(구역 제목·도구·`#cards`)과 독, `#key-legend` | R1, R5~R7 |
| `src/gallery/gallery.ts` | 수정 | 독 연결(`gallery.ts:185`), 시계(`:215`), `bookmarkTiles`·`allFolders`·`setCategory`(`:302`~), 카테고리 끌기 제외(`:433`), 카테고리별 그리기(`:510`), 레일·태그 휠(`renderTagBar` `:643`, `turnTagWheel` `:720`), 구역 제목(`showSection` `:763`), 동기화 줄(`:819`), 카테고리·휠 누르기(`:1113`), `focusCategory`(`:1234`), 레일 방향키(`:1275`), 휠 마우스(`:1467`) | R1~R6, R8 |
| `src/gallery/gallery.css` | 수정 | `--ok`(`gallery.css:34`, `:83`), 머리글(`:378`~), 레일·태그 휠(`:648`~), 홈·구역 제목(`:802`~), 독(`:856`~), 키 안내(`:1026`~), 폴더 패널·좁은 창 규칙 | R1~R8 |
| `src/gallery/shortcuts.ts` | 수정 | 동작마다 키 안내용 짧은 이름 `legend` | R7 |
| `src/gallery/shortcuts-window.ts` | 수정 | 키 안내 그리기(`renderLegend`, `shortcuts-window.ts:41`~), 다른 탭 변경에도 다시 그림 | R7 |
| `tests/unit/rail.test.ts` | 생성 | 카테고리·휠·새것 먼저·`percent` | R2, R4, R6 |
| `tests/e2e/home.spec.ts` | 생성 | 머리글, 카테고리, 태그 휠(누른 버튼 포커스 유지 포함), 독(폴더 경로 포함), 독이 라이브러리로, 키 안내, 좁은 창, 폴더 안 폴더의 경로 | R1~R8 |
| `tests/e2e/keyboard.spec.ts` | 수정 | 레일 순서(카테고리 넷 뒤 태그), 태그가 없을 때 ↑ → `전체` | R8 |
| `tests/e2e/tags.spec.ts` | 수정 | 태그 줄 숨김 대신 칩 0개, 첫 카테고리 `전체`, 다시 그리기 확인을 `#cards` 안으로(독의 그림 복사 제외) | R8 |
| `tests/e2e/rename.spec.ts` | 수정 | 밖을 누르는 곳을 숨긴 h1 대신 구역 제목 | R8 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 패널 → 바깥 끝 놓기 시험: 창 높이 1100, 목록 크기는 판이 들어온 뒤 잼 | R8 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(콘솔 홈), 작업 목록, 시험 수, 다음 번호 | — |
| `docs/DECISIONS.md` | 수정 | "콘솔 홈 (040)" | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | — |

## 설계와 달라진 점

- 리뷰 ISSUE-001·002로 고침: 독의 폴더 경로를 북마크처럼 위에서부터(북마크바 포함), 휠 버튼을 누르면 포커스가 그 버튼에 남음.
- 요청의 "시안 바꾸고"에 따라 시안 문서(`design/console-ui/README.md`)의 기본값 표기를 B로 고치려 했으나, 그 동작이 허락되지 않았고 앞선 지시("시안은 냅두고")와도 맞아 고치지 않았다.
