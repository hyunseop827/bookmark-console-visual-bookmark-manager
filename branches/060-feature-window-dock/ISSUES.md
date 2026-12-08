# 060 ISSUE

## ISSUE-001 (차단) 독 단추로 색을 바꾸면 포커스가 독에 남지 않음
- 상태: 확인됨
- 관련 R: R5
- 위치: `src/gallery/gallery.ts:1671`·`1684`, `src/gallery/dock.ts:173`
- 기대·실제: 키보드로 독 `색 바꾸기`를 마치면 포커스가 독의 같은 단추(R5). 화살표+Enter, 지금 색에서 Enter, 화살표+Esc, 마우스로 색 고르기 네 경우 모두 BODY.
- 근거: 색 창이 열린 동안 `takeColor`→`showColors`→`render`가 독을 다시 그려(`actions.replaceChildren`) 색 창이 닫힐 때 돌려줄 단추가 문서에서 빠짐. `rememberFocus`(gallery.ts:731)는 그릴 때 포커스가 독에 있을 때만 돌리는데 그때는 색 창 안. 독에 고른 타일일 때도 같음(BODY, 057부터), 창에 대한 R5는 이 작업의 완료 조건. window-dock.spec는 이름 바꾸기만 확인.

## ISSUE-002 (차단) 가운데·오른쪽 단추로 창을 눌러도 창을 고름
- 상태: 확인됨
- 관련 R: R1
- 위치: `DESIGN.md:24`, `src/gallery/dock.ts:300-303`
- 기대·실제: DESIGN "가운데·오른쪽 단추는 고르지 않는다". 갤러리 타일로 독이 `폴더 공부`일 때 앞 창 제목 줄을 가운데 단추로 누르면 `열린 폴더 음악`, 오른쪽 단추로 뒤 창 제목 줄을 눌러도 그 창(음악).
- 근거: 크롬이 누르는 순간 dialog 자체에 포커스를 주고 focusin 길(dock.ts:303)이 바깥에서 들어온 포커스로 보고 `showWindow`. pointerdown의 `event.button === 0`(dock.ts:273)만으로는 막히지 않음. IMPLEMENTATION.md는 "설계와 달라진 점: 없음".

## ISSUE-003 (차단) 앞뒤 공백이 있는 이름을 그대로 두어도 바뀜
- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/gallery.ts:2009`(DESIGN.md:32)
- 기대·실제: "이름이 같거나 비면 바꾸지 않는다"대로 제목 ` 공부 `를 그대로 두고 Enter면 바뀌지 않아야 함. `chrome.bookmarks.update`가 불려 onChanged 1번, 제목이 `공부`.
- 근거: 잘라 낸 새 이름을 자르지 않은 `folder.title`과 비교. 타일 안 이름 바꾸기(inline-edit.ts:85)는 잘라 낸 값끼리 비교.

## ISSUE-004 (권고) 누른 직후 바깥에서 들어온 포커스로 창을 고르지 않음
- 상태: 미해결
- 관련 R: R2
- 위치: `src/gallery/dock.ts:274-276`(`pressing = true; setTimeout(() => (pressing = false));`), `:308`
- 기대·실제: A를 클릭해 고른 직후 포커스가 바깥에서 `공부` 창의 크게 단추로 들어오면 독이 `공부`(R2). 8번 중 6번 독이 `A`로 남고 독 제목이 한 번도 바뀌지 않음.
- 근거: 실패한 실행에서 pointerdown 2242.7ms, focusin(A 링크 → 크게 단추) 2255.4ms, 그 pointerdown의 0ms 타이머 2256.8ms. 타이머 전에 들어온 포커스는 "누르는 동안"으로 버려짐. 크롬은 입력 작업을 타이머보다 먼저 처리해 페이지가 바쁘면 틈이 길어짐. 사람이 누르고 몇 ms 안에 Tab을 하기는 어렵지만 스크립트 포커스·클릭 직후 포커스를 옮기는 e2e는 불안정해질 수 있음. 고칠 방향: 누르기가 끝날 때 풀거나 그 pointerdown이 준 포커스인지 직접 가림.

