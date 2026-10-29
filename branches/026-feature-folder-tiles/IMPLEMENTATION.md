# 026 폴더 모양 타일 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/icon-picker.ts | 삭제 | 아이콘 고르는 판 | R2 |
| src/gallery/folder-icon.ts | 삭제 | 이모지 목록·아이콘 해석 | R2 |
| src/gallery/folder-name.ts | 생성 | `folderName`(크롬 이름 그대로, 비면 `이름 없는 폴더`) | R3 |
| src/gallery/render.ts | 수정 | `FOLDER_PREVIEWS`, `FolderPreview`, `FolderTile.previews`, `createPaper`, 폴더 타일 구조(종이·덮개, 버튼 2개), `setFolderCardTitle`은 이름만, 서명에 처음 항목, 아이콘 버튼 주석 정리 | R1, R2, R5 |
| src/gallery/gallery.ts | 수정 | `icon` 편집 종류 제거, 폴더 이름 바꾸기는 전체 이름, `folderName` 사용, `tilesOf`에서 처음 항목 | R2, R3, R4, R5 |
| src/gallery/gallery.css | 수정 | 폴더 모양(탭·덮개·종이·작은 폴더), 아이콘 판·아이콘 버튼 규칙 제거, `--flap-shadow` 토큰 | R1, R2, R6 |
| src/gallery/thumbnail-editor.ts | 수정 | 머리 주석에서 지운 아이콘 판 언급 제거 | R2 |
| tests/unit/folder-icon.test.ts | 삭제 | 지운 모듈의 시험 | R2 |
| tests/unit/folder-name.test.ts | 생성 | `folderName` | R3 |
| tests/e2e/folder-icon.spec.ts | 삭제 | 지운 기능의 시험 | R2 |
| tests/e2e/folders.spec.ts | 수정 | 폴더 모양·종이·이름·버튼·이름 바꾸기 시험 | R1~R4 |
| tests/e2e/redraw.spec.ts | 수정 | 폴더 타일 다시 만들기 규칙(처음 항목 포함) | R5 |
| docs/DECISIONS.md | 수정 | 015 절을 026으로 바꿈 | - |
| docs/HANDOFF.md | 수정 | 026 상태, 폴더 타일 안내, 시험 수(단위 243, 브라우저 87) | - |
| docs/STORE.md | 수정 | 상세 설명의 폴더 아이콘 문구 | - |

## 설계와 달라진 점

없음.
