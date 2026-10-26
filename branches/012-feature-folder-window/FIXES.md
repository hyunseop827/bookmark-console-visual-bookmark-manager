# 012 FIXES

## ISSUE-001

- 수정: 사용자 답 2("응 넣어주세요")와 1("아예 2번처럼 하면 문제가 안되지 않나?")대로 `새 폴더`가 이름 입력 창을 먼저 띄우고 만들게 바꿨다(`src/gallery/gallery.ts`의 `askFolderName`·`newFolder`, `src/gallery/index.html`의 `#folder-name-dialog`, `src/gallery/gallery.css`). 검색 중에도 창이 뜨고, 만든 뒤 타일이 없으면(검색 중) `‘<이름>’ 폴더를 북마크바에 만들었습니다.`를 보인다. DESIGN.md 요청에 사용자 말을 더하고 R3과 설계와 이유를 고쳤다. 시험: `tests/e2e/folders.spec.ts`의 새 폴더 이름 창 시험과 검색 중 새 폴더 시험. 커밋 a863eac

## ISSUE-002

- 수정: 동작은 그대로 두고 DESIGN.md 설계와 이유에 "이름 없는 폴더" 규칙(빈·공백 이름은 `이름 없는 폴더`로 보임, `✎`로 빈 이름 허용)을 더했다. `docs/DECISIONS.md` 폴더 절에도 적었다. 시험: `tests/e2e/folders.spec.ts`의 이름 없는 폴더 시험(타일·접근성 이름·경로·삭제 확인 문구·빈 이름으로 바꾸기). 커밋 a863eac

## ISSUE-003

- 수정: `src/gallery/gallery.ts`의 `render`가 다시 그리기 전에 포커스가 있던 타일 버튼을 기억하고(`rememberFocus`), 다시 그린 뒤 포커스가 문서 본문으로 떨어졌으면 같은 타일의 같은 버튼에 되돌린다. 바깥 화면과 폴더 창 모두. DESIGN.md 설계와 이유에 "다시 그릴 때 포커스"를 더했다. 시험: `tests/e2e/folders.spec.ts`의 새 폴더 시험에서 1초 뒤(다시 그린 뒤)에도 새 타일에 포커스가 있는지 바깥 화면·폴더 창 모두 확인(되돌리기를 빼면 실패하는 것을 확인). 커밋 52e4f98

## ISSUE-004

- 수정: `branches/012-feature-folder-window/DESIGN.md` "편집 중 다시 그리기"의 새 폴더 문장을 "다시 불러와 타일을 그리고 그 타일에 포커스를 준다. 편집 중이 아니므로 그 뒤 변경 알림은 곧 다시 그린다"로 고쳤다. 커밋 52e4f98

## ISSUE-005

- 수정: `src/gallery/gallery.ts`의 `rememberFocus`가 첫 클래스 대신 포커스가 있던 버튼의 모든 클래스로 선택자를 만들어(`.card-action.card-delete` 등) 같은 타일의 같은 버튼에 되돌린다. 시험: `tests/e2e/folders.spec.ts`의 "a redraw puts focus back on the same button of the same tile"(카드 `✎`·`🗑`, 폴더 `🗑`·`✎`에 포커스를 두고 다른 곳에서 북마크를 만들어 다시 그린 뒤 확인. 첫 클래스만 쓰게 되돌리면 실패하는 것을 확인). 커밋 971cc63

## ISSUE-006

- 수정: 기록 폴더 안 문서만 고침. `branches/012-feature-folder-window/IMPLEMENTATION.md` 변경 표의 "포커스과"를 "포커스와"로 고치고 다시 읽어 확인했다.
