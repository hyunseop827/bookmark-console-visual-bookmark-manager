# 071 ISSUES

## ISSUE-001 (차단) 설정의 확장 이름이 자주 빈칸으로 보이고, 이 작업의 시험이 간헐적으로 실패한다

- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/palette.ts:212`, 시험 `tests/e2e/top-bar.spec.ts:244`(269행)
- 기대·실제: `#palette-app-name`이 늘 `Bookmark Tile Gallery`여야 한다. 실제로는 `''`.
- 근거:
  - `npm run check` 1/1 실패(error-context에 빈 `strong`과 "버전 0.1.0"). 같은 시험 `--repeat-each=5` 2/5 실패, 프로젝트 fixture로 만든 임시 탐침 spec 1/10·3/15, 단독 스크립트에서 환영 탭을 뜨자마자 닫으면 2/4·준비된 뒤 닫으면 0/4(+28/28). ui-check 두 세션에서는 모든 갤러리 페이지가 빈칸.
  - 빈칸일 때 그 페이지의 `chrome.i18n.getMessage`는 `appName`·`actionTitle`·`@@extension_id` 모두 `''`(두 번째 갤러리 페이지도 `''`). `chrome.runtime.getManifest().name`은 `Bookmark Tile Gallery`, `.version` 정상, `getUILanguage`는 ko-KR.
  - 원인 추정: 첫 확장 페이지(설치 때 열리는 환영 탭 = 갤러리 페이지)가 불러오는 도중 닫히면 같은 확장 프로세스의 i18n 메시지가 빈 채로 남음. 071 전에는 페이지 코드에 `chrome.i18n` 호출이 없었으므로 이 작업이 새로 만든 문제.
  - 리뷰 A 1차(서브 에이전트).

## ISSUE-002 (차단) `npm run icons`의 실패 입력 동작이 요청·DESIGN.md 설계와 이유에 없다

- 상태: 확인됨
- 관련 R: R3
- 위치: `scripts/icons.mjs:42-57`
- 기대·실제: 기대는 정하지 않음. 실제(임시 사본에서 실행): icon.svg가 0바이트이거나 SVG가 아닌 글이면 exit 1, `page.evaluate: EncodingError: The source image cannot be decoded.`이고, 그 전에 icon-16·32.png를 이미 다시 썼고 48·128은 쓰지 않음(일부만 바뀐 상태). icon-small.svg가 없으면 exit 1, ENOENT, 아무것도 쓰지 않음.
- 근거: 예전 스크립트는 입력 파일이 없었으니, 이 오류와 일부 쓰기는 이 변경으로 생긴, 쓰는 쪽에 보이는 동작이다. 실제 영향은 개발 도구라 작다(설계와 이유에 한 줄을 적거나, 모두 그린 뒤 한꺼번에 쓰면 해소). 리뷰 A 1차.

## ISSUE-003 (권고) `.workflow/PROJECT_CONTEXT.md:7`의 "마지막 업데이트: 2026-12-09"가 그대로다

- 상태: 확인됨
- 관련 R: R9
- 위치: `.workflow/PROJECT_CONTEXT.md:7`
- 기대·실제: 상태 줄은 2026-12-12에 바뀌었는데 날짜 줄은 2026-12-09.
- 근거: 060~069는 이 줄을 함께 고쳤다(070도 고치지 않음). 리뷰 A 1차.
