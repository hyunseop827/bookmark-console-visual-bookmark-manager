# 015 ISSUE

## ISSUE-001 (권고) 핸드오프가 015 병합을 미리 적음
상태: 철회
관련 R: 없음(문서)
위치: `docs/HANDOFF.md:1-3`
기대·실제: 대상 커밋 시점에 "작업 001~015는 main에 병합·push됨", "진행 중인 작업 브랜치 없음"이라고 적혀 있으나, 이 커밋은 아직 main에 병합되지 않은 feature/015-folder-icon에 있다. 병합 뒤에는 맞게 된다.
근거: 대상 커밋 1a96035의 `docs/HANDOFF.md`.

## ISSUE-002 (권고) 보이지 않는 글자만 남은 이름에 아이콘과 공백이 저장됨
상태: 수정됨
관련 R: R8
위치: `src/gallery/folder-icon.ts` `joinFolderIcon`
기대·실제: 아이콘이 있는 폴더 이름을 ZWSP 같은 보이지 않는 글자만으로 바꾸면 `🎵 ​`가 저장되고 타일에는 `이름 없는 폴더`로 보인다. R8 "빈 이름이면 이모지만"으로 보면 `🎵`.
근거: `joinFolderIcon(🎵, '​')` → `"🎵 ​"`. `joinFolderIcon`은 `\s`만 빼고, `inline-edit.ts:81`의 `trim()`도 ZWSP를 빼지 않는다.

## ISSUE-003 (권고) 글자 모양 지정(U+FE0E)이 붙은 이모지도 아이콘이 됨
상태: 수정됨
관련 R: R1
위치: `src/gallery/folder-icon.ts` `EMOJI_LOOK`
기대·실제: `🎵︎ 음악`처럼 U+FE0E가 붙은 이모지도 아이콘이 된다. 글자로 그려 달라는 지정이라 R1의 "글자로 그려지는 기호"에 가깝다.
근거: `splitFolderIcon('🎵︎ 음악')` → 아이콘 `🎵︎`. 설계 규칙(기본이 이모지 모양이면 이모지)에는 맞고 요청이 정하지 않은 입력이라 권고.
