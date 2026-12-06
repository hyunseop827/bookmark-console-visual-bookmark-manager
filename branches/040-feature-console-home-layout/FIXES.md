# 040 FIXES

## ISSUE-001

- 수정: 독의 폴더 경로를 그 폴더의 부모부터 루트 아래까지 거슬러 올라가 위에서부터 이름을 이어 붙이게 함(북마크바 바로 아래 폴더는 `북마크바`, 그 아래는 `북마크바 › 음악`, 다른 북마크 아래는 `다른 북마크 › …`)(`src/gallery/gallery.ts` `startDock` `describe`). 시험: home.spec 독 시험의 폴더 경로 `북마크바`, "the dock gives a folder inside a folder its whole path"(`북마크바 › 음악`). 커밋 a21cf07.

## ISSUE-002

- 수정: `renderTagBar`가 포커스된 요소의 `data-turn`도 기억해, ‹ ›에 포커스가 있었으면 다시 그린 뒤 같은 버튼에 포커스를 둠(`src/gallery/gallery.ts` `renderTagBar`). 시험: home.spec 태그 휠 시험에 › 누른 뒤 그 버튼에 포커스. 커밋 a21cf07.
