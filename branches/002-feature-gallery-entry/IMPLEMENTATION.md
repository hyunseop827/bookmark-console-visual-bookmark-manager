# 002 갤러리 탭 진입점 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/background/open-gallery.ts` | 생성 | `isGalleryUrl`, `openGallery`(찾기 → 포커스, 실패·없음 → 새 탭) | R1~R5 |
| `src/background.ts` | 수정 | `action.onClicked`에 `openGallery` 등록 | R1 |
| `src/manifest.json` | 수정 | `commands._execute_action`(기본 키 없음) | R6 |
| `tests/unit/open-gallery.test.ts` | 생성 | 주소 판정과 열기·포커스·실패 흐름 시험 | R1~R5 |
| `tests/unit/manifest.test.ts` | 수정 | commands 시험 추가 | R6 |
| `tests/e2e/fixtures.ts` | 수정 | `serviceWorker` 픽스처 추가 | R7 |
| `tests/e2e/entry.spec.ts` | 생성 | 리스너 등록, 실제 API로 찾기·포커스·새 탭 | R1, R2, R6 |

## 설계와 달라진 점

없음.
