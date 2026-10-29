# 030 FIXES

## ISSUE-001
- 수정: src/gallery/theme.ts `saveTheme`이 고른 값을 `<html data-theme-choice>`에 두고, `readTheme`은 저장소를 쓸 수 없으면 그 값을 읽음(머리·갤러리 두 스크립트가 함께 봄). 시험 theme.spec.ts "without storage, a chosen theme lasts for the page…". DESIGN.md 설계와 이유. 커밋 fbcdbfd.

## ISSUE-002
- 수정: `startTheme` storage 처리기가 key null(저장소 지움)에도 반응. 시험 theme.spec.ts 테마 메뉴 시험에 다른 탭 `localStorage.clear()`. 커밋 fbcdbfd.

## ISSUE-003
- 수정: DESIGN.md 설계와 이유에 "저장된 값이 세 선택이 아니면 시스템 테마" 줄. 커밋 fbcdbfd.

## ISSUE-004
- 수정: tests/e2e/theme.spec.ts 시험 이름을 "with 시스템 테마 (the default) it follows the system…"으로. 커밋 fbcdbfd.

## ISSUE-005
- 수정: src/gallery/theme.ts `readTheme`이 이 페이지에서 고른 값(`data-theme-choice`)을 저장된 값보다 먼저 읽음(쓰기만 실패해도 유지). 다른 탭이 저장하거나 지우면 `startTheme`이 그 표시를 지우고 저장된 값을 따름. 시험 theme.spec.ts "when the choice cannot be saved (storage full)…". DESIGN.md 설계와 이유. 커밋 76e1d16.
