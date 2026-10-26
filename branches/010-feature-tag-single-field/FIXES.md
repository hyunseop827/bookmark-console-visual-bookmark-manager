# 010 FIXES

## ISSUE-001

수정: `src/gallery/tag-editor.ts`의 입력란 aria-label을 "빈 칸에서 Backspace를 두 번 누르면 마지막 태그 삭제, 10개까지"로 바꿈(DESIGN.md R7). 커밋 8388a02.

## ISSUE-002

수정: `src/gallery/tag-editor.ts`의 Backspace 처리에서 `event.repeat`인 누름은 강조만 하고 지우지 않음(DESIGN.md R7, e2e "holding Backspace stops at the chips"). 커밋 8388a02.

## ISSUE-003

수정: `src/gallery/gallery.css`에서 `.card-tags-form-chip`에 `max-width: 100%`, 태그 글자 말줄임, `×` `flex: none`. 칩 `title`에 전체 이름(DESIGN.md R7, e2e "a tag longer than the box"). 커밋 8388a02.

## ISSUE-004

수정: 기록 폴더 안 문서만 고침. `DESIGN.md` R6과 설계와 이유의 "태그 상한"을 "들어가지 못한 태그는 칩이 될 때와 같이 다듬은 모양으로 입력란에 남는다"로 고치고 그 이유(다시 붙일 때 저장될 모양을 보임)를 더함. 구현(E2d·E2e·E2f 결과)과 맞는 것을 다시 읽어 확인.
