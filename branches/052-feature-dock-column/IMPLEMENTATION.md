# 052 독 칸과 머리글 자리 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/index.html` | 수정 | `#tag-bar`를 머리글에서 `.home-main` 맨 위로 | R1 |
| `src/gallery/gallery.css` | 수정 | 레일 여백, `.home` 위 여백, 레일 글자 그림자, 바깥 목록 열 `minmax(크기, 1fr)`와 타일 `max-width` 1.25배(목록 보기 제외), `.cards` 주석, 독 글자 칸 줄지 않음, 구역 제목 고정 높이·말줄임, 제목 칸이 폭을 내줌 | R1, R3~R5 |
| `src/gallery/folder-window.ts` | 수정 | `bounds`: 창의 자리를 독 왼쪽까지로 | R2 |
| `tests/e2e/home.spec.ts` | 수정 | 타일 크기(1.25배·첫 줄 남는 폭, 여러 창 폭), 독 칸과 창, 낮은 독의 글자, 검색어와 위치(긴 제목), 태그 휠 폭(설정 폭으로 비교), 배경 누르기 자리 | R1~R5 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 안팎 끌기 시험의 폴더 창 자리 | R6 |
| `docs/DECISIONS.md` | 수정 | "독 칸과 머리글 자리 (052)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 052 이후 상태(타일 크기 설명 포함), 시험 수, 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 052 | — |

## 설계와 달라진 점

없음.
