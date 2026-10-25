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
