# 044 FIXES

## ISSUE-001
- 수정: 크기·자리를 화면의 상자가 아니라 배치된 값(인라인 `left/top`, `offsetWidth/offsetHeight`)으로 읽고, ResizeObserver는 마지막으로 준 크기와 다를 때(모서리로 바꿀 때)만 기억한다(`src/gallery/folder-window.ts` `current`·`applied`). 움직임이 있는 환경에서 세 번 다시 열어도 같은 자리·크기인지 시험에 더함(`tests/e2e/drag-sort.spec.ts`). 커밋 3684afb.

## ISSUE-002
- 수정: 화면이 작아질 때 여기서 준 크기는 기억하지 않고 `normal`을 그대로 두어, 다시 커지면 창 자신의 크기·자리로 돌아온다. 크게 하기 전 크기도 `normal`이 있으면 그것을 쓴다. DESIGN의 R5와 설계와 이유에 적고, 줄었다 커진 뒤 크기와 기억 값을 시험에 더함. 커밋 3684afb.

## ISSUE-003
- 수정: `readSaved`가 폭·높이 0 이하를 잘못된 값으로 본다. DESIGN R5에 범위를 적고 단위 시험에 더함. 커밋 3684afb.

## ISSUE-004
- 수정: `--shadow-side` 정의를 지우고 `docs/HANDOFF.md`의 세 줄을 044 이후 상태로 고침. 커밋 3684afb.
