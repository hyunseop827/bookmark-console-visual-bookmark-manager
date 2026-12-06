# 041 기본 배경 그림 5장 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/backdrops/aurora.svg` | 생성 | 오로라(밤하늘·초록·보라 빛 커튼·언덕) | R2 |
| `src/gallery/backdrops/ocean.svg` | 생성 | 밤바다(달·물결 띠) | R2 |
| `src/gallery/backdrops/dusk.svg` | 생성 | 노을(해·흐린 구름·언덕) | R2 |
| `src/gallery/backdrops/nebula.svg` | 생성 | 성운(우주·보라·파랑 구름·별) | R2 |
| `src/gallery/backdrops/mist.svg` | 생성 | 안개 숲(소나무 줄·안개) | R2 |
| `src/gallery/backdrop.ts` | 수정 | 층 `picture`(리본 뺌), `BackdropPaint.image`, `picture()`·그림 5장(`backdrop.ts:50`~), 처음 값 `picture-aurora`(`:74`), `--backdrop-image` 넣고 빼기(`:131`) | R1, R2, R7 |
| `src/gallery/gallery.css` | 수정 | 토큰 `--backdrop-veil`(`gallery.css:10`, `:59`, 리본 토큰 뺌), 배경 그림 층·덮개·움직임(`:109`~, 리본 규칙 뺌), 견본 그림(`:349`), 동작 줄이기(`:2186`) | R2~R4, R6 |
| `src/gallery/palette.ts` | 수정 | 견본에 `--swatch-image`(`palette.ts:161`) | R6 |
| `tests/unit/backdrop.test.ts` | 수정 | 층 종류·그림 다섯과 파일·처음 값·`default`는 id 아님·테마 묶음 예 | R1, R2, R7 |
| `tests/e2e/backdrop.spec.ts` | 수정 | 목록·처음 값, 다섯 파일과 고르기, 덮개, 단색, 다른 탭·옛 값, 동작 줄이기 | R1~R5, R7 |
| `tests/e2e/palette.spec.ts` | 수정 | 그림 견본 | R6 |
| `docs/STORE.md` | 수정 | 등록 문안의 배경 | — |
| `docs/HANDOFF.md` | 수정 | 배경 항목, 작업 목록, 시험 수, 다음 번호 | — |
| `docs/DECISIONS.md` | 수정 | "배경 그림 (041)"(SVG 크기 약 1.5~2.3KB) | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄, §10 배경 | — |

## 설계와 달라진 점

없음.
