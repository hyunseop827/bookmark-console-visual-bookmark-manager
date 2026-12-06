# 045 첫인상 다듬기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.ts` | 수정 | 검색 중 `cards--instant`, `syncDockTop`(`--dock-top`, sticky가 아닌 `.home-main`으로 잼, 그린 뒤·창 크기·머리글·페이지 크기 변화), `announceResult`(`#result-status`, 400ms), 결과 없음의 `전체에서 찾기`, 칩이 범위를 바꾸지 않음(`#` 낱말) | R1, R3, R4, R6 |
| `src/gallery/render.ts` | 수정 | 차례 등장 번호 상한 24 → 12 | R1 |
| `src/gallery/index.html` | 수정 | `#cards`의 `aria-live` 제거, `#result-status` 추가, 독 안내 문구 | R2, R4 |
| `src/gallery/gallery.css` | 수정 | 등장 440ms·28ms, `cards--instant`, 마우스 올린 타일은 옅은 테두리(고른 타일 제외), 고른 타일 이름 강조색, 독 높이(`--dock-top`)와 줄어드는 그림, 다크 덮개 위쪽 0.5, 그림 배경 글자 그림자(`--text-halo`), `전체에서 찾기` 버튼 | R1, R2, R3, R5, R6 |
| `tests/e2e/home.spec.ts` | 수정 | 독 크기 기대값, 낮은 창(북마크 60개, 스크롤해도·맨 위로 돌아와도 같음), 맨 위 독 버튼, 가리킨 타일과 고른 타일, 검색 즉시 표시·결과 알림 | R1~R4 |
| `tests/e2e/tags.spec.ts` | 수정 | 칩이 범위를 바꾸지 않음, `#lo #fi`, 결과 없음 문구의 `전체에서 찾기` | R6 |
| `tests/e2e/theme.spec.ts` | 수정 | 등장 시간 0.44s, 지연 28ms | R1 |
| `docs/DECISIONS.md` | 수정 | "첫인상 다듬기 (045)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 045 이후 상태(독 크기 설명 포함), 다음 번호 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 045 | — |

## 설계와 달라진 점

없음.
