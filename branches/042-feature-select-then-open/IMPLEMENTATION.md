# 042 고르고 열기와 독 정리 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/dock.ts` | 수정 | 고른 타일 링(`dock.ts:99`), 마우스 올리기 고르기 뺌, `pointerdown`의 이미 고름 기억(`:170`)·목록 캡처 `click`으로 고르기만/열기·더블클릭 한 번(`:165`~), `focusin` 고르기(`:190`) | R4 |
| `src/gallery/gallery.ts` | 수정 | 빈 글 `emptyText`(`gallery.ts:309`), `태그 없음`·`중복` 그리기(`:525` 부근), 유튜브 카테고리 뺌, 둘째 누르기는 패널을 닫지 않음(`:614`), `태그 없음`이면 태그 변경 때 다시 그림(`:626`) | R3, R4 |
| `src/gallery/rail.ts` | 수정 | 카테고리 `all`·`folders`·`recent`·`untagged`·`duplicates`와 빈 글(`rail.ts:6`~), `duplicatesOf`(`:64`) | R3 |
| `src/gallery/theme.ts` | 수정 | 선택지 라이트·다크, `DEFAULT_THEME` 다크, 시스템 감시·`resolveTheme` 뺌 | R2 |
| `src/gallery/palette.ts` | 수정 | `previewsOf` 뺌, 테마마다 미리보기·점 하나 | R2 |
| `src/gallery/gallery.css` | 수정 | 테마 묶음 2열(`gallery.css:209`), 독 고정 크기(`:846`~, 낮은 창은 창 높이·안에서 스크롤), 버튼 막대 숨김(`:884`), 고른 링(`:889`), 줄 자리(`:919`~), 빈 경로·태그 줄 자리 지킴 | R1, R4, R5 |
| `tests/unit/rail.test.ts` | 수정 | 카테고리 다섯, `duplicatesOf` | R3 |
| `tests/unit/theme.test.ts` | 수정 | 선택지 둘·처음 다크·`system` 아님 | R2 |
| `tests/unit/palette.test.ts` | 수정 | `previewsOf` 시험 뺌 | R2 |
| `tests/e2e/fixtures.ts` | 수정 | 기본 창 1000×800(독 없음), 테마 주석 | R5, R6 |
| `tests/e2e/home.spec.ts` | 수정 | 카테고리 다섯, 태그 없음·중복, 누르기 고르기·열기, 바로 여는 누르기, 독 고정 크기·버튼 막대, 더블클릭 한 번, 낮은 창의 독, 독 시험을 누르기로, 휠 시험 카테고리 수 | R1, R3~R5 |
| `tests/e2e/theme.spec.ts` | 수정 | 처음 다크·시스템 안 따름, 라이트·다크 고르기·기억·옛 `system`, 저장 실패 시 라이트 유지 | R2 |
| `tests/e2e/palette.spec.ts` | 수정 | 테마 미리보기 둘, 방향키 라이트↔다크, 폴더 열기 더블클릭 | R2, R4 |
| `tests/e2e/backdrop.spec.ts` | 수정 | 처음 바탕색 다크 | R2 |
| `tests/e2e/keyboard.spec.ts` | 수정 | 카테고리 순서, 편집을 독 버튼으로 | R3, R5 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 편집을 독 버튼으로 | R5 |
| `tests/e2e/views.spec.ts` | 수정 | 목록 버튼 시험 창 1000 | R5 |
| `tests/e2e/cards.spec.ts`·`folders.spec.ts`·`drag-sort.spec.ts`·`redraw.spec.ts`·`youtube.spec.ts` | 수정 | 여는 누르기를 더블클릭으로 | R4 |
| `scripts/screenshots.mjs` | 수정 | 테마를 저장값으로, 태그를 독의 `태그`로 넣음 | R6 |
| `docs/HANDOFF.md` | 수정 | 콘솔 홈·팔레트·테마 항목, 작업 목록, 시험 수, 다음 번호 | — |
| `docs/DECISIONS.md` | 수정 | "고르고 열기와 독 정리 (042)" | — |
| `docs/STORE.md` | 수정 | 등록 문안의 테마 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | — |

## 설계와 달라진 점

- 리뷰 ISSUE-001~004로 고침: Alt는 크롬 기본 동작(내려받기) 그대로라 문서를 맞춤, 스크린샷 스크립트를 독·저장된 테마로, 낡은 주석, 낮은 창에서 독 높이를 창에 맞춤.
