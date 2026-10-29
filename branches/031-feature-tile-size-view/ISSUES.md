# 031 ISSUES

## ISSUE-001 (차단) 좁은 창의 타일 폭이 설계와 다름
- 상태: 수정됨
- 관련 R: R2
- 위치: src/gallery/gallery.css:1297-1299, 1312-1314, 1446
- 기대·실제: 720px 이하에서 `--tile-min` 160px이어야 하나 미디어 쿼리 `.cards`(0,1,0)가 `[data-view] .cards`(0,2,0)에 져서 168·300px. 600px에서 큰 타일 1열.
- 근거: 기록 문서와 실제가 다름.

## ISSUE-002 (권고) 목록 줄에 올리면 버튼이 태그를 가림
- 상태: 수정됨
- 관련 R: R3
- 위치: src/gallery/gallery.css:1397-1411
- 기대·실제: 겹치지 않아야 하나 버튼 막대가 태그 위에 덮임.
- 근거: `.card-tags` flex none, `.card-actions` absolute right 14px.
