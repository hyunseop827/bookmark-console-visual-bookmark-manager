# 017 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/render.ts` | 수정 | 타일 서명(`signatureOf`, 카드를 만들 때 `data-signature`), 키로 찾기, `renderTiles`가 서명이 같은 타일을 다시 쓰고(태그 맞춤, 숨김 풂) 필요한 것만 옮기기·지우기, `renderCards`는 `renderTiles`를 씀 | R1~R6 |
| `tests/e2e/redraw.spec.ts` | 생성 | 북마크 이름 바꾸기·생성·이동·삭제, 폴더 타일 유지·다시 만들기, 폴더 창, 검색 화면 오가기, 2,000개 중 하나 바꾸기 | R1~R5 |
| `docs/DECISIONS.md` | 수정 | 다시 그리기 줄이기(017) 규칙 | — |
| `docs/HANDOFF.md` | 수정 | 017 이후 상태, 시험 수, 다음 할 일 | — |

## 설계와 달라진 점

없음.
