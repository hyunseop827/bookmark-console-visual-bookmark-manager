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

## ISSUE-006

- 수정: `keyName`이 `Dead`를 먼저 버리지 않고, 글자 키(`KeyA`~`KeyZ`)의 dead key는 그 로마자로 이름(Option+E → Alt+E, Option+N → Alt+N). 글자 키가 아닌 곳의 dead key만 undefined(`src/gallery/shortcuts.ts`). 단위 시험. DESIGN 설계와 이유에 적음. 커밋 4295ef4.

## ISSUE-007

- 수정: 글자 키를 로마자로 바꾸는 것은 다른 문자의 글자(`\p{L}`, 로마자 아님)이거나 Option/Alt 조합이거나 dead key일 때만. 기호는 친 글자대로(AZERTY `?`·`,`, Dvorak `;`·`'`). 단위 시험. DESIGN 설계와 이유의 부딪히던 문장을 하나로 고침. 커밋 4295ef4.

## ISSUE-008

- 수정: `isKeyName`을 더해 `parseShortcuts`가 `keyName`이 만들 수 있는 이름 꼴만 받음(아니면 그 동작 키 없음): `' '`·`t`·`ctrl+enter`·`Ctrl+k`·`Shift+T`·`Alt+Ctrl+K`는 키 없음. 단위 시험. 커밋 4295ef4.

## ISSUE-009

- 수정: `keyName`과 `isKeyName`이 같은 이름 꼴을 씀(`NAMED_KEY` 이름 있는 키 꼴, `NOT_KEYS`). `keyName`은 이름 있는 키 꼴이면 그대로(Shift 붙음), 아니면 친 글자를 대문자로(Shift 없음); `isKeyName`은 같은 규칙으로 받음(여러 코드포인트·길이가 바뀌는 대문자 포함). 단위 시험: 여러 누름(क्ष·Shift+क्ष·KeyX क्ष·և·ß·Shift+ß·Option dead·ㅅ 등)의 이름이 `parseShortcuts`를 거쳐도 그대로(금지 키 빼고). 커밋 a31f48d.

## ISSUE-010

- 수정: `keyName`이 빈칸 문자 모두(줄바꿈 없는 공백 포함)를 `Space`로 적어 Option+Space는 `Alt+Space`(금지). 단위 시험. 커밋 a31f48d.

## ISSUE-011

- 수정: `isKeyName`이 수식키·Dead·Process·Unidentified 이름과 빈칸이 든 이름을 받지 않음(`Alt`·`Shift`·`Control`·`Meta`·`Dead`·`Process`·`Unidentified`·`Ctrl+Shift`·`Ctrl+Alt` → 키 없음). `Hello`처럼 꼴만 맞는 이름은 키보드 키 이름 전체 목록을 두지 않아 남지만, 어떤 누름과도 맞지 않아 동작하지 않는다고 DESIGN 설계와 이유에 적음. 커밋 a31f48d.

## ISSUE-012

- 반박: 설계는 "빈칸 문자"(유니코드 공백 문자, `\s`)를 `Space`로 본다. ZWNJ·ZWJ·ZWSP는 유니코드상 공백 문자가 아니라 서식 문자다(일반 범주 Cf). 이것을 스페이스 키로 내는 자판(페르시아 자판 Shift+Space)은 드물다. 그 경우에도 이 확장의 단축키 하나를 그 키로 정하는 것은 사용자가 창에서 직접 한 선택이고, 지울 수 있다. 그래서 막지 않는다. 설계와 이유에 "폭 없는 문자는 글자로 다룬다"고 적어 문서와 동작을 맞췄다(기록 폴더 안 문서만 고침). 권고의 반박이므로 철회로 받아들임.

## ISSUE-013

- 반박: 이름 만들기(`keyName`)와 다시 읽기(`isKeyName`)를 이름 꼴 규칙 하나로 맞춘 것이 ISSUE-009의 수정이다. 대문자로 바꾼 글자가 이름 있는 키 꼴이 되면(ß → SS) 그 꼴로 다루는 것이 그 규칙의 결과이고, 그렇게 정한 키는 다시 읽어도 그대로 남는다(R5). Shift+ß는 실제 자판에서 보통 `?`를 내므로 드물다. DESIGN의 부딪히던 문장("글자 아닌 키에만")을 "이름 있는 키 꼴에만"으로 고쳐 동작과 맞췄다(기록 폴더 안 문서만 고침). 권고의 반박이므로 철회로 받아들임.
