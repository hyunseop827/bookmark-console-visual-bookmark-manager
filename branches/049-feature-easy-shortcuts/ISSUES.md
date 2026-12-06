# 049 ISSUES

## ISSUE-001 (권고) 3단계 안내가 크롬 화면과 다른 줄 이름을 가리킴
- 상태: 확인됨
- 관련 R: R3(요청 4의 튜토리얼)
- 위치: `src/gallery/index.html:167` 두 번째 단계 "‘Bookmark Tile Gallery’의 **북마크 갤러리 열기** 줄에서 연필(✎)을 누르고…"
- 기대: 사용자가 크롬 단축키 페이지에서 그 이름의 줄을 찾을 수 있어야 함.
- 실제: 크롬은 `_execute_action`의 description을 쓰지 않고 "확장 프로그램 활성화"(영문 "Activate the extension")로 보임. 시험 브라우저 locale en-US에서도 한국어로 나옴. `getAll()`의 description도 빈 문자열.
- 근거: 경계 시험 F(`.command-name`). 명령이 한 줄뿐이라 줄은 찾을 수 있어 R3 문장은 참이나 문구가 화면과 다름.
