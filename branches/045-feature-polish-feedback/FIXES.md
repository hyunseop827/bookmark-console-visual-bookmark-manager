# 045 FIXES

## ISSUE-001
- 수정: `syncDockTop`이 sticky인 독 대신 같은 곳에서 시작하는 `.home-main`의 위치로 `--dock-top`을 잰다(`src/gallery/gallery.ts` `syncDockTop`, `homeMain`). `home.spec` "in a low window…"에 북마크 60개를 더해 300·600·2000px 스크롤과 맨 위로 돌아온 뒤 높이를 확인(고치기 전 코드에서 실패: 기대 311, 실제 240). DESIGN 설계와 이유에 적음. 커밋 f6f1ac4.

## ISSUE-002
- 수정: `docs/HANDOFF.md` 독 설명을 045 규칙으로 고침. 커밋 f6f1ac4.
