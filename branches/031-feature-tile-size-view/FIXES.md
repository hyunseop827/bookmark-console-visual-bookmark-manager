# 031 FIXES

## ISSUE-001
- 수정: src/gallery/gallery.css 좁은 창(720px 이하) 규칙을 `.cards, [data-view] .cards`로 해 모든 보기에 160px. 시험 views.spec.ts 600px 창에서 세 크기 `--tile-min` 160px. DESIGN.md 설계와 이유. 커밋 2ead7bd.

## ISSUE-002
- 수정: 목록 줄 끝에 버튼 자리(`[data-view='list'] .card-link` padding-right 148px), 태그는 줄어들 수 있게. 시험 views.spec.ts 태그 5개와 버튼이 겹치지 않음. DESIGN.md 설계와 이유. 커밋 2ead7bd.

## ISSUE-003
- 수정: src/gallery/gallery.css 목록 `grid-template-columns: minmax(0, 1fr)`, `.card-link`·`.card-body`·`.card-meta` min-width 0(태그가 줄을 밀지 않고 잘림), 720px 이하에서 목록 그림 80px·편집란 위치. 시험 views.spec.ts 600·400px 창에서 태그 9개 줄이 목록 폭 안. DESIGN.md 설계와 이유. 커밋 669b2d1.
