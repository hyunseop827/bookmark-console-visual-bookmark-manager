# 038 단축키 설정 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/shortcuts.ts` | 생성 | 동작·처음 키·바꿀 수 없는 키 목록, `keyName`, `isReserved`, `isKeyName`, `showKey`, `parseShortcuts`·`readShortcuts`·`saveShortcuts`, `assignKey`, `actionOf` | R1, R3~R5 |
| `src/gallery/shortcuts-window.ts` | 생성 | 단축키 창(목록·바꾸기 기다리기·지우기·처음 키로·닫기·크롬 설정), 문서 keydown으로 단축키 실행(입력란·모달·편집·반복 제외), 다른 탭 따라가기 | R1~R7 |
| `src/gallery/gallery.ts` | 수정 | `startShortcuts` 등록과 동작 실행(검색·팔레트·보기·새 폴더·창)(`gallery.ts:26`, `:1230`~) | R1, R6 |
| `src/gallery/index.html` | 수정 | 도구 줄 `#shortcuts-button`, `#shortcuts-dialog` | R2 |
| `src/gallery/gallery.css` | 수정 | 단축키 창·키 모양·버튼(`gallery.css:1445`~), 버튼 아이콘(`:1548`) | R2 |
| `tests/unit/shortcuts.test.ts` | 생성 | 키 이름·금지 키·읽기·바꾸기·찾기 | R1, R3~R5 |
| `tests/e2e/shortcuts.spec.ts` | 생성 | 처음 키 동작, 창에서 바꾸기·거절(Ctrl+Enter 포함)·취소·지우기·기억·처음 키로, 크롬 설정 열기, 편집 중 무시, 한글 입력 글자 키 | R1~R7 |
| `docs/PRIVACY.md` | 수정 | 화면 설정에 단축키(한·영) | R5 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(단축키), 작업 목록, 시험 수, 다음 번호 | — |
| `docs/DECISIONS.md` | 수정 | "단축키 (038)" | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | — |

## 설계와 달라진 점

- 리뷰 ISSUE-001~005로 고침: 문자열이 아닌 저장값은 키 없음, 개인정보처리방침에 단축키, Space 이름, 수식키 조합도 금지, 글자 키는 `event.code`로(설계와 이유에 적음). 다시 하는 리뷰 ISSUE-006~008로 고침: Option dead key도 글자 키로, 기호는 친 글자대로, 저장값은 `isKeyName`으로 걸러 냄. ISSUE-009~011로 고침: `keyName`과 `isKeyName`이 같은 이름 꼴(`NAMED_KEY`·`NOT_KEYS`)을 씀, 빈칸은 모두 `Space`. 바꿀 수 없는 키 목록에 Space·Backspace·Delete·PageUp·PageDown 줄을 더함.
