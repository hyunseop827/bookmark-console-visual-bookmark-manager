# 050 ISSUES

## ISSUE-001 (차단) 이모지 태그가 들어오면 휠을 돌릴 때 ‹ › 버튼과 그 아래가 위아래로 5px 움직임
- 상태: 확인됨
- 관련 R: R3(요청 5)
- 위치: `src/gallery/gallery.css:737-760`(`.tag-wheel-window`는 `align-items: flex-end`, 칩 높이 고정 없음)
- 기대: R3 "휠을 돌려도 ‹ › 버튼의 자리가 바뀌지 않는다", 요청도 레이어만 움직이는 고정 레이아웃.
- 실제: 이모지 태그가 보이는 4개 안에 있느냐에 따라 버튼 y 113↔108, 레일 높이 61↔56, 구역 제목·타일 시작 y 171↔166. 한글·영문만 있으면 그대로.
- 근거: 경계 시험 edge2 넘김별 측정. 저장소 시험은 x만 비교.

## ISSUE-002 (차단) 키 안내를 눌러도 고른 것이 풀림. R4와 설계는 키 안내를 배경에서 뺀다고 적음
- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/dock.ts:217-229`(선택자의 `.key-legend`), `src/gallery/gallery.css:1204`(`.key-legend { pointer-events: none }`)
- 기대: R4의 배경은 "키 안내가 아닌 곳"이므로 키 안내를 누르면 그대로.
- 실제: 클릭이 아래로 통과해 target이 `MAIN#cards`나 `.home`이 되어 선택자의 `.key-legend`가 맞지 않음. 키 안내 첫 항목 글자(404,867 근처)를 누르면 풀림.
- 근거: `elementFromPoint`와 누른 뒤 `.tile--selected` 개수. 코드를 바꾸거나 R4·설계에서 키 안내를 빼는 것 중 하나.

## ISSUE-003 (권고) 300~340px 창에서 태그 휠이 화면 밖으로 나감
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/gallery.css:184-192`(`clamp(56px, …, 112px)`)
- 기대: 설계의 "좁은 창에서 줄인다"는 화면을 넘지 않게 하려는 뜻(최소 56px 아래는 정하지 않음).
- 실제: 300px 창 scrollWidth 342(`.tag-wheel`, `.tag-wheel-turn` 오른쪽 끝 342, 칩 306), 340px도 2px 넘침, 360px 이상은 괜찮음.
- 근거: 경계 값.

## ISSUE-004 (권고) 고른 태그 칩의 밑줄 빛이 잘림
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/gallery.css:751`(`.tag-wheel-window .tag-chip`의 `overflow: hidden`), 영향 규칙 `:829-832`(`.tag-chip[aria-pressed='true']::after { box-shadow: 0 0 12px var(--ring-glow) }`)
- 기대: 040의 "눌린 것은 빛나는 밑줄" 모양이 레일 카테고리와 같게 남음.
- 실제: `overflow: hidden`이 `::after`의 box-shadow를 칩 박스 밖에서 잘라 휠 칩의 빛이 아래·옆에서 잘림.
- 근거: CSS 읽기(픽셀 측정 안 함). 이름 말줄임은 `.tag-chip-name`이 따로 맡음.
