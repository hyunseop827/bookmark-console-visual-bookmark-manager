# 045 ISSUES

## ISSUE-001 (차단) 스크롤 뒤 독 높이가 줄고 돌아오지 않음
- 상태: 확인됨
- 관련 R: R3, R7
- 위치: `src/gallery/gallery.ts` 572~575(`syncDockTop`), 1561~1567(body와 머리글 ResizeObserver, resize). `src/gallery/gallery.css` 846~857(`.dock`은 `position: sticky; top: 16px`)
- 기대: 독 높이는 독이 페이지에서 시작하는 위치(약 185px)로 정하고 스크롤해도 바뀌지 않음.
- 실제: 독이 sticky라 스크롤 중 `getBoundingClientRect().top`이 16이고 `16 + scrollY`가 `--dock-top`이 됨. `content-visibility: auto` 타일이 스크롤 중 그려지며 body 크기가 바뀌어 ResizeObserver가 잘못된 값을 넣음(검색 중 크기 변화, 창 크기 변경도). 북마크 30개에서도 300px 스크롤하면 471 → 340, 600px이면 240, 맨 위로 돌아와도 240으로 남음. main에서는 `min(620px, 100vh − 32px)`로 스크롤과 무관했으므로 042 동작이 깨짐.
- 근거: R3 경계 값(120개 1280×720 맨 위 471, 스크롤 2000 → 240, `--dock-top` 2016px 등). `home.spec` "in a low window…"는 북마크 4개라 못 잡음.

## ISSUE-002 (권고) HANDOFF의 독 크기 설명이 옛 값
- 상태: 확인됨
- 관련 R: 없음
- 위치: `docs/HANDOFF.md` 8행
- 기대: 045의 독 높이 규칙(DECISIONS 045 절)과 맞는 설명.
- 실제: "오른쪽 독(042부터 340×620 고정)".
- 근거: 문서 대조.
