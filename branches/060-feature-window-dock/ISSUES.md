# 060 ISSUE

## ISSUE-001 (차단) 독 단추로 색을 바꾸면 포커스가 독에 남지 않음
- 상태: 수정됨
- 관련 R: R5
- 위치: `src/gallery/gallery.ts:1671`·`1684`, `src/gallery/dock.ts:173`
- 기대·실제: 키보드로 독 `색 바꾸기`를 마치면 포커스가 독의 같은 단추(R5). 화살표+Enter, 지금 색에서 Enter, 화살표+Esc, 마우스로 색 고르기 네 경우 모두 BODY.
- 근거: 색 창이 열린 동안 `takeColor`→`showColors`→`render`가 독을 다시 그려(`actions.replaceChildren`) 색 창이 닫힐 때 돌려줄 단추가 문서에서 빠짐. `rememberFocus`(gallery.ts:731)는 그릴 때 포커스가 독에 있을 때만 돌리는데 그때는 색 창 안. 독에 고른 타일일 때도 같음(BODY, 057부터), 창에 대한 R5는 이 작업의 완료 조건. window-dock.spec는 이름 바꾸기만 확인.

## ISSUE-002 (차단) 가운데·오른쪽 단추로 창을 눌러도 창을 고름
- 상태: 수정됨
- 관련 R: R1
- 위치: `DESIGN.md:24`, `src/gallery/dock.ts:300-303`
- 기대·실제: DESIGN "가운데·오른쪽 단추는 고르지 않는다". 갤러리 타일로 독이 `폴더 공부`일 때 앞 창 제목 줄을 가운데 단추로 누르면 `열린 폴더 음악`, 오른쪽 단추로 뒤 창 제목 줄을 눌러도 그 창(음악).
- 근거: 크롬이 누르는 순간 dialog 자체에 포커스를 주고 focusin 길(dock.ts:303)이 바깥에서 들어온 포커스로 보고 `showWindow`. pointerdown의 `event.button === 0`(dock.ts:273)만으로는 막히지 않음. IMPLEMENTATION.md는 "설계와 달라진 점: 없음".

## ISSUE-003 (차단) 앞뒤 공백이 있는 이름을 그대로 두어도 바뀜
- 상태: 수정됨
- 관련 R: R4
- 위치: `src/gallery/gallery.ts:2009`(DESIGN.md:32)
- 기대·실제: "이름이 같거나 비면 바꾸지 않는다"대로 제목 ` 공부 `를 그대로 두고 Enter면 바뀌지 않아야 함. `chrome.bookmarks.update`가 불려 onChanged 1번, 제목이 `공부`.
- 근거: 잘라 낸 새 이름을 자르지 않은 `folder.title`과 비교. 타일 안 이름 바꾸기(inline-edit.ts:85)는 잘라 낸 값끼리 비교.
