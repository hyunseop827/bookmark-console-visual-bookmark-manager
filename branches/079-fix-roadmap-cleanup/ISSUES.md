# 079 ISSUES

경로와 줄은 대상 커밋 9c6799a의 것이다. 리뷰(`REVIEW.md` A 1차)가 돌려준 내용을 바꾸지 않고 옮겼다.

## ISSUE-001 (차단) 빠른 추가 창을 누른 그 순간 닫으면, 옮기기 실패가 기본 폴더를 되돌리지 못함

- 상태: 수정됨
- 관련 R: R4
- 위치: `src/gallery/quick-add.ts:165-167`(옮기기 답 전에 기본 폴더를 씀), `:174-180`(되돌리기는 창 안의 catch에서만 함)
- 기대: 다음 기본 폴더가 앞의 '공부'로 남는다(R4, 설계와 이유 R4의 '옮기기가 실패하면 둘 다 앞의 것으로 되돌린다'). main은 성공한 뒤에만 써서 이 경우 공부가 남는다.
- 실제: 실제 크롬의 실패(목록을 연 뒤 지워진 폴더로 옮기기)에서 누른 그 순간 닫으면 5번 모두 실패한 폴더 id가 기본 폴더로 남는다. 다음 빠른 추가는 `src/background/quick-add.ts:64-71`이 북마크바로 보낸다(공부가 아님). 최근 폴더 목록에도 그 id가 들어간다. 창을 열어 두면 공부로 돌아가고 '옮기지 못했습니다: Can't find parent bookmark for id.'라고 알린다.
- 근거: r4real.mjs(실제 크롬 실패: 열어 둠 → 공부, 그 순간 닫음 ×5 → 999999), r4close.mjs(30ms 뒤 실패 대역: 그 순간 닫음 → 재즈). 설계와 이유에 이 경우가 없다.

## ISSUE-002 (차단) R16의 '한 번 찾을 때 60개 미만'이 넓은 창에서 거짓

- 상태: 수정됨
- 관련 R: R16
- 위치: `src/gallery/drag.ts:66-88`(포인터 줄과 위아래 줄 전체를 잼: 반씩 찾기 약 12개와 한 줄 타일 수의 두 배쯤), `tests/unit/sort.test.ts:115-136`(한 줄 7개만 확인)
- 기대: 3,000개에서 60개 미만(DESIGN.md:38).
- 실제: 실제 Chromium에서 타일 밖의 모든 점으로 잰 최대값(작게·보통·크게): 1440x900 26·22·20, 2560x1440 40·34·30, 3440x1440 50·42·36, 3840x1600 54·46, 4200x1400 60(한 줄 23개, 22,110점 중 15,479점이 60 이상)·50, 5120x1440 70(한 줄 28개)·60(23개). 한 줄 23개 이상에서 60개를 넘는다. 놓이는 자리는 맞다.
- 근거: r16.mjs·r16b.mjs(시뮬레이션), r16real.mjs·r16wide.mjs(실제 Chromium).

## ISSUE-003 (권고) CHANGELOG.md만 바꾼 push는 GitHub 확인이 돌지 않음

- 상태: 수정됨
- 관련 R: R6, R26
- 위치: `.github/workflows/check.yml:8-9`(paths-ignore `'**/*.md'`), `tests/unit/manifest.test.ts:25`(CHANGELOG.md를 읽음)
- 기대: 버전 시험이 읽는 파일이 바뀌면 GitHub에서도 시험이 돈다.
- 실제: 첫 제목만 바꾼 push는 건너뛰어, 다음 코드 push에서야 드러난다.
- 근거: 경로 규칙. `'!CHANGELOG.md'`를 더하면 된다.

## ISSUE-004 (권고) 나누기로 낡은 '(gallery.css)' 가리킴 16곳

- 상태: 수정됨
- 관련 R: R24(R19)
- 위치: `src/gallery/thumbnail-editor.ts:72,244`, `gallery.ts:1147,1149,1496,1708`, `dock.ts:111`, `backdrop.ts:185`, `folder-shape.ts:65`, `render.ts:126,158,164,417`, `folder-windows.ts:78,82`, `tests/unit/contrast.test.ts:45`(이 작업에서 새로 씀)
- 기대·실제: 규칙은 `styles/*.css`에 있는데, 주석이 @import만 하는 gallery.css를 가리킨다.

## ISSUE-005 (권고) 표에 없는 설정 열쇠를 찾는 시험이 놓치는 꼴

- 상태: 수정됨
- 관련 R: R11
- 위치: `tests/unit/settings.test.ts:13-15`(src/gallery 바로 아래 .ts에서 `'gallery.\w+'` 꼴만 찾음)
- 기대: 표에 없는 설정 열쇠가 생기면 시험이 실패한다(R11).
- 실제(임시 복사본에서 실행): 'gallery.newPlain' 상수는 실패(잡음). `` `gallery.${NAME}` ``로 이어 붙인 열쇠와 src/gallery/sub/에 둔 열쇠는 통과(놓침). `gallery.` 뒤에 `-`나 `.`가 있는 열쇠도 정규식으로 보아 놓침(실행하지 않음). 지금 있는 열쇠는 모두 잡히는 꼴이다.
