# 053 FIXES

## ISSUE-001
- 수정: 언어 이름을 사전 `language.ko`·`language.en`(두 언어 모두 그 언어 이름)으로 옮기고 `LANGUAGE_CHOICES` label을 getter로(`src/gallery/messages.ts`, `src/gallery/i18n.ts`), 단위 시험에 언어 이름 확인(`tests/unit/i18n.test.ts`). DESIGN 설계와 이유에 한 줄. 사전 밖 따옴표 안 한글 grep 0건. 커밋 7c3bdf2.

## ISSUE-002
- 수정: DESIGN 설계와 이유에 잘못된 저장 값·읽기 실패 → 자동, 쓰기 실패 → 고른 값 남지 않고 전 언어로 다시 열림을 적고, `src/gallery/i18n.ts` 주석 두 곳을 실제와 맞춤. 커밋 7c3bdf2.

## ISSUE-003
- 수정: `count.found` 영어를 "Bookmarks: {n} of {total}"로(`src/gallery/messages.ts`), 단위 시험에 1/1 확인. 커밋 7c3bdf2.

## ISSUE-004
- 수정: `docs/STORE.md` 3줄 이름 바꿀 곳을 `_locales`의 `appName`으로, 17줄 언어에 기본 언어 en 안내. 커밋 7c3bdf2.

## ISSUE-005
- 수정: 언어를 고르면 이 탭 `sessionStorage`에 표시하고, 다시 열린 페이지가 설정 패널을 열어 언어 메뉴에 포커스(한 번만, `src/gallery/palette.ts`). 브라우저 시험에 확인(`tests/e2e/language.spec.ts`). DESIGN에 적음. 커밋 7c3bdf2.

## ISSUE-006
- 수정: DESIGN 설계와 이유에 `sessionStorage`에 쓰거나 읽을 수 없으면 언어는 바뀌고 설정만 닫힌 채 열린다고 적음(기록 폴더 안 DESIGN.md만). 다시 읽어 코드(palette.ts의 try/catch 두 곳)와 맞음을 확인.
