# 004 유튜브 썸네일 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/youtube.ts` | 생성 | 유튜브 URL 파서(영상·재생목록 ID), 썸네일 주소, 대체 그림 너비 기준 | R1~R4 |
| `src/gallery/render.ts` | 수정 | 영상 카드에 지연 로딩 썸네일 이미지, 오류·대체 그림이면 지움 | R4~R6 |
| `src/gallery/gallery.css` | 수정 | 썸네일 영역 겹치기, `object-fit: cover`, 페이드, 움직임 줄이기 | R4, R5 |
| `tests/unit/youtube.test.ts` | 생성 | URL 형식별 파싱·거부·썸네일 주소 시험 | R1~R3 |
| `tests/e2e/png.ts` | 생성 | 시험용 단색 PNG 생성기 | R4, R5 |
| `tests/e2e/youtube.spec.ts` | 생성 | 썸네일 표시·실패·대체 그림·지연 로딩 시험(네트워크 가로채기) | R4~R6 |
| `tests/e2e/cards.spec.ts` | 수정 | XSS 시험의 이미지 검사를 그 카드로 좁힘(유튜브 카드는 이제 이미지가 있을 수 있음) | R8 |

## 설계와 달라진 점

없음.
