# 075 ISSUES

## ISSUE-001 (차단) 이번 변경으로 브라우저 시험이 실패

- 상태: 미해결
- 관련 R: R9. R2의 설계와 053 규칙이 부딪힌 결과
- 위치: `tests/e2e/language.spec.ts:81`, 원인은 `src/gallery/palette.ts:217`과 `src/_locales/ko/messages.json:3`
- 기대·실제: 기대는 영어 갤러리에서 한글이 `['언어','한국어']`뿐(053부터 있던 시험). 실제는 `"북마크 콘솔"`이 더 보여 실패. 이 시험만 다시 돌려도 똑같이 실패해 어쩌다 난 실패가 아님.
- 근거: main의 ko `appName`은 `Bookmark Tile Gallery`로 한글이 없었음(diff). 075가 ko 이름을 한글로 바꾸고, R2가 이름 칸을 "갤러리 언어를 바꿔도 같다"고 정해 영어 페이지에 한글이 생김. DESIGN은 053의 "영어 화면에 한글 없음" 규칙을 다루지 않았고, 시험도 고치지 않음. `docs/HANDOFF.md:48`의 "npm run check(… 브라우저 253개) 통과" 기록도 이 커밋과 맞지 않음. 고치는 방향은 시험의 허용 목록에 크롬이 보이는 이름을 더하고 이유를 적거나, 이름 칸 동작을 바꾸는 것 둘 중 하나로 보임.

## ISSUE-002 (차단) 캡처하고 4초 뒤 툴바 툴팁이 옛 이름으로 돌아감

- 상태: 미해결
- 관련 R: R1(툴바 글)과 이름 바꾸기 요청
- 위치: `src/gallery/messages.ts:406`(`'action.title'`가 여전히 `북마크 갤러리 열기`/`Open Bookmark Gallery`), `src/background/capture.ts:99-100`
- 기대·실제: 기대는 배지 시간이 지나면 툴바 버튼의 원래 툴팁인 manifest `default_title`로 돌아감(capture.ts:99 주석, DECISIONS:173). 이제 그 값은 `북마크 콘솔 열기`. 실제(dist를 올린 Chromium에서 실행)는 캡처 전 `북마크 콘솔 열기`, 캡처 직후 `북마크 썸네일로 저장했습니다.`, 4.6초 뒤 `북마크 갤러리 열기`.
- 근거: 053(1f03b21)부터 messages.ts의 `action.title`은 `_locales`의 `actionTitle`과 같은 값을 따로 들고 있었음. 075는 `_locales`만 바꿈. `tests/e2e/capture.spec.ts:138`이 옛 값을 기대하고 있어서 시험이 이 문제를 잡지 못함. `tests/e2e/shortcuts.spec.ts:153`의 가짜 description에도 옛 글이 남아 있음(확인 대상은 아니라 무해).

## ISSUE-003 (권고) 갤러리 탭 제목과 h1이 북마크 갤러리/Bookmark Gallery 그대로

- 상태: 미해결
- 관련 R: 요청, R2
- 위치: `src/gallery/messages.ts:9`(`app.title`), `src/gallery/index.html:7`, `:16`
- 기대·실제: 이번 변경이 바꾼 동작은 아니지만, 그대로 둔 이유가 DESIGN에 없음. 바꿀지, 아니면 이유를 적을지 정하면 좋겠음. 시험 smoke.spec:8-9, entry.spec:27, language.spec:57, top-bar.spec:362가 이 값을 확인함.
- 근거: DECISIONS:491은 `Bookmark Gallery`를 "같은 이름의 확장이 있어" 후보에서 뺐는데, 탭 제목은 그 이름임.

## ISSUE-004 (권고) HANDOFF 머리 문장이 맞지 않음

- 상태: 미해결
- 관련 R: R8
- 위치: `docs/HANDOFF.md:3`
- 기대·실제: 기대는 범위를 `001~075`로 올리고 날짜도 바꾸는 것. 실제는 `2026-12-12 기준. 작업 001~074는 main에 병합·push됨(…, 075)`. 075를 목록에 넣었는데 범위와 날짜는 그대로.
- 근거: 074 커밋 c80b77c는 같은 줄의 범위를 `001~073`에서 `001~074`로 올림.

## ISSUE-005 (권고) 스토어 개인정보 문장이 실제보다 넓게 말함

- 상태: 미해결
- 관련 R: R5
- 위치: `docs/STORE.md:44`(영어), `:61`(한국어)
- 기대·실제: 실제 문장은 "Tags, thumbnails and folder styles move between your computers only through … Chrome sync". 사진 썸네일과 캡처 화면은 동기화되지 않고, 백업 파일로도 옮겨짐.
- 근거: 사진 썸네일과 캡처 화면은 이 PC의 IndexedDB에만 있음(PRIVACY.md 표). 같은 설명의 백업 항목은 "import it on another computer"라고 해서 동기화 말고 다른 길로도 옮겨짐. 이 문장은 075에서 새로 씀(전에는 "태그와 설정은").

## ISSUE-006 (권고) 데이터 사용의 세 확인 항목이 한국어로만 있음

- 상태: 미해결
- 관련 R: R5
- 위치: `docs/STORE.md:105-108`
- 기대·실제: 이 탭은 영어로 채우라고 권하고 R5도 데이터 사용 영어 답을 들고 있는데, 세 확인 항목에 대시보드의 영어 이름이 없음. 항목 이름(102-103)은 영어가 있음.
- 근거: 위치의 문서 내용.
