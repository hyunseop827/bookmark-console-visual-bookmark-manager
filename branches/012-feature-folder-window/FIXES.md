# 012 FIXES

## ISSUE-001

- 수정: 사용자 답 2("응 넣어주세요")와 1("아예 2번처럼 하면 문제가 안되지 않나?")대로 `새 폴더`가 이름 입력 창을 먼저 띄우고 만들게 바꿨다(`src/gallery/gallery.ts`의 `askFolderName`·`newFolder`, `src/gallery/index.html`의 `#folder-name-dialog`, `src/gallery/gallery.css`). 검색 중에도 창이 뜨고, 만든 뒤 타일이 없으면(검색 중) `‘<이름>’ 폴더를 북마크바에 만들었습니다.`를 보인다. DESIGN.md 요청에 사용자 말을 더하고 R3과 설계와 이유를 고쳤다. 시험: `tests/e2e/folders.spec.ts`의 새 폴더 이름 창 시험과 검색 중 새 폴더 시험. 커밋 a863eac

## ISSUE-002

- 수정: 동작은 그대로 두고 DESIGN.md 설계와 이유에 "이름 없는 폴더" 규칙(빈·공백 이름은 `이름 없는 폴더`로 보임, `✎`로 빈 이름 허용)을 더했다. `docs/DECISIONS.md` 폴더 절에도 적었다. 시험: `tests/e2e/folders.spec.ts`의 이름 없는 폴더 시험(타일·접근성 이름·경로·삭제 확인 문구·빈 이름으로 바꾸기). 커밋 a863eac
