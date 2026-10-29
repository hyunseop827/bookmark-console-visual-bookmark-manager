# 024 FIXES

## ISSUE-001
- 수정: src/gallery/gallery.css의 리터럴 6곳을 `:root` 토큰(`--sheen`, `--sheen-soft`, `--plate-shadow`, `--plate-shadow-strong`, `--shadow-side`, `--warning-text`)으로. 첫 주석과 DESIGN.md R1에 마스크 SVG의 검정은 모양만 준다는 점을 적음. 시험 tests/e2e/theme.spec.ts(라이트·다크 배경색, `color-scheme`). 커밋 4f8c79b.

## ISSUE-002
- 수정: src/gallery/render.ts `markEntrance`가 타일 자신의 `animationend`에 `tile--shown`을 붙이고, gallery.css `.card.tile--shown, .folder-card.tile--shown`은 애니메이션 없음. DESIGN.md R7과 설계와 이유에 적음. 시험 theme.spec.ts "tiles come in once"(reduced motion 끄고, 필터 뒤 애니메이션 0개). 커밋 4f8c79b.

## ISSUE-003
- 수정: DESIGN.md R7을 "25번째부터 같은 지연"으로, render.ts 주석에도 적음(코드는 그대로). 커밋 4f8c79b.

## ISSUE-004
- 수정: `.gallery-tools`에 `flex-wrap: wrap`. 시험 theme.spec.ts "a narrow window has no sideways scrolling"(360px). DESIGN.md 설계와 이유에 적음. 커밋 4f8c79b.

## ISSUE-005
- 반박: docs/HANDOFF.md는 병합 뒤 main에서 읽는 문서라 이 작업과 함께 병합될 때의 상태를 적는다(022·023과 같은 방식, 023 ISSUE-004도 같은 이유로 철회).

## ISSUE-006
- 수정: src/gallery/render.ts `markEntrance`가 등장이 끝난 북마크·폴더 id(`b<id>`, `f<id>`)를 기억해, 같은 페이지에서 다시 만들어진 타일(검색을 푼 뒤의 폴더 타일 등)은 바로 `tile--shown`. 시험 tests/e2e/theme.spec.ts "tiles come in once"에 폴더를 더해 검색 왕복 뒤 타일 애니메이션 0. 커밋 ed98996.

## ISSUE-007
- 수정: body `overflow-x: clip`(gallery.css). 떠오른 타일이 좁은 창 가장자리를 넘어도 가로 스크롤이 생기지 않음. 시험 theme.spec.ts 좁은 창 시험을 360·320px, 움직임 켜고 타일을 올린 상태까지로. 커밋 ed98996.

## ISSUE-008
- 수정: src/gallery/drag.ts에 `springable` 옵션, 거짓인 대상은 기다리지도 빛나지도 않음. src/gallery/gallery.ts는 패널에 이미 열린 폴더를 거짓으로. 시험 drag-sort.spec.ts 첫 스프링 시험 끝에 열린 폴더 위에서 drop-into만 있고 drop-spring 없음. DESIGN.md 설계와 이유에 적음. 커밋 13a3d99.

## ISSUE-009
- 수정: docs/DECISIONS.md "25번째부터 같음". 커밋 13a3d99.
