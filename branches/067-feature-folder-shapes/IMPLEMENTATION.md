# 067 폴더마다 모양과 새 모양 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/folder-color-store.ts` | 수정 | `FolderValueKind`(`:47`), `parseFolderValues`(`:54`), 저장소를 `FolderValueStore<V>`로(`:79`), `FolderColorStore`(`fc`)·`FolderShapeStore`(`fs`, `:19`, `:76`) | R4 |
| `src/gallery/folder-shape.ts` | 수정 | 모양을 기본·상자·바인더·겹친 카드로(`:10`, `:13`), 작은 모양 그림 `folderShapeIcon`(`:66`) | R5 |
| `src/gallery/render.ts` | 수정 | 폴더와 폴더 종이의 `shape`(`:318`, `:333`), 그림·종이의 `data-shape`(`:443`, `:364`), 서명에 모양(`:570`) | R3 |
| `src/gallery/gallery.ts` | 수정 | `folderShapes`(`:251`), `shapeCarrier`(`:296`, 옮기기 `:579`), `ownShapeOf`·`shapeOf`(`:540`, `:546`), 타일·종이(`:680`, `:683`), 창 머리(`:1104`), 편집기의 `currentShape`·`setShape`(`:2087`, `:2091`), 초기화(`:2205`), 바뀌면 다시 그리기(`:3017`, 설정 모양 `:3021`) | R1~R4, R6 |
| `src/gallery/thumbnail-editor.ts` | 수정 | 폴더의 넷째 탭 모양(`:90`, `:107`, `:289`): 설정 따라와 넷, 고르면 그림에 보임(`:535`), 적용(`:558`) | R1 |
| `src/gallery/palette.ts` | 수정 | 모양 그림을 `folderShapeIcon`으로 | R5 |
| `src/gallery/gallery.css` | 수정 | 모양 규칙을 `data-shape`로(`:2268` 이하: 상자, 바인더 `:2329`, 겹친 카드 `:2385`, 독), 창 아이콘(`:3366`), 목록 보기(`:3777`), 설정 그림(`:522`, `:538`), 편집기 모양 탭(`:2833`). 평면·주머니 규칙 삭제 | R1, R3, R5 |
| `src/gallery/messages.ts`, `src/gallery/index.html` | 수정 | `shape.binder`·`shape.stack`(`:25`), `shape.quota`(`:217`), `thumb.partShape` 등(`:266`), 초기화 썸네일 설명에 모양 | R6, R7 |
| `tests/unit/folder-colors.test.ts` | 수정 | `fs` 저장·모르는 값·옮기기·지우기(`:107`) | R4 |
| `tests/e2e/folder-looks.spec.ts` | 수정 | 설정 시험을 새 모양과 폴더마다 `data-shape`로(`:730`), 모양×보기×독 시험에 바인더·겹친 카드, 영어, 067 시험(`:970`), 편집기 탭 넷 | R1~R5, R7 |
| `tests/e2e/reset.spec.ts` | 수정 | 썸네일 초기화가 `fs`도 지움 | R6 |
| `tests/e2e/window-dock.spec.ts` | 수정 | 키보드로 글자·색 탭에 가는 길(End 뒤 왼쪽) | R1 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `docs/PRIVACY.md`, `docs/STORE.md`, `.workflow/PROJECT_CONTEXT.md` | 수정 | 067 절, 시험 수·다음 번호, 동기화 항목·이 PC 기록, 스토어 문안, 상태 줄 | R7 |

## 설계와 달라진 점

- 모양 탭의 그림 복사본은 글자·색의 것과 같은 규칙으로 보이되 클래스는 따로 둔다(`card-thumb-shape-preview`).
