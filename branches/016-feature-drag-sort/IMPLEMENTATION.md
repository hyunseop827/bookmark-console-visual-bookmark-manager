# 016 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/drag.ts` | 생성 | 놓는 자리 계산(`placementAt`), 끌기 시작·표시·놓기·끝(`enableDrag`), 끄는 중 알림 | R1, R2, R3, R10 |
| `src/gallery/sort.ts` | 생성 | 정렬 종류(`SORT_ORDERS`, `isSortOrder`)와 정렬(`sortEntries`) | R6, R7, R8 |
| `src/gallery/gallery.ts` | 수정 | 끌 수 있는 타일(`draggableId`), 놓기 판단(`dropPlacement`), 크롬에서 옮기기(`dropTile`), 끄는 동안 다시 그리기 미룸, 정렬 선택·저장·적용(바깥 화면·폴더 창·검색 화면), 섞기 순위 유지 | R1~R10 |
| `src/gallery/render.ts` | 수정 | 타일 `draggable`(바꿀 수 있는 것만), 링크·썸네일은 따로 끌리지 않게 | R1, R4 |
| `src/gallery/index.html` | 수정 | 머리글에 정렬 선택(`#sort`) | R6 |
| `src/gallery/gallery.css` | 수정 | 정렬 선택 모양, 끄는 타일 흐림, 앞·뒤 막대와 안으로 점선 표시 | R3, R6 |
| `tests/unit/sort.test.ts` | 생성 | `sortEntries`(네 정렬, 폴더 먼저, 한국어 이름 순, 같은 값), 정렬 종류, `placementAt` | R1, R2, R7, R10 |
| `tests/e2e/drag-sort.spec.ts` | 생성 | 앞·뒤로 순서 바꾸기, 폴더 안으로·다른 최상위 폴더로·폴더 창 안·경로 단추로 옮기기, 끌 수 없는 경우, 정렬·기억·섞기 유지·검색 화면 정렬, 정렬 중 끌기 | R1~R10 |
| `docs/DECISIONS.md` | 수정 | 끌어서 옮기기와 정렬(016) 규칙 | — |
| `docs/HANDOFF.md` | 수정 | 016 이후 상태, 시험 수, 다음 할 일 | — |

## 설계와 달라진 점

- 시험에서 찾은 두 문제를 고치며 설계에 더했다: 놓을 때 대상 위치를 크롬에서 다시 읽기(바로 전 옮기기가 아직 다시 그려지지 않았을 때 옛 위치로 옮김), 끄는 동안 다시 그리기 미루기(끌던 타일이 바뀌어 끌기가 끊김).
