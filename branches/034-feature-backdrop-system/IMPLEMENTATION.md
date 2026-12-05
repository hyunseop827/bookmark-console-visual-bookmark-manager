# 034 배경 선택 기반 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/backdrop.ts` | 생성 | `Backdrop`·`BackdropPaint` 모양, `BACKDROP_GROUPS`, `BACKDROPS`(기본, 단색 6), `isBackdropId`·`paintOf`·`backdropMenu`, `readBackdrop`·`saveBackdrop`·`applyBackdrop`, `startBackdrop`(테마 변경·다른 탭 따라감) | R1~R6 |
| `src/gallery/theme-boot.ts` | 수정 | `startTheme` 뒤 `startBackdrop` | R6 |
| `src/gallery/gallery.ts` | 수정 | `backdropSelect`(`gallery.ts:87`), 묶음별 메뉴·선택 저장·다른 탭 따라가기(`gallery.ts:1270`~) | R1, R4 |
| `src/gallery/index.html` | 수정 | 도구 줄에 `#backdrop` 메뉴 | R1 |
| `src/gallery/gallery.css` | 수정 | `body`·`.backdrop` 바탕을 `--backdrop-color`로(`gallery.css:104`, `:117`), 층 `none` 규칙(`:122`~) | R2, R3 |
| `tests/unit/backdrop.test.ts` | 생성 | 목록 모양, 단색 밝기, `isBackdropId`·`paintOf`·`backdropMenu`(테마 묶음 포함)·`readBackdrop` | R3~R5 |
| `tests/e2e/backdrop.spec.ts` | 생성 | 메뉴, 기본 배경, 단색·테마 따라가기·기억·테마 색, 다른 탭, 모르는 저장값 | R1~R4, R6 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(배경), 시험 수, 다음 번호, 3단계 6번, 3단계 끝남 | — |
| `docs/DECISIONS.md` | 수정 | "배경 (034)" 결정 | — |
| `docs/STORE.md` | 수정 | 등록 문안에 배경 | — |
| `docs/PRIVACY.md` | 수정 | 이 PC에 저장하는 것에 배경(한·영) | R4 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | — |

## 설계와 달라진 점

없음.
