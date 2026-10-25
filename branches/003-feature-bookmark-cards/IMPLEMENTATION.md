# 003 북마크 카드 렌더링 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/manifest.json` | 수정 | `permissions: ["bookmarks"]` | R9 |
| `src/gallery/bookmarks.ts` | 생성 | 트리 평탄화, 표시용 호스트·제목, 북마클릿 판정 | R1, R3, R4 |
| `src/gallery/fallback-art.ts` | 생성 | 첫 글자(`Intl.Segmenter`), 호스트 해시 색상 | R2, R3 |
| `src/gallery/render.ts` | 생성 | 카드 요소 만들기(`textContent`), 빈 목록 메시지 | R2, R4, R5, R6 |
| `src/gallery/gallery.ts` | 수정 | 로드·그리기·개수 표시, 북마크 이벤트 디바운스 다시 그리기, 가져오기 중 무시 | R1, R7, R8 |
| `src/gallery/index.html` | 수정 | 개수 표시 `#count` | R1 |
| `src/gallery/gallery.css` | 수정 | 카드 그리드, 유리 카드, 16:9 대체 아트, 글로우, `content-visibility`, 동작 줄이기 | R2, R8 |
| `tests/unit/bookmarks.test.ts` | 생성 | 평탄화·표시 제목·호스트·북마클릿 시험 | R1, R3, R4 |
| `tests/unit/fallback-art.test.ts` | 생성 | 첫 글자·색상 시험 | R2, R3 |
| `tests/unit/manifest.test.ts` | 수정 | 권한이 `bookmarks`뿐인지 | R9 |
| `tests/e2e/cards.spec.ts` | 생성 | 실제 북마크로 카드·빈 상태·실시간 반영·3,000개 시험 | R1, R2, R4~R8 |

## 설계와 달라진 점

없음.
