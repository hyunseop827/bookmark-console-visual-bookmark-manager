# 055 시계와 독 안의 키 안내 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/index.html` | 수정 | 독 안 맨 아래 `#dock-keys`(이름 `legend.label`) | R1, R2 |
| `src/gallery/shortcuts-window.ts` | 수정 | 키 안내를 `#dock-keys`와 `#key-legend` 두 곳에 그림, 이름을 `.key-legend-label`에 두고 항목 title에 키·이름 전체, 독에서 한 칸에 안 들어가는 항목에 `key-legend-item--wide`(독 폭이 바뀌면 다시 잼, 독이 숨은 동안 바뀌면 다시 보일 때 잼) | R1~R3 |
| `src/gallery/gallery.css` | 수정 | 시계(큰 가는 시간·작은 오전오후·아래 줄 날짜·빛), `설정` 앞 세로 줄, 독 안 키 안내(두 칸·옅은 줄), 긴 항목은 줄 전체·이름 말줄임, 1001px 이상에서 맨 아래 키 안내 숨김, 독 높이 `min(740px, … − 24px)`, 독 내용 스크롤·그림 최소 24px, 높이 820px 이하에서 독 간격 줄임, 키 안내 관련 주석, 시계 묶음·`설정`은 한 줄(줄바꿈 없음, 좁으면 날짜 말줄임), 721px 이상 머리글 한 줄(시계 묶음·`설정`은 줄지 않고 검색 칸만 최소 160px까지), 동기화 경고 줄은 자리가 없으면 아래 줄 | R1~R4, R6 |
| `src/gallery/gallery.ts` | 수정 | 시계를 `formatToParts`로 오전·오후와 숫자로 나눠 언어 순서대로 그림, 폴더 창 영역에 아래 여백(맨 아래 키 안내가 보이면 64, 아니면 16) | R5~R7 |
| `src/gallery/folder-window.ts` | 수정 | `BOTTOM_EDGE`, `maximizedRect`의 아래 여백 인자(기본 `GUIDE_ROOM`), 영역의 `bottom` | R5 |
| `tests/unit/folder-window.test.ts` | 수정 | 아래 여백 64·16 | R5 |
| `tests/e2e/home.spec.ts` | 수정 | 시계 모양·순서·세로 줄·600px에서도 28px 이상, 독 안 키 안내(두 칸·맨 아래·단축키 따라감·900px에서 맨 아래·긴 단축키는 줄 전체·한영 잘림 없음·독이 숨은 동안 바꾼 키도 다시 넓히면 줄 전체), 독 높이 식, 1280×720에서 단추·키 안내가 독 안·화면 안, 키 안내 누르기 | R1~R4, R6, R7 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | `크게` 높이 `800 − 16 − 16` | R5 |
| `tests/e2e/language.spec.ts` | 수정 | 영어 시계 순서(숫자 뒤 AM/PM), 긴 영어 날짜에서 폭별 머리글 배치·날짜가 다 보이는지·동기화 경고 줄과 겹치지 않음(시계 고정) | R6, R7 |
| `docs/DECISIONS.md` | 수정 | "시계와 독 안의 키 안내 (055)" 절(머리글 배치 결정 포함) | — |
| `docs/HANDOFF.md` | 수정 | 055 반영(독 높이·키 안내·시계·알림 자리 글), 다음 번호 056 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 055 | — |

## 설계와 달라진 점

- 독 안 키 안내 이름은 기존 사전 키 `legend.label`(키 안내)을 그대로 써 `messages.ts`는 바꾸지 않음.
