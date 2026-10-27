# 018 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/drag.ts` | 수정 | 타일 밖에 놓을 때 가장 가까운 타일 앞·뒤(`nearestIndex`, `gapPlacement`), 마지막 줄 아래·거절 시 목록 자체(`listTarget`), 목록 놓기 표시, 끄는 동안 가장자리 자동 스크롤(`edgeStep`, `data-drag-scroll`, 대화상자 머리글 제외) | R2, R3, R4, R5 |
| `src/gallery/gallery.ts` | 수정 | 폴더 창을 `show()`로 여는 비모달 패널과 `folder-panel-open`, Esc·바깥 빈 곳 누르기로 닫기, 바깥·패널 목록의 `data-folder-id`, `dropPlacement`의 목록·틈 대상과 정렬 중 폴더 타일 규칙, `dropTile`의 정렬 중 알림·다른 폴더 끝으로 옮기기, 끄는 폴더 자신·하위 폴더의 타일 앞·뒤 거절(ISSUE-001), 입력란 Esc는 패널을 닫지 않음(ISSUE-002) | R1, R2, R3, R4, R7, R8 |
| `src/gallery/gallery.css` | 수정 | 오른쪽 옆 패널(`--panel-width`, 슬라이드 등장), 패널이 열리면 머리글·목록 오른쪽 여백, `body` 세로 flex와 `#cards` 채우기, 목록 `grid-auto-rows: max-content`·`align-content: start`, 목록 놓기 테두리, 배경 흐림 제거 | R1, R2, R4, R6 |
| `src/gallery/index.html` | 수정 | 패널 목록에 `data-drag-scroll` | R5 |
| `tests/unit/sort.test.ts` | 수정 | `gapPlacement`, `nearestIndex`, `edgeStep` 단위 시험 | R4, R5 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 정렬 중 알림·다른 폴더로 옮기기, 옆 패널 배치·비모달, 패널 ↔ 바깥 넣고 빼기(앞·뒤, 폴더 안, 빈 폴더, 마지막 줄 아래), 틈에 놓기와 끄는 중 표시, 가장자리 자동 스크롤, 끄는 폴더 자신·하위 폴더 패널의 타일 앞·뒤·틈 거절 | R1, R2, R3, R4, R5, R7 |
| `tests/e2e/folders.spec.ts` | 수정 | 북마크 30개 폴더에서 보이는 카드가 눌리지 않음(처음·끝), 검색란 Esc는 패널을 닫지 않음 | R6, R8 |
| `docs/DECISIONS.md` | 수정 | 012 폴더 창·016 끌기·정렬 규칙 갱신, 018 절 추가 | R1~R8 |
| `docs/HANDOFF.md` | 수정 | 018 상태, 시험 수(단위 186, 브라우저 78), 다음 번호 019 | R9 |

## 설계와 달라진 점

- 없음. 구현 중에 정한 세부(정렬 중 폴더 타일은 016대로 어디든 안, 다른 폴더 타일 앞·뒤는 그 폴더 끝, 마지막 줄 아래는 목록 끝)는 `DESIGN.md`에 반영했다.
- R8의 Esc 기존 시험(이름·태그 편집 중 Esc, 이름 창 Esc는 그것만 닫음)과 바깥 빈 곳 누르기 닫기 시험(`tests/e2e/folders.spec.ts`의 `page.mouse.click(4, 4)`)은 바꾸지 않고 그대로 통과한다.
