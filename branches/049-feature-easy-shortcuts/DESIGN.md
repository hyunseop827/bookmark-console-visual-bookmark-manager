# 049 쉬운 단축키 설정 — 설계

## 요청

> 4. 크롬에서 단축키 누르면 바로 켜질 수 있게 만드는 튜토리얼이나 설정을 쉽게 할 ㅜ 있도록 해봐 지금 단ㅋ축키 설정 부분 너무 나ㅓㄴ잡함
> 5. 지금 화면 캡쳐는 왜 있는지 모르겠어 단축 키 쪽애ㅔ

## 목표

갤러리를 여는 크롬 단축키가 처음부터 있고, 없으면 쉽게 정하게 안내한다. 단축키 창을 정리하고 화면 캡처 단축키를 뺀다.

## 완료 조건

- R1: 매니페스트의 갤러리 열기 명령(`_execute_action`)이 `suggested_key` Alt+Shift+B를 가진다. 새로 설치하면 크롬이 그 키를 준다(다른 확장과 겹치면 크롬이 비워 둠).
- R2: 화면 캡처 단축키 명령(`capture-thumbnail`)이 매니페스트와 서비스 워커에서 없어진다. 우클릭 메뉴 캡처는 그대로다.
- R3: 단축키 창의 맨 위 칸 "어디서든 갤러리 열기"가 크롬의 갤러리 열기 키를 보인다(키 표시와 "어느 탭에서든 누르면 갤러리가 열립니다"). 키가 없으면 "아직 키가 없습니다. 세 단계면 됩니다:"와 세 단계(크롬 단축키 설정 열기 → ‘Bookmark Tile Gallery’ 아래 "확장 프로그램 활성화" 줄의 연필을 누르고 키 누르기 → 돌아오면 보임)를 보인다. 칸 안의 `크롬 단축키 설정 열기`가 `chrome://extensions/shortcuts`를 연다.
- R4: 크롬 설정 탭에서 돌아와 갤러리 탭이 다시 보이거나 포커스를 받으면(창이 열려 있을 때) 그 칸이 새 키로 바뀐다.
- R5: 단축키 창은 위에서부터 어디서든 열기 칸, "이 페이지에서" 표(지금 단축키), 접힌 "바꿀 수 없는 키"(누르면 펼침), `처음 키로`·`닫기`다. 아래쪽의 "크롬 단축키 설정 (툴바 열기·화면 캡처)" 버튼은 없다.
- R6: 갤러리 열기 키가 없으면, 이 PC에서 처음 한 번 갤러리를 열 때 알림 "단축키 하나로 어느 탭에서든 갤러리를 열 수 있습니다."와 `설정하기`가 나오고, 누르면 단축키 창이 열린다. 다시 열 때는 나오지 않는다(`localStorage` `gallery.shortcutHint`). 키가 있으면 나오지 않는다.
- R7: 기존 기능이 그대로 동작하고 `npm run check`가 통과한다.

## 설계와 이유

- 확장은 크롬 단축키를 코드로 정할 수 없다(`chrome.commands`는 읽기만). 그래서 처음부터 키가 있도록 `suggested_key`를 두고, 없을 때는 크롬 설정 페이지를 열어 주고 무엇을 누르는지 세 단계로 알려 준다.
- 키는 Alt+Shift+B로 정한다. Ctrl+Shift+B(윈도우)·Cmd+Shift+B(맥)는 크롬의 북마크바 보이기라 피한다. 맥에서는 Option+Shift+B로 보인다. `suggested_key`는 새로 설치할 때만 적용되므로, 이미 설치한 사람은 R3·R6의 안내로 정한다.
- 화면 캡처는 우클릭 메뉴로 충분하고, 단축키 목록에 있으면 무엇인지 헷갈린다(요청 5). 명령을 빼면 크롬 단축키 페이지에도 보이지 않는다.
- 단축키 창: 가장 궁금한 "어디서든 열기"를 맨 위 칸으로, 자주 보지 않는 바꿀 수 없는 키는 `<details>`로 접어 화면을 줄인다.
- 크롬 단축키 페이지는 갤러리 열기(`_execute_action`) 줄을 명령 설명이 아니라 고정 이름 "확장 프로그램 활성화"(영어 Activate the extension)로 보이므로, 안내는 그 이름을 쓴다(리뷰 ISSUE-001).
- R6: 처음 한 번만 알려 귀찮지 않게 한다. 저장이 안 되면(사생활 모드 등) 알리지 않는다(매번 나오지 않게).
- 매니페스트를 바꿨으므로 `dist/`를 지우고 다시 빌드해 전체 시험(확장을 올려 실제로 실행하는 브라우저 시험 포함)으로 확인한다(`npm run build`가 `dist/`를 지우고 만든다).

## 영향 범위

`src/manifest.json`, `src/background.ts`, `src/background/capture.ts`, `src/gallery/shortcuts-window.ts`, `src/gallery/gallery.ts`, `src/gallery/index.html`, `src/gallery/gallery.css`, 시험(단위 `manifest`, `shortcuts.spec`), 문서(`docs/STORE.md`·`docs/PRIVACY.md`·`docs/DECISIONS.md`·`docs/HANDOFF.md`·`.workflow/PROJECT_CONTEXT.md`).

## R별 검증 방법

- R1·R2: 단위 `manifest.test`, `shortcuts.spec` "the key that opens the gallery…"(설치된 확장에서 키가 B로 끝남).
- R3·R4: `shortcuts.spec` "without a key, the window shows the three steps…"(가짜 `chrome.commands.getAll`, focus 뒤 갱신), "the window opens Chrome’s own shortcut settings".
- R5: `shortcuts.spec` "the key that opens the gallery…"(접힌 목록, 펼치기), 기존 단축키 창 시험.
- R6: `shortcuts.spec` "without a key…"(알림, `설정하기`, 다시 열면 없음).
- R7: `npm run check`(빌드가 `dist/`를 지우고 다시 만듦).
