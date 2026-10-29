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
