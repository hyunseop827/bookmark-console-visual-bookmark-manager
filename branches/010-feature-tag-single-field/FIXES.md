# 010 FIXES

## ISSUE-001

수정: `src/gallery/tag-editor.ts`의 입력란 aria-label을 "빈 칸에서 Backspace를 두 번 누르면 마지막 태그 삭제, 10개까지"로 바꿈(DESIGN.md R7). 커밋 8388a02.

## ISSUE-002

수정: `src/gallery/tag-editor.ts`의 Backspace 처리에서 `event.repeat`인 누름은 강조만 하고 지우지 않음(DESIGN.md R7, e2e "holding Backspace stops at the chips"). 커밋 8388a02.

## ISSUE-003

수정: `src/gallery/gallery.css`에서 `.card-tags-form-chip`에 `max-width: 100%`, 태그 글자 말줄임, `×` `flex: none`. 칩 `title`에 전체 이름(DESIGN.md R7, e2e "a tag longer than the box"). 커밋 8388a02.
