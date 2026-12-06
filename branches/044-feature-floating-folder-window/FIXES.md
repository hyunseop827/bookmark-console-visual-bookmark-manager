# 044 FIXES

## ISSUE-001
- 수정: 크기·자리를 화면의 상자가 아니라 배치된 값(인라인 `left/top`, `offsetWidth/offsetHeight`)으로 읽고, ResizeObserver는 마지막으로 준 크기와 다를 때(모서리로 바꿀 때)만 기억한다(`src/gallery/folder-window.ts` `current`·`applied`). 움직임이 있는 환경에서 세 번 다시 열어도 같은 자리·크기인지 시험에 더함(`tests/e2e/drag-sort.spec.ts`). 커밋 3684afb.

## ISSUE-002
- 수정: 화면이 작아질 때 여기서 준 크기는 기억하지 않고 `normal`을 그대로 두어, 다시 커지면 창 자신의 크기·자리로 돌아온다. 크게 하기 전 크기도 `normal`이 있으면 그것을 쓴다. DESIGN의 R5와 설계와 이유에 적고, 줄었다 커진 뒤 크기와 기억 값을 시험에 더함. 커밋 3684afb.

## ISSUE-003
- 수정: `readSaved`가 폭·높이 0 이하를 잘못된 값으로 본다. DESIGN R5에 범위를 적고 단위 시험에 더함. 커밋 3684afb.

## ISSUE-004
- 수정: `--shadow-side` 정의를 지우고 `docs/HANDOFF.md`의 세 줄을 044 이후 상태로 고침. 커밋 3684afb.

## ISSUE-005
- 수정: 크게 할 때 지금 크기를 창 자신의 크기로 삼지 않는다. 창 자신의 자리는 4px 넘게 움직인 끌기와 모서리 크기 조절로만 생기고, 없으면 기억 값은 크게 여부뿐(크게도 아니면 지움)이다. `readSaved`는 자리와 크게 여부를 따로 읽는다(`src/gallery/folder-window.ts` `save`·`toggleMaximized`·`stop`·`readSaved`). DESIGN R5·설계와 이유에 적고, 크게/되돌리기와 움직이지 않은 누르기 뒤 처음 자리·기억 없음을 브라우저 시험에, 자리 없는 크게 읽기를 단위 시험에 더함. 커밋 a0e02be.

## ISSUE-006
- 수정: 코드(4px 이상이면 옮김)에 맞춰 DESIGN 설계와 이유의 두 문구를 "4px 이상"으로 고침(기록 폴더 안 문서만). DESIGN.md를 다시 읽어 두 곳 모두 "4px 이상"이고 코드 `folder-window.ts:154`(`< 4`면 무시)와 맞음을 확인.
