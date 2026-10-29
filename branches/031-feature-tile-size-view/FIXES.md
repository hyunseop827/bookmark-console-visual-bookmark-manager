# 031 FIXES

## ISSUE-001
- 수정: src/gallery/gallery.css 좁은 창(720px 이하) 규칙을 `.cards, [data-view] .cards`로 해 모든 보기에 160px. 시험 views.spec.ts 600px 창에서 세 크기 `--tile-min` 160px. DESIGN.md 설계와 이유. 커밋 2ead7bd.

## ISSUE-002
- 수정: 목록 줄 끝에 버튼 자리(`[data-view='list'] .card-link` padding-right 148px), 태그는 줄어들 수 있게. 시험 views.spec.ts 태그 5개와 버튼이 겹치지 않음. DESIGN.md 설계와 이유. 커밋 2ead7bd.
