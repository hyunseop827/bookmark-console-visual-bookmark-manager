# 015 ISSUE

## ISSUE-001 (권고) 핸드오프가 015 병합을 미리 적음
상태: 철회
관련 R: 없음(문서)
위치: `docs/HANDOFF.md:1-3`
기대·실제: 대상 커밋 시점에 "작업 001~015는 main에 병합·push됨", "진행 중인 작업 브랜치 없음"이라고 적혀 있으나, 이 커밋은 아직 main에 병합되지 않은 feature/015-folder-icon에 있다. 병합 뒤에는 맞게 된다.
근거: 대상 커밋 1a96035의 `docs/HANDOFF.md`.

## ISSUE-002 (권고) 보이지 않는 글자만 남은 이름에 아이콘과 공백이 저장됨
상태: 확인됨
관련 R: R8
위치: `src/gallery/folder-icon.ts` `joinFolderIcon`
기대·실제: 아이콘이 있는 폴더 이름을 ZWSP 같은 보이지 않는 글자만으로 바꾸면 `🎵 ​`가 저장되고 타일에는 `이름 없는 폴더`로 보인다. R8 "빈 이름이면 이모지만"으로 보면 `🎵`.
근거: `joinFolderIcon(🎵, '​')` → `"🎵 ​"`. `joinFolderIcon`은 `\s`만 빼고, `inline-edit.ts:81`의 `trim()`도 ZWSP를 빼지 않는다.

## ISSUE-003 (권고) 글자 모양 지정(U+FE0E)이 붙은 이모지도 아이콘이 됨
상태: 확인됨
관련 R: R1
위치: `src/gallery/folder-icon.ts` `EMOJI_LOOK`
기대·실제: `🎵︎ 음악`처럼 U+FE0E가 붙은 이모지도 아이콘이 된다. 글자로 그려 달라는 지정이라 R1의 "글자로 그려지는 기호"에 가깝다.
근거: `splitFolderIcon('🎵︎ 음악')` → 아이콘 `🎵︎`. 설계 규칙(기본이 이모지 모양이면 이모지)에는 맞고 요청이 정하지 않은 입력이라 권고.

## ISSUE-004 (차단) 판 안의 빈 곳을 누르면 판이 닫힘
상태: 확인됨
관련 R: R6
위치: `src/gallery/inline-edit.ts:38`, `src/gallery/icon-picker.ts`
기대·실제: 판 안을 눌러도 닫히지 않아야 한다(R6이 닫는다고 정한 것은 판 밖 누름뿐이고, 설계는 판 안의 누름을 막지 않는 이유를 탭·칸·입력 칸을 쓰기 위해서라고만 적음). 실제로는 버튼·입력 칸이 아닌 판 안의 요소(격자 칸 사이 틈, 탭 줄 아래 여백, 경고 문구)를 누르면 바꾸지 않고 닫힌다.
근거: 이 요소들이 `field.contains`에 들어 mousedown 기본 동작이 막히지 않아 포커스가 body로 가고 focusout으로 닫힌다. 이전 코드(`target !== field`)라면 막혔을 누름. 요청·설계에 없는, 쓰는 쪽에 보이는 동작(예: 잘못 입력한 뒤 경고 문구를 누르면 닫힘).

## ISSUE-005 (권고) 보이지 않는 글자만 넣고 Enter를 누르면 경고가 나옴
상태: 확인됨
관련 R: R11
위치: `src/gallery/icon-picker.ts` submit 처리(`input.value.trim() === ''`)
기대·실제: ZWSP만 넣고 Enter를 누르면 경고가 보이고, 공백만이면 아무 일도 없다. 빈 칸 판정은 `trim()`, 이모지 판정은 `typedIcon`의 `trimBlank`라 어긋난다.
근거: R11은 앞뒤 공백·보이지 않는 글자를 뺀 값을 기준으로 한다. "빈 칸"을 글자 그대로 빈 입력란으로 읽으면 경고도 틀리지 않아 권고.

## ISSUE-006 (권고) DESIGN.md의 줄 번호 하나가 맞지 않음
상태: 확인됨
관련 R: 없음(문서)
위치: `branches/015-feature-folder-icon/DESIGN.md:50`
기대·실제: 공백 없이 붙은 `🎵음악` 처리를 가리켜야 하나 `folder-icon.ts:70`은 이제 `ICON_CATEGORIES` 안의 분류 정의다.
근거: 목록이 늘어 줄이 밀림. 나머지 참조(`:16`, `:276`, `inline-edit.ts:38`)는 맞음.
