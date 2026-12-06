# 050 FIXES

## ISSUE-001
- 수정: 휠 칩의 높이를 38px·줄 높이 20px로 고정(`src/gallery/gallery.css` `.tag-wheel-window .tag-chip`). `home.spec` "the tag wheel keeps its width…"에 이모지 태그를 넣고 화살표 x·y와 레일 높이를 넘길 때마다 비교(고치기 전 코드에서 실패). DESIGN R3·설계와 이유에 적음. 커밋 03e500d.

## ISSUE-002
- 수정: 키 안내는 누르기가 아래로 통과(`pointer-events: none`)하므로 그 자리를 누르면 배경을 누른 것으로 본다고 R4·설계와 이유를 고치고, 맞지 않던 선택자 `.key-legend`를 `dock.ts`에서 지움(동작은 그대로). `home.spec` "a press on the background…"에 키 안내 자리 누르기를 더함. 커밋 03e500d.

## ISSUE-003
- 수정: 720px 이하 칩 폭 최소를 56px에서 40px로(`gallery.css`). `home.spec`에 300px 창에서 넘치지 않는지 더함. DESIGN에 적음. 커밋 03e500d.
