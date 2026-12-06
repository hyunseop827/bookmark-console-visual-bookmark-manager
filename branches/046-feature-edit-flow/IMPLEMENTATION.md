# 046 편집 흐름 다듬기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | `showStatus(message, kind, action)`(8초 `UNDO_MS`), 실패 메시지는 `error`, 지우기 전 `getSubTree`와 `restoreDeleted`, 편집이 끝난 뒤 포커스(`place` 자리 기억), `rememberFocus`의 같은 자리 타일·독 기준, 원래 목록 안에서만 찾는 `focusTarget`·`tileIn`, `tileKeys`(F2·Delete·Shift+F10·메뉴 키) | R1~R5 |
| `src/gallery/dock.ts` | 수정 | `이름 바꾸기`·`지우기` 키 표시 `F2`·`Del`, 독 버튼의 Esc → 타일, `chosenTile()` | R4, R5 |
| `src/gallery/shortcuts.ts` | 수정 | 예약 키에 F2·F10·ContextMenu, 바꿀 수 없는 키 목록 두 줄 | R6 |
| `src/gallery/gallery.css` | 수정 | 알림 모양(`.gallery-status` `:618`, 경고색, 나타나는 움직임, `되돌리기` 버튼 `:656`) | R1, R2 |
| `src/gallery/index.html` | 수정 | `#status`를 머리글 밖 키 안내 뒤로(`:122`) | R1 |
| `tests/e2e/edit-flow.spec.ts` | 생성 | 되돌리기, 경고색·사라짐, F2와 포커스, Delete와 같은 자리, Shift+F10·Esc, 태그 없음, 폴더 창에서 바꾼 폴더 이름의 포커스, 폴더 창이 열린 채 태그 없음 | R1~R5 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 바꿀 수 없는 키 7줄 | R6 |
| `tests/unit/shortcuts.test.ts` | 수정 | 새 예약 키, 예약되지 않은 예시 Shift+F3 | R6 |
| `docs/DECISIONS.md` | 수정 | "편집 흐름 다듬기 (046)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 046 이후 상태, 시험 수(160), 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 046 | — |

## 설계와 달라진 점

없음.
