# 038 FIXES

## ISSUE-001

- 수정: `parseShortcuts`가 저장값에 있는 동작의 값이 문자열이 아니면 키 없음(`''`), 없으면 처음 키(`src/gallery/shortcuts.ts`). 단위 시험을 R5대로(`newFolder: 5` → `''`, null·true·{}·[] → `''`). 커밋 7859b13.

## ISSUE-002

- 수정: `docs/PRIVACY.md` 화면 설정에 단축키(한·영). 변경 표·영향 범위에 더함. 커밋 7859b13.

## ISSUE-003

- 수정: `keyName`이 스페이스를 `Space`로 적음(금지 목록도 `Space`). 창·거절 문구에 `Ctrl+Space`로 보임(이제 금지라 거절). 단위 시험 `Space`·`Ctrl+Space`. 커밋 7859b13.

## ISSUE-004

- 수정: `isReserved`가 Ctrl·Alt·Cmd·Shift를 모두 떼고 금지 키인지 봄(Ctrl+Enter, Cmd+Enter, Alt+ArrowLeft, Ctrl+Shift+Tab, Ctrl+Space 금지). 단위·브라우저(Ctrl+Enter 거절 문구) 시험. 설계와 이유에 적음. 커밋 7859b13.

## ISSUE-005

- 수정: `keyName`이 `event.code`가 `KeyA`~`KeyZ`이고 친 글자가 로마자가 아니면 그 로마자로 이름(ㅅ+KeyT → T, Option+K ˚ → Alt+K). 단위 시험, 브라우저 시험(key ㅅ·code KeyT → 팔레트). 설계와 이유·R1에 적음. 커밋 7859b13.
