# 027 조금 느린 움직임 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/drag.ts | 수정 | `SLIDE_MS` 180 → 300 | R1 |
| src/gallery/gallery.css | 수정 | 타일 등장 460 → 620ms·간격 26 → 36ms, 떠오름 transform·링 box-shadow 180 → 260ms, 버튼 막대 140 → 200ms, 패널 열림 200 → 300ms | R2, R3 |
| tests/e2e/theme.spec.ts | 수정 | 등장 시간·간격·떠오름 시간 시험 | R2, R3 |
| docs/DECISIONS.md | 수정 | 등장·미끄러짐 시간 | - |
| docs/HANDOFF.md | 수정 | 027 상태, 브라우저 시험 수 88 | - |

## 설계와 달라진 점

없음.
