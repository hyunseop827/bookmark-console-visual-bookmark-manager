# 025 끄는 동안 타일이 비켜서는 순서 바꾸기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/drag.ts | 수정 | 끄는 타일을 빈칸으로 옮기는 `moveSlot`, FLIP 미끄러짐 `slide`(`SLIDE_MS` 180ms, `translate`, 화면 밖·움직임 줄이기 제외), 빈칸 위 판정 `onSlot`, 빈칸 위 놓기는 마지막 자리(`anchor`)로, 놓지 않고 끝나면 처음 자리로(`finish`), 빈칸 모양은 다음 프레임에, `dragenter`도 `dragover`와 같은 처리(`over`), `live`·`redraw` 옵션. 스프링 폴더(`SPRING_DELAY_MS`, `spring`, `springable`, `armSpring`, `drop-spring`) 삭제 | R1~R4, R6, R7, R9 |
| src/gallery/gallery.ts | 수정 | 끌기 옵션 `live`(북마크 순서이고 검색 중 아님), `redraw`(`render`), `spring`·`springable` 삭제 | R1, R6, R9 |
| src/gallery/gallery.css | 수정 | `tile--dragging`을 점선 빈칸 모양으로(내용 숨김, 16:9 점선 판), 스프링 빛남 규칙 삭제 | R1, R9 |
| tests/e2e/drag-sort.spec.ts | 수정 | 틈 시험을 빈칸 위치로, `orderIn`·`dragMove`·`pickUp` 도우미, 빈칸 이동·빈칸 위 놓기·머리글에서 놓으면 되돌림, 패널로 빈칸 이동 후 놓기와 다시 바깥으로 옮기자마자 놓기, 패널→바깥 목록 끝 시험은 빈칸이 들어온 뒤 마지막 줄을 잼, 정렬 중 빈칸 그대로, 폴더 위에 머물러도 안 열림. 스프링 시험 3개 삭제 | R1~R6, R9 |
| docs/DECISIONS.md | 수정 | 024 절의 스프링 줄을 빼고 끄는 동안 빈칸(025) 줄 | - |
| docs/HANDOFF.md | 수정 | 025 상태, 스프링 뺌, 브라우저 시험 수 92 | R8 |

## 설계와 달라진 점

없음.
