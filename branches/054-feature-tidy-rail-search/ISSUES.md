# 054 ISSUES

## ISSUE-001 (차단) 맨 위로 옮긴 알림이 설계에 없음
- 상태: 수정됨
- 관련 R: R3, R8
- 위치: `src/gallery/gallery.ts:1439`, `src/gallery/messages.ts:140-141`(`move.doneTop`)
- 기대: 요청에 없는 새 안내 글이 DESIGN.md의 설계와 이유(와 R8 목록)에 적혀 있어야 한다.
- 실제: 맨 위로 옮기면 알림이 이전 "‘A’을(를) ‘북마크바’ 폴더로 옮겼습니다."에서 "‘A’을(를) 맨 위로 옮겼습니다." / "Moved “A” to the top level."로 바뀌는데 DESIGN.md에 없다. 설계와 이유는 옮기기 창에서 이름을 `맨 위`로 보인다는 것만, R8 목록은 folder.created·shortcut.newFolder 둘만 적었다. IMPLEMENTATION.md에만 "맨 위로 옮긴 알림"이 있다.
- 근거: 경계 값 e2e에서 실제 글을 확인. 이 알림과 영어 "Top level"을 확인하는 시험은 없다(명령 12 결과 없음).

## ISSUE-002 (권고) 문서에 없어진 검색 범위가 남음
- 상태: 수정됨
- 관련 R: R5, R7
- 위치: `docs/PRIVACY.md:15`("검색 범위"), `:47`("search scope"), `docs/HANDOFF.md:8`("태그 칩은 검색 범위를 바꾸지 않음(045)")
- 기대: 054 뒤로는 검색 범위가 없으니 문서에서도 빠져야 한다.
- 실제: 개인정보처리방침이 여전히 "검색 범위"를 localStorage에 저장하는 화면 설정으로 적는다. 갤러리는 그 값을 읽지도 쓰지도 않는다.
- 근거: 명령 10·13 결과.
