# 075 ISSUES

## ISSUE-001 (차단) 이번 변경으로 브라우저 시험이 실패

- 상태: 확인됨
- 관련 R: R9. R2의 설계와 053 규칙이 부딪힌 결과
- 위치: `tests/e2e/language.spec.ts:81`, 원인은 `src/gallery/palette.ts:217`과 `src/_locales/ko/messages.json:3`
- 기대·실제: 기대는 영어 갤러리에서 한글이 `['언어','한국어']`뿐(053부터 있던 시험). 실제는 `"북마크 콘솔"`이 더 보여 실패. 이 시험만 다시 돌려도 똑같이 실패해 어쩌다 난 실패가 아님.
- 근거: main의 ko `appName`은 `Bookmark Tile Gallery`로 한글이 없었음(diff). 075가 ko 이름을 한글로 바꾸고, R2가 이름 칸을 "갤러리 언어를 바꿔도 같다"고 정해 영어 페이지에 한글이 생김. DESIGN은 053의 "영어 화면에 한글 없음" 규칙을 다루지 않았고, 시험도 고치지 않음. `docs/HANDOFF.md:48`의 "npm run check(… 브라우저 253개) 통과" 기록도 이 커밋과 맞지 않음. 고치는 방향은 시험의 허용 목록에 크롬이 보이는 이름을 더하고 이유를 적거나, 이름 칸 동작을 바꾸는 것 둘 중 하나로 보임.

## ISSUE-002 (차단) 캡처하고 4초 뒤 툴바 툴팁이 옛 이름으로 돌아감

- 상태: 확인됨
- 관련 R: R1(툴바 글)과 이름 바꾸기 요청
- 위치: `src/gallery/messages.ts:406`(`'action.title'`가 여전히 `북마크 갤러리 열기`/`Open Bookmark Gallery`), `src/background/capture.ts:99-100`
- 기대·실제: 기대는 배지 시간이 지나면 툴바 버튼의 원래 툴팁인 manifest `default_title`로 돌아감(capture.ts:99 주석, DECISIONS:173). 이제 그 값은 `북마크 콘솔 열기`. 실제(dist를 올린 Chromium에서 실행)는 캡처 전 `북마크 콘솔 열기`, 캡처 직후 `북마크 썸네일로 저장했습니다.`, 4.6초 뒤 `북마크 갤러리 열기`.
- 근거: 053(1f03b21)부터 messages.ts의 `action.title`은 `_locales`의 `actionTitle`과 같은 값을 따로 들고 있었음. 075는 `_locales`만 바꿈. `tests/e2e/capture.spec.ts:138`이 옛 값을 기대하고 있어서 시험이 이 문제를 잡지 못함. `tests/e2e/shortcuts.spec.ts:153`의 가짜 description에도 옛 글이 남아 있음(확인 대상은 아니라 무해).

## ISSUE-003 (권고) 갤러리 탭 제목과 h1이 북마크 갤러리/Bookmark Gallery 그대로

- 상태: 확인됨
- 관련 R: 요청, R2
- 위치: `src/gallery/messages.ts:9`(`app.title`), `src/gallery/index.html:7`, `:16`
- 기대·실제: 이번 변경이 바꾼 동작은 아니지만, 그대로 둔 이유가 DESIGN에 없음. 바꿀지, 아니면 이유를 적을지 정하면 좋겠음. 시험 smoke.spec:8-9, entry.spec:27, language.spec:57, top-bar.spec:362가 이 값을 확인함.
- 근거: DECISIONS:491은 `Bookmark Gallery`를 "같은 이름의 확장이 있어" 후보에서 뺐는데, 탭 제목은 그 이름임.

## ISSUE-004 (권고) HANDOFF 머리 문장이 맞지 않음

- 상태: 확인됨
- 관련 R: R8
- 위치: `docs/HANDOFF.md:3`
- 기대·실제: 기대는 범위를 `001~075`로 올리고 날짜도 바꾸는 것. 실제는 `2026-12-12 기준. 작업 001~074는 main에 병합·push됨(…, 075)`. 075를 목록에 넣었는데 범위와 날짜는 그대로.
- 근거: 074 커밋 c80b77c는 같은 줄의 범위를 `001~073`에서 `001~074`로 올림.

## ISSUE-005 (권고) 스토어 개인정보 문장이 실제보다 넓게 말함

- 상태: 확인됨
- 관련 R: R5
- 위치: `docs/STORE.md:44`(영어), `:61`(한국어)
- 기대·실제: 실제 문장은 "Tags, thumbnails and folder styles move between your computers only through … Chrome sync". 사진 썸네일과 캡처 화면은 동기화되지 않고, 백업 파일로도 옮겨짐.
- 근거: 사진 썸네일과 캡처 화면은 이 PC의 IndexedDB에만 있음(PRIVACY.md 표). 같은 설명의 백업 항목은 "import it on another computer"라고 해서 동기화 말고 다른 길로도 옮겨짐. 이 문장은 075에서 새로 씀(전에는 "태그와 설정은").
- 2차 리뷰(ffaf9f3): 사진·캡처 부분은 맞게 고쳐짐(`capture.ts:3-5`, `backup.ts:1-12`). 남은 것은 근거의 둘째 점이다. `docs/STORE.md:44`(영어)·`:61`(한국어)의 "Tags, thumbnails set by address or text, and folder styles move between your computers only through your Google account's Chrome sync." / "…크롬 동기화로만 PC 간에 옮겨집니다."가, 같은 설명의 백업 항목(:40 "import it on another computer", :57 "다른 PC에서 가져올 수 있습니다")과 어긋난다. `backup.ts:1-12`에 따르면 백업 파일에 태그·썸네일·폴더 꾸미기가 들어간다. 기대는 "동기화는 … 크롬 동기화로만" 또는 "are synced … only through"처럼 어긋나지 않게 쓰는 것.

## ISSUE-006 (권고) 데이터 사용의 세 확인 항목이 한국어로만 있음

- 상태: 확인됨
- 관련 R: R5
- 위치: `docs/STORE.md:105-108`
- 기대·실제: 이 탭은 영어로 채우라고 권하고 R5도 데이터 사용 영어 답을 들고 있는데, 세 확인 항목에 대시보드의 영어 이름이 없음. 항목 이름(102-103)은 영어가 있음.
- 근거: 위치의 문서 내용.

## ISSUE-007 (권고) 이름을 바꿀 때 함께 바꿀 곳 목록이 이번 수정과 맞지 않음

- 상태: 확인됨
- 관련 R: R5·R8. `PUBLISH_GUIDE.md:7`이 이 목록을 가리킴. ISSUE-002·003과 같은 갈래
- 위치: `docs/STORE.md:5-8`
- 기대·실제: 기대는 이름이 든 곳을 모두 적는 것. `app.title`(`src/gallery/messages.ts:9`: 탭 제목·h1·설정 이름 칸), `src/gallery/index.html:7`·`:16`·`:69`의 처음 글, 툴바 글 `actionTitle`(`_locales`)과 `action.title`(`messages.ts:406`), 1차부터 있던 홍보 타일 글(`scripts/screenshots.mjs`)과 zip 이름(`scripts/package.mjs`). 실제는 `appName`, 환영 제목과 단축키 안내, `STORE.md`와 `PRIVACY.md`만 있음.
- 근거: ISSUE-002·003이 바로 이 목록 밖에 남았던 옛 이름이었음.

## ISSUE-008 (권고) 백업 내보내기 파일 이름에 옛 이름이 남음

- 상태: 확인됨
- 관련 R: R2(이름 바꾸기 요청), ISSUE-003
- 위치: `src/gallery/backup.ts:228`. 시험은 `tests/unit/backup.test.ts:201`, `tests/e2e/backup.spec.ts:162`, 문서는 `docs/DECISIONS.md:462`
- 기대·실제: 기대는 ISSUE-003을 고친 이유(같은 이름의 확장이 있어 뺀 `Bookmark Gallery`)대로라면, 사용자가 받는 파일 이름도 새 이름으로 바꾸거나 그대로 둘 이유를 DESIGN에 적는 것. 실제는 파일 이름이 `bookmark-gallery-backup-<날짜>-<시각>.json`.
- 근거: 이번 diff 밖이고 073부터 있던 것이라 넣을지는 A가 정함. 이 이름은 R2가 찾는 글에 걸리지 않으므로 R2는 참. 파일 형식의 `app: "bookmark-gallery"`(`backup.ts:52`)와 IndexedDB 이름(`photo-store.ts:15`)은 바꾸면 옛 백업과 사진을 못 읽으므로 그대로 두는 것이 맞음.

## ISSUE-009 (권고) FIXES의 ISSUE-005 다시 수정 줄 번호

- 상태: 확인됨
- 관련 R: R5(기록 정확성)
- 위치: `branches/075-feature-bookmark-console/FIXES.md:36`
- 기대·실제: 기대는 a73da28 기준인 `docs/STORE.md:49`·`:66`. 실제는 `:44`·`:61`이고, a73da28에서 그 줄은 방향키 항목. ISSUE-007 수정이 위에 5줄을 더해 밀림.
- 근거: `git show a73da28:docs/STORE.md`. 같은 파일의 ISSUE-008은 b122a23에서 수정 뒤 줄 번호로 고침("231, 228에서 옮겨짐"). 바꾼 파일과 문구 설명은 diff와 맞고 줄 표시만 어긋나 권고로 분류.

## ISSUE-010 (권고) 이름을 바꿀 때 함께 바꿀 곳 목록에 문서 일부가 빠짐

- 상태: 철회
- 관련 R: R5·R8(ISSUE-007 갈래)
- 위치: `docs/STORE.md:5-11`
- 기대·실제: 기대는 이름이 든 문서도 적는 것. 실제 목록의 문서는 "이 문서와 `docs/PRIVACY.md`"뿐이라, `docs/PUBLISH_GUIDE.md:7`(이름)·`:31`(zip 이름)과 `.workflow/PROJECT_CONTEXT.md:5`(제목)·`:213`(이름)·`:258`(실행·검증 명령의 zip 이름)이 빠짐.
- 근거: 3차 리뷰의 새 이름 검색. PUBLISH_GUIDE.md:7은 스스로 이 목록을 가리키면서 이름을 담고 있음. 코드·시험 쪽은 빠짐없이 들어 있음.
