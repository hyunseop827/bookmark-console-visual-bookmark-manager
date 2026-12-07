# 051 FIXES

## ISSUE-001
- 수정: 단축키 창이 닫힐 때 포커스가 BODY이거나 숨은 곳에 있으면 `설정` 단추로 준다(`src/gallery/shortcuts-window.ts` close). `palette.spec` "the settings hold…"에 마우스·키보드로 연 뒤 Esc 하면 `#palette-button`에 포커스가 있는지 더함(고치기 전 코드에서 실패). DESIGN R3·설계와 이유에 적음. 커밋 1ba7c11.

## ISSUE-002
- 수정: `docs/HANDOFF.md` 독 설명("옅은 아이콘만")과 기준 날짜(2026-12-07), `dock.ts` 주석을 고침. 커밋 1ba7c11.

## ISSUE-003
- 수정: `.gallery-count`·`.tool-shortcuts` 스타일과 `percent()`(및 그 단위 시험)를 지움. 커밋 1ba7c11.

## ISSUE-004
- 수정: `.tile--dragging`의 배경과 테두리를 지워 빈칸은 점선만 보이게 함(`gallery.css`). DESIGN 설계와 이유에 적음. 커밋 1ba7c11.
