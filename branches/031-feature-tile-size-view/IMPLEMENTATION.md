# 031 타일 크기와 목록 보기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/view.ts | 생성 | `VIEWS`, `VIEW_KEY`, `isView`, `readView`, `saveView`, `alongTile` | R1, R5, R6 |
| src/gallery/gallery.ts | 수정 | 보기 메뉴 채우기·바꾸기·기억, `<body data-view>`, `dropPlacement`가 `alongTile`로 좌표를 정함 | R1, R2, R5, R6 |
| src/gallery/index.html | 수정 | 도구 줄의 `보기` 메뉴 | R1 |
| src/gallery/gallery.css | 수정 | `.cards`의 `--tile-min`, 작은·큰 타일 글자·판, 목록 배치(줄, 그림, 본문, 버튼 자리, 편집란, 썸네일 편집 창, 빈칸), 좁은 창에서 모든 보기 160px, 목록 줄이 목록 폭을 넘지 않게(minmax(0, 1fr), min-width 0, 좁은 창 그림 80px) | R2~R4 |
| tests/unit/view.test.ts | 생성 | `isView`, `alongTile` | R5, R6 |
| tests/e2e/views.spec.ts | 생성 | 보기 메뉴(크기 비교·목록 줄·기억), 목록에서 위·아래 절반 끌기, 좁은 창 폭·목록 버튼과 태그·좁은 창 목록 줄 폭 | R1~R3, R5, R6 |
| docs/DECISIONS.md | 수정 | "보기 (031)" 절 | - |
| docs/HANDOFF.md | 수정 | 031 상태, 레이아웃 설정 남은 일, 시험 수(단위 256, 브라우저 95) | - |
| docs/STORE.md | 수정 | 상세 설명에 크기·목록·테마 | - |
| .workflow/PROJECT_CONTEXT.md | 수정 | 상태 줄 | - |

## 설계와 달라진 점

없음.
