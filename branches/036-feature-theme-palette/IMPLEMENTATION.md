# 036 테마 팔레트 미리보기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/palette.ts` | 생성 | `PALETTE_TOKENS`, `previewsOf`, `radioStep`, 테마 미리보기·색 점·배경 견본 만들기, `startPalette`(열기·닫기·위치·고르기·방향키·Esc·밖 누르기·테마/배경 변화 따라가기) | R1~R5, R7 |
| `src/gallery/gallery.ts` | 수정 | 테마·배경 `<select>` 코드와 import를 지우고 `startPalette()`(`gallery.ts:24`, `:1226`) | R6 |
| `src/gallery/index.html` | 수정 | `#theme`·`#backdrop` 메뉴를 `#palette-button`과 `#palette` 패널로(`index.html:49`~) | R1, R6 |
| `src/gallery/gallery.css` | 수정 | 테마 토큰 규칙에 `.palette-scope[data-preview]` 추가(`gallery.css:6`, `:55`), 팔레트 버튼·패널·미리보기·점·견본(`gallery.css:150`~) | R1~R3, R7 |
| `tests/unit/palette.test.ts` | 생성 | `previewsOf`·`radioStep`·토큰이 두 테마에 있음 | R2, R4 |
| `tests/e2e/palette.spec.ts` | 생성 | 열고 닫기, 미리보기 색, 견본 색, 방향키, 폴더 패널과 Esc, 좁은 창 | R1~R4, R7 |
| `tests/e2e/fixtures.ts` | 수정 | `chooseTheme`·`chooseBackdrop`·`checkedTheme`·`checkedBackdrop` | R4 |
| `tests/e2e/theme.spec.ts` | 수정 | 메뉴 대신 팔레트로 고르고 확인 | R4~R6 |
| `tests/e2e/backdrop.spec.ts` | 수정 | 메뉴 대신 팔레트로 고르고 확인, 목록 시험을 팔레트 묶음·항목으로 | R3~R6 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(팔레트), 테마·배경 항목, 시험 수, 다음 번호 | — |
| `docs/DECISIONS.md` | 수정 | "테마 팔레트 (036)" | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | — |

## 설계와 달라진 점

없음.
