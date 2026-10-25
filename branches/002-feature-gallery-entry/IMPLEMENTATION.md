# 002 갤러리 탭 진입점 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/background/open-gallery.ts` | 생성 | `isGalleryUrl`, `openGallery`(찾기 → 포커스, 실패·없음 → 새 탭, 요청 큐와 새 탭 로드 대기) | R1~R5, R8 |
| `src/background.ts` | 수정 | `action.onClicked`에 `openGallery` 등록 | R1 |
| `src/manifest.json` | 수정 | `commands._execute_action`(기본 키 없음) | R6 |
| `tests/unit/open-gallery.test.ts` | 생성 | 주소 판정, 열기·포커스·실패 흐름, 동시 요청·로드 대기 시험 | R1~R5, R8 |
| `tests/unit/manifest.test.ts` | 수정 | commands 시험 추가 | R6 |
| `tests/e2e/fixtures.ts` | 수정 | `serviceWorker` 픽스처, 소스 모듈을 서비스 워커에 넣는 `installModule` | R7 |
| `tests/e2e/entry.spec.ts` | 생성 | 리스너 등록, 실제 `openGallery`로 새 탭·포커스·동시 요청 | R1, R2, R6, R8 |

## 설계와 달라진 점

없음(ISSUE-001·002 수정 내용은 DESIGN.md에 반영).
