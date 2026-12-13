# 075 FIXES

## ISSUE-001

- 수정(ffaf9f3): 설정 패널 이름 칸이 크롬이 보이는 이름 대신 갤러리 언어의 이름을 보인다.
  - `src/gallery/palette.ts`에서 이름을 넣던 코드를 지웠다. 이름 칸에 `data-i18n="app.title"`을 붙였다(`src/gallery/index.html:69`). 그래서 한국어 갤러리는 `북마크 콘솔`, 영어 갤러리는 `Bookmark Console`이다.
  - 영어 갤러리에 언어 이름 말고 한글이 없다는 053 시험(`tests/e2e/language.spec.ts:81`)은 그대로 둔다.
  - `tests/e2e/top-bar.spec.ts`의 영어 갤러리 기대값을 `Bookmark Console`로 바꿨다.
  - DESIGN(R2, 설계와 이유), IMPLEMENTATION, DECISIONS 075 절, HANDOFF를 맞췄다.
  - 고른 브라우저 시험 7개 파일 25개가 통과했다. 전체 시험은 다시 하는 리뷰에서 돌린다.

## ISSUE-002

- 수정(ffaf9f3): `src/gallery/messages.ts`의 `action.title`을 `북마크 콘솔 열기`·`Open Bookmark Console`로 바꿨다.
  - `tests/unit/manifest.test.ts`에 `action.title`이 `_locales`의 `actionTitle`과 같은지 보는 시험을 더했다(다시 어긋나지 않게).
  - `tests/e2e/capture.spec.ts:138`은 캡처 뒤 돌아온 툴팁을 `북마크 콘솔 열기`로 기대한다.
  - `tests/e2e/shortcuts.spec.ts:153`의 가짜 설명도 바꿨다.

## ISSUE-003

- 수정(ffaf9f3): 탭 제목·숨은 h1(`app.title`)을 `북마크 콘솔`·`Bookmark Console`로 바꿨다(`src/gallery/messages.ts:9`, `src/gallery/index.html:7`, `:16`).
  - 시험 smoke·entry·language·top-bar의 기대값도 바꿨다.
  - 이유는 DESIGN의 설계와 이유 "탭 제목과 설정 패널 이름 칸"에 적었다.

## ISSUE-004

- 수정(ffaf9f3): `docs/HANDOFF.md:3`을 `2026-12-13 기준. 작업 001~075는 main에 병합·push됨`으로 바꿨다. 단위 시험 수도 419개로 고쳤다.

## ISSUE-005

- 수정(ffaf9f3): `docs/STORE.md:44`(영어)와 `:61`(한국어)의 개인정보 문장을 고쳤다.
  - 동기화되는 것은 태그, 주소나 글자로 정한 썸네일, 폴더 꾸미기다.
  - 사진(캡처한 화면 포함)은 백업 파일로 옮기지 않는 한 이 PC에만 있다.
  - 캡처도 사진 저장소에 들어가므로(`src/background/capture.ts:3`·`:5`) 백업의 사진에 포함된다.

## ISSUE-006

- 수정(ffaf9f3): `docs/STORE.md:105-108`의 세 확인 항목에 대시보드의 영어 문장을 앞에 두고, 뜻을 괄호에 남겼다.
