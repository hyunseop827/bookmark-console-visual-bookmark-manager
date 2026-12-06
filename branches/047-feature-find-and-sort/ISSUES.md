# 047 ISSUES

## ISSUE-001 (차단) Enter로 친 글을 붙인 뒤 입력란이 비어도 제안이 안 보이고, ↑↓ 뒤 Enter를 누르면 편집기가 닫힘
- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/tag-editor.ts:254-261`(submit 처리), `:139`(setTags 안의 drawSuggestions)
- 기대: 입력란이 비면 많이 쓴 태그(`#힙합`)가 보이고 ↑↓ 뒤 Enter로 붙음.
- 실제: "new" 입력 후 Enter → 값 "", 칩 ["#new"], 제안 [], 줄 숨김. 이어 ↓ Enter → 편집기가 닫힘. 스페이스로 붙이면("zz ") ["#힙합"]이 보임.
- 근거: setTags가 drawSuggestions를 부를 때 입력란에 아직 "new"가 남아 있고, `:261`에서 값을 지우며 다시 그리지 않음.

## ISSUE-002 (차단) 옮기기 창에서 글을 친 채 Esc를 처음 누르면 창이 닫히지 않고 글만 지워짐
- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/index.html:148`(`#move-filter` `type="search"`), `src/gallery/gallery.ts:1407`의 `onKey`(Escape 처리 없음)
- 기대: R4는 Esc를 취소와 같이 적었고 "첫 Esc는 글 지우기"는 요청·설계에 없음.
- 실제: "공" 입력 후 Esc → 창이 남음, 두 번째 Esc → 닫힘. 옮겨지지는 않음.
- 근거: 이 작업이 새로 만든 쓰는 쪽에 보이는 동작인데 설계와 이유에 없음.

## ISSUE-003 (권고) 대소문자만 다른 태그를 이미 붙은 태그로 빼지 않음
- 상태: 확인됨
- 관련 R: R6
- 위치: `tag-editor.ts:178`(`!tags.includes(tag)`)
- 기대·실제: `Lofi`가 붙은 카드에 `#lofi`가 제안되고, 누르면 `uniqueTags`가 버려 친 글만 지워짐. 빈 입력란에 `#lofi`와 `#Lofi`가 함께 보임.
- 근거: 프로젝트는 태그를 대소문자 없이 같게 봄(`metadata-store.ts:74-82`). 요청 11은 비슷한 태그가 느는 것을 막는 것.

## ISSUE-004 (권고) `#`를 앞에 붙여 치면 제안이 없음
- 상태: 확인됨
- 관련 R: R6
- 위치: `tag-editor.ts`(제안 거르기)
- 기대·실제: "#roc"를 치면 제안이 없으나 편집기는 `#rock`을 태그 `rock`으로 받음(`tags.ts:18` tagOfWord). 요청·설계가 정하지 않음.
- 근거: 경계 값.

## ISSUE-005 (차단) 대소문자만 다른 태그를 하나로 합쳐 보이면서 순서는 철자별 개수로 정함
- 상태: 확인됨
- 관련 R: R6(ISSUE-003의 수정)
- 위치: `src/gallery/tag-editor.ts:178-185`(pool에서 대소문자 중복 빼기), `src/gallery/gallery.ts:703-711` `tagCounts`(철자별로 셈), `:1262`(`suggestions`)
- 기대: 대소문자 없이 같은 태그로 보고 하나만 제안하며 R6 "많이 쓴 순"이면, lofi 2 + Lofi 2 = 4번 쓴 lofi가 3번 쓴 jazz보다 앞.
- 실제: ["#jazz","#lofi"].
- 근거: 경계 값 3. `tagCounts`가 철자별로 세고 편집기는 앞선 철자 하나만 남겨, 합친 태그가 철자 하나의 개수로 놓임. 레일의 철자별 개수는 main의 동작이라 범위 밖.
