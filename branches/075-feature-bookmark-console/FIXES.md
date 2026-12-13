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

- 다시 수정(a73da28, 2차 리뷰에서 다시 열림): `docs/STORE.md:49`(영어)·`:66`(한국어)에서 동기화 항목을 "옮겨진다"가 아니라 "동기화된다"로 썼다.
  - 영어는 "…are synced between your computers only through your Google account's Chrome sync", 한국어는 "…크롬 동기화로만 PC 간에 동기화됩니다"다. 그래서 같은 설명의 백업 항목(다른 PC에서 가져오기)과 어긋나지 않는다.
  - 사진은 "동기화되지 않으며, 백업 파일로 옮기지 않는 한 이 PC에만 있다"로 썼다.

## ISSUE-006

- 수정(ffaf9f3): `docs/STORE.md:105-108`의 세 확인 항목에 대시보드의 영어 문장을 앞에 두고, 뜻을 괄호에 남겼다.

## ISSUE-007

- 수정(a73da28): `docs/STORE.md:5-` 이름을 바꿀 때 함께 바꿀 곳에 이름이 든 곳을 모두 적었다.
  - `_locales`의 `appName`·`actionTitle`
  - `messages.ts`의 `app.title`·`welcome.title`·`shortcuts.step2`·`action.title`
  - `index.html`의 처음 글(`<title>`·h1·설정 이름 칸·단축키 2단계)
  - 홍보 타일 글, zip 이름, 백업 파일 이름
  - 이 값들을 확인하는 시험, 이 문서와 방침
- 바꾸지 않는 이름(백업 파일 안의 표지, 사진 저장소 이름, npm 패키지 이름)과 그 이유도 적었다.

## ISSUE-008

- 수정(a73da28): 백업 내보내기 파일 이름을 `bookmark-console-backup-<날짜>-<시각>.json`으로 바꿨다(`src/gallery/backup.ts:231`, 주석을 더해 228에서 옮겨짐).
  - 시험 `tests/unit/backup.test.ts:201`·`tests/e2e/backup.spec.ts:162`을 바꿨다.
  - 파일 안의 표지 `app: "bookmark-gallery"`(`backup.ts:52`)와 사진 저장소 이름은 옛 백업과 사진을 읽으려고 그대로 둔다. 가져오기는 파일 이름을 보지 않으므로(`index.html:219`, `.json`이면 고를 수 있음) 옛 이름의 파일도 가져온다.
  - 이 내용을 DESIGN(R2, 설계와 이유 "백업 파일 이름"), IMPLEMENTATION, DECISIONS 075 절에 적었다.
  - 단위 `backup.test.ts`·`manifest.test.ts` 32개, 브라우저 `backup.spec.ts` 2개가 통과했다.

## ISSUE-009

- 수정(기록 폴더 안 문서만): 위 ISSUE-005 "다시 수정" 줄이 가리키는 곳을 a73da28 기준 `docs/STORE.md:49`(영어)·`:66`(한국어)로 고쳤다. ISSUE-007 수정이 위에 줄을 더해 `:44`·`:61`에서 밀렸다. 고친 뒤 다시 읽어 두 줄이 개인정보 문장인지 확인했다(`sed -n 49p`·`66p`).

## ISSUE-010

- 반박: `docs/STORE.md` 첫머리 목록은 코드·시험·스토어에 내는 자료(이 문서와 방침)에서 이름이 들어 있는 곳을 찾는 용도다.
  - 근거: `docs/PUBLISH_GUIDE.md`와 `.workflow/PROJECT_CONTEXT.md`는 작업을 끝낼 때마다 함께 고치는 진행 문서다. PROJECT_CONTEXT는 역할 문서(A.md 1)의 "실행·검증 명령"·"현재 상태" 절 규칙으로 고친다. 075도 완료 조건 R8로 두 문서를 고쳤다.
  - 그래서 이름을 바꾸는 작업이면 그 문서 완료 조건으로 고쳐지므로, 목록에는 더하지 않는다.
- 권고의 반박이라 철회로 둔다.
