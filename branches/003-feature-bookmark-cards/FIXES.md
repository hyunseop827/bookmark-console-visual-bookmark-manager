# 003 FIXES

## ISSUE-001

- 수정: `src/gallery/bookmarks.ts`에 `opensAsLink`(http·https만 참)를 더하고, `src/gallery/gallery.ts`의 `openWithTabsApi`가 그 밖의 카드 클릭(왼쪽·Enter는 앞으로, 가운데·Ctrl/Cmd는 뒤로)을 가로채 `chrome.tabs.create`로 연다. `tabs.create`가 `chrome://settings/`·`file:///tmp/`·`data:`를 권한 없이 여는 것을 먼저 실제 크롬에서 확인함. 브라우저 시험 `opens browser-internal URLs that a plain link cannot open` 추가. R4·설계 갱신. 커밋 4433779.

## ISSUE-002

- 수정: 메타 줄을 `displayMeta`로 옮기고, DESIGN.md R2와 설계와 이유에 형식(`호스트 · 폴더 / 하위 폴더`, 빈 부분은 구분자와 함께 뺌)을 적음. 단위 시험·브라우저 시험(호스트 없는 `file:` 카드) 추가. 커밋 4433779.

## ISSUE-003

- 수정: `src/gallery/punycode.ts`(RFC 3492 디코더)를 더해 `displayHost`가 `xn--` 라벨을 유니코드로 보여 줌(`한국.kr`). 잘못된 라벨은 그대로. 단위 시험 추가, 설계 갱신. 커밋 4433779.

## ISSUE-004

- 수정: `initialOf`가 대문자로 바꾼 결과가 한 글자가 아니면 원래 글자를 씀(`ß`, `ﬁ`). 단위 시험 추가, 설계 갱신. 커밋 4433779.

## ISSUE-005

- 수정: `trimBlank`(앞뒤 공백과 `\p{Cf}` 서식 문자 제거)를 표시 제목과 첫 글자에 씀. ZWSP만 있는 제목 → 호스트, 첫 글자 `?`. 단위 시험 추가, R3·설계 갱신. 커밋 4433779.

## ISSUE-006

- 수정: `load()`마다 번호를 매겨 늦게 끝난 이전 로드 결과는 그리지 않음(`src/gallery/gallery.ts`의 `loadSeq`). R7·설계 갱신. 커밋 4433779.

## ISSUE-007

- 수정: `hostToUnicode`가 풀린 라벨을 `isShowableLabel`로 검사해, ASCII뿐이거나 제어·서로게이트·미할당·사용자 정의·공백·기본 무시 문자를 담으면 `xn--` 그대로 둠(`xn--a.com`, `xn--ww-.com`). 단위 시험 추가, R2·설계 갱신. 커밋 babf8f5.

## ISSUE-008

- 수정: `trimBlank`가 앞에서는 서식 문자·기본 무시 문자(U+3164 등)·U+2800을, 끝에서는 이형 선택자를 뺀 같은 글자들을 지움(❤️ 모양 유지). U+3164·U+2800·U+FE0F만 있는 제목 → 호스트. 단위 시험 추가, R3·설계 갱신. 커밋 babf8f5.

## ISSUE-009

- 수정: 키릴·그리스·아르메니아·체로키 문자를 쓰는 라벨은 `xn--` 그대로 둠(`xn--pple-43d.com`). 라틴 확장 글자(`bücher.de`)·한글은 그대로 유니코드. 정상 러시아어 도메인도 `xn--`로 보이는 대가는 설계에 적음. 단위 시험 추가. 커밋 babf8f5.

## ISSUE-010

- 수정: `trimBlank`가 끝의 다듬을 구간에서 마지막 태그 글자(U+E0020~E007F)까지는 남김. `England 🏴󠁧󠁢󠁥󠁮󠁧󠁿`·깃발 첫 글자 단위 시험 추가, R3·설계 갱신. 커밋 4df4fbc.

## ISSUE-011

- 수정: 닮은 문자를 막던 방식을 허용 목록으로 바꿈(`isShowableLabel`): 비ASCII가 있고, 결합 부호로 시작하지 않고, 모든 글자가 ASCII 소문자·숫자·`-` 또는 한글·한자·히라가나·가타카나(Script_Extensions)의 문자·부호·숫자이며 기본 무시 문자가 아닐 것. U+2800 라벨(`xn--6ii`)은 허용 문자가 아니어서 그대로. 단위 시험 추가, R2·설계 갱신. 커밋 4df4fbc.

## ISSUE-012

- 수정: ISSUE-011의 허용 목록으로 `ɑpple`·`ıntel`·`ａpple`·`ꓮpple` 모두 `xn--` 그대로. 대가(라틴 확장·러시아어·이모지 도메인도 `xn--`)는 설계에 적음. 커밋 4df4fbc.

## ISSUE-013

- 수정: 결합 부호로 시작하는 라벨은 보여 주지 않음(`xn--lsa6188h`). 단위 시험 추가. 커밋 4df4fbc.

## ISSUE-014

- 수정: 규칙을 "모든 글자가 한글·한자·가나 글자이거나 `-`"로 좁히고(ASCII 글자·숫자·`_`가 섞이면 `xn--` 그대로), DESIGN.md R2 문구를 구현과 같은 말로 고침. `a_한`·`abc한`·`123한` 단위 시험 추가. 커밋 e9d2a22.

## ISSUE-015

- 수정: ASCII가 섞인 라벨은 보여 주지 않아 `g〇〇gle`·`丨ntel`·`aーb`는 `xn--` 그대로. 하이픈·숫자·l과 닮은 〇 一 丨 丶 丿 ー ㅡ ㅣ(조합용 ᅳ ᅵ 포함)는 한자·가나만으로 된 라벨에서만 허용(`一番`·`ラーメン`·`〇〇`은 보이고 `한ー국`·`한一국`·`ㅡㅡ`은 그대로). 단위 시험 추가, 설계 갱신. 커밋 e9d2a22.
