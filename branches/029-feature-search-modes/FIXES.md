# 029 FIXES

## ISSUE-001
- 수정: src/gallery/search.ts `decoded`를 `decodeURIComponent`로(예약 문자도 풂, 실패하면 그대로). 단위 시험 "한/글"·"a&b". DESIGN.md R2 문구. 커밋 b5754a8.

## ISSUE-002
- 수정: src/gallery/gallery.ts `showSearchMode`가 고른 쪽만 tabindex 0, `moveSearchMode`가 방향키로 옮겨 고르고 초점 이동. e2e tags.spec.ts 전체 범위 시험에 tabindex·방향키. DESIGN.md R1 문구. 커밋 b5754a8.
