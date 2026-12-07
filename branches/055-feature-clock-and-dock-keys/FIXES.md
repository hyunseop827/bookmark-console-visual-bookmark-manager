# 055 FIXES

## ISSUE-001
- 수정: `src/gallery/gallery.css`에서 720px 이하의 `.home-clock-time { font-size: 26px }`를 지워 어느 폭에서나 34px. DESIGN R6에 "어느 폭에서나"를 더하고, home.spec에 600px에서도 28px 이상인지 확인을 더함. 커밋 47aee05.

## ISSUE-002
- 수정: `src/gallery/shortcuts-window.ts`가 이름을 `.key-legend-label`에 두고 항목 title에 키·이름 전체를 넣음. 독 안에서 항목이 넘치거나 이름이 잘리면 `key-legend-item--wide`로 줄 전체를 쓰게 함(독 폭이 바뀌면 ResizeObserver로 다시 잼). CSS는 그 항목에 `grid-column: 1 / -1`, 이름에 말줄임. DESIGN 설계와 이유·R2·검증 방법에 더하고, home.spec에 긴 단축키 3개(ScrollLock·F11·Shift+Insert)로 한·영 모두 줄 전체와 잘림 없음 확인을 더함. 커밋 47aee05.

## ISSUE-003
- 수정: DESIGN 설계와 이유를 실제대로 바꿈("위의 독 내용(`.dock-item`·`.dock-library`)이 남는 높이를 채워 키 안내가 맨 아래에 놓이고, 둘 사이는 16px(`margin-top`)"). 커밋 47aee05.

## ISSUE-004
- 수정: `docs/HANDOFF.md:8` "메시지는 화면 아래쪽 알림"으로, `gallery.css`의 세 주석(머리 설명·알림·타일 아래 여백)을 독 안 키 안내에 맞춤. 커밋 47aee05.

## ISSUE-005
- 수정: `src/gallery/shortcuts-window.ts`의 `fitDockKeys`가 독 안 키 안내가 숨어 폭이 0이면 잰 폭을 -1로 되돌려, 다시 보일 때(ResizeObserver) 반드시 다시 잼. DESIGN 설계와 이유에 "독이 숨은 좁은 창에서 키가 바뀌면 독이 다시 보일 때 잰다"를 더하고, home.spec에 900px에서 새 폴더 키를 `Ctrl+Alt+Shift+F11`로 바꾼 뒤 1440px로 넓히면 그 항목이 줄 전체이고 이름이 다 보이는지 확인을 더함. 커밋 3180b72.

## ISSUE-006
- 수정: DESIGN R6의 자리 문장을 "721px 이상에서는 검색 칸 오른쪽, 720px 이하에서는 전처럼(main의 배치) 검색 칸이 아래 줄로 내려가 시계 묶음과 `설정`이 위 줄"로 고침(동작은 그대로). 커밋 3180b72.

## ISSUE-007
- 수정: 배치를 고쳐 R6이 언어·날짜와 상관없이 맞게 함. `src/gallery/gallery.css`: `.gallery-tools`와 그 안 `.home-status`를 줄바꿈 없이(최소 폭 0) 두고, 시계 묶음이 모자라면 날짜만 말줄임. 721px 이상은 `.gallery-bar`를 한 줄로 두고 검색 칸이 먼저 줄어듦(최소 160px). DESIGN R6·설계와 이유·검증 방법을 맞추고, language.spec에 영어 `Wednesday, September 30`(시계 고정)으로 1440·760·740·721px(검색 칸 오른쪽 한 줄)과 720·360·320px(`설정`이 시계 옆, 검색 칸 아래 줄), 가로 스크롤 없음, 시간 잘림 없음 시험을 더함. 커밋 6015411.

## ISSUE-008
- 수정: `src/gallery/gallery.css` 721px 이상 규칙에 `.gallery-tools { flex-shrink: 0 }`을 더해 시계 묶음·`설정`은 줄지 않고 검색 칸만 줄어듦. DESIGN 설계와 이유를 맞추고, language.spec에 1440·760·740·721px에서 날짜가 다 보이는지 확인을 더함. 커밋 6bd80ff.

## ISSUE-009
- 수정: `.gallery-tools .home-status`의 `flex-wrap: nowrap`을 지워 동기화 경고 줄이 전처럼 자리가 없으면 시계 아래 줄로 내려감. DESIGN 설계와 이유에 적고, language.spec에 경고 줄을 보이게 한 뒤 1440·721·360px에서 시간·날짜와 겹치지 않고 가로 스크롤이 없는지 확인을 더함. 커밋 6bd80ff.

## ISSUE-010
- 수정: `docs/DECISIONS.md` 055 절에 머리글 배치 결정(721px 이상 한 줄·검색 칸만 최소 160px까지 줄어듦, 720px 이하 검색 칸 아래 줄, 시계·`설정` 한 줄·아주 좁으면 날짜 말줄임, 경고 줄은 아래 줄)을 더함. 커밋 6bd80ff.
