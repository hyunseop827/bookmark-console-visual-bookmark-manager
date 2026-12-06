# 047 FIXES

## ISSUE-001
- 수정: submit에서 친 글을 붙여 입력란을 바꾼 뒤 제안을 다시 그림(`src/gallery/tag-editor.ts` submit 처리). `find-sort.spec`에 Enter로 붙인 뒤 빈 입력란 제안을 더함. 커밋 610f2eb.

## ISSUE-002
- 수정: `#move-filter`를 `type="text"`로 바꿔 Esc가 바로 창을 닫음(`src/gallery/index.html`). DESIGN 설계와 이유에 적고 `find-sort.spec`에 글을 친 채 Esc를 더함. 커밋 610f2eb.

## ISSUE-003
- 수정: 제안에서 카드의 태그를 대소문자 없이 빼고, 대소문자만 다른 태그는 많이 쓴 쪽 하나만 보임(`tag-editor.ts` `drawSuggestions`). `find-sort.spec`에 lofi·Lofi 확인을 더함. 커밋 610f2eb.

## ISSUE-004
- 수정: 친 글 앞의 `#`를 떼고 거름. DESIGN에 적고 `find-sort.spec`에 `#재` 확인을 더함. 커밋 610f2eb.
