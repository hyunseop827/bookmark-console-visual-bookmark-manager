# 042 FIXES

## ISSUE-001

- 수정: Alt는 크롬 기본 동작(내려받기)을 그대로 두기로 하고 R4·설계와 이유·`docs/DECISIONS.md`에서 "바로 연다"에서 Alt를 빼고 "크롬 기본 동작대로 내려받음"으로 적음(Shift는 새 창). 커밋 cb05fd7.

## ISSUE-002

- 수정: `scripts/screenshots.mjs`가 테마를 시스템 색 대신 저장값(`gallery.theme`, 페이지가 그려지기 전)으로 정하고, 태그는 카드를 골라 독의 `태그`로 넣음. `npm run screenshots` → 두 장 저장(라이트 확인). DESIGN 영향 범위·R별 검증 방법과 변경 표에 더함. 커밋 cb05fd7.

## ISSUE-003

- 수정: `gallery.css` 첫 주석, `palette.ts`의 "(a choice here, another tab)", `fixtures.ts`의 "`light`, `dark`"로 고침. 커밋 cb05fd7.

## ISSUE-004

- 수정: 독 높이를 `min(620px, 100vh − 32px)`로, 넘치면 독 안에서 세로 스크롤(`gallery.css` `.dock`). 고른 것과 상관없이 높이는 같음. R1·설계와 이유에 적음. 시험: home.spec "in a low window the dock fits the window…"(1280×560에서 528, 마지막 버튼이 스크롤로 창 안). 커밋 cb05fd7.

## ISSUE-005

- 반박: HANDOFF의 "지금 상태"는 작업마다 한 줄씩 그 작업이 한 일을 적고(번호를 단 이력), 뒤 작업이 바꾼 것은 그 작업의 줄(테마는 `:16`의 "테마(030, 042)")에 적는다. `:27`은 024가 한 일(그때는 크롬 모양 설정을 따름)을 적은 이력이고, 지금의 테마는 `:16`이 042 기준으로 적고 있어 읽는 사람이 헷갈리지 않는다. 권고의 반박이므로 철회로 받아들임.
