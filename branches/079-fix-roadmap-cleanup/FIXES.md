# 079 FIXES

## ISSUE-001

- 수정(d3699f1, 문서 30b1c7d): 기본 폴더는 창이 쓰지 않는다. 창은 누른 순간 '이 북마크를 이 폴더로'(storage.local `quickAddChoice`)를 적고 옮기기를 부른다(`src/gallery/quick-add.ts` `moveTo`). 서비스 워커가 크롬의 옮김 알림(`bookmarks.onMoved`)을 받아 적힌 것과 같으면 기본 폴더(`quickAddFolder`)를 쓴다(`src/background/quick-add.ts` `keepChosenFolder`, `src/background.ts`). 실패한 옮기기는 알림이 없어, 창이 그 순간 닫혀도 앞의 기본 폴더가 남는다. 북마크가 이미 그 폴더에 있으면 창이 바로 쓴다.
- 최근 폴더(localStorage, 워커가 읽지 못함)는 전처럼 누른 순간 쓰고, 실패하면 창이 열려 있을 때 되돌린다. 그 순간 닫혔으면 고른 폴더가 맨 앞에 남지만, 없어진 폴더는 목록에 보이지 않는다. 이것과 워커가 북마크가 옮겨질 때마다 잠깐 깨는 것을 설계와 이유 R4에 적었다.
- 시험: `quick-add.spec`의 079 시험에 '재즈를 지우고 누른 뒤 같은 차례에 닫기 → 공부가 남음'을 더했다. 옛 창 코드(9c6799a의 `src/gallery/quick-add.ts`)로 돌리면 이 줄이 실패한다(기대 공부 5, 실제 재즈 6). 기본 폴더를 읽는 두 곳은 워커가 쓰므로 `expect.poll`로 기다린다. 단위 시험: `keepChosenFolder`(다른 북마크·폴더, 모양이 다른 기록은 쓰지 않음), `background.test`(onMoved).
- 문서: DESIGN R4 둘째 문장과 설계와 이유·영향 범위·검증 방법, PRIVACY(저장하는 것, 시행일 2026-12-18, 한국어·영어), README, PROJECT_CONTEXT, DECISIONS.

## ISSUE-002

- 수정(2899e63, 문서 30b1c7d): 목표는 3,000개를 모두 재지 않는 것이고 놓이는 자리는 맞으므로, 셈은 그대로 두고 R16 문장을 실제에 맞췄다: 줄을 반씩 나눠 찾는 12개쯤과 포인터 둘레 줄(많아야 세 줄과 그 양끝 하나씩)만 재어, 3,000개에서 한 줄 7개면 40개 미만, 28개면 100개 미만.
- 근거: 촘촘한 점(가로 7px, 세로 13px, 타일 옆 100px까지)으로 잰 최대가 한 줄 7개 35, 23개 83, 28개 98이다(한 줄 수의 세 배 + 14). 리뷰가 실제 창에서 잰 최대(70)도 이 안이다.
- 시험: `sort.test`의 3,000개 시험을 한 줄 7개와 28개로 돌린다(들린 타일, 미끄러지는 타일 포함). 각각 40·100 미만을 본다.

## ISSUE-003

- 수정(902b808, 문서 30b1c7d): `paths-ignore`를 `paths`로 바꿨다. 모든 파일(`'**'`, `.github/**`)에서 문서를 `!`로 빼고, 마지막에 `CHANGELOG.md`를 다시 넣는다(GitHub: 뒤에 맞는 양의 패턴이 앞에서 뺀 파일을 다시 넣음). 이 push에서 확인이 돌았다(실행 50234733249). PROJECT_CONTEXT의 GitHub 확인 줄도 고쳤다.

## ISSUE-004

- 수정(3e0fc6c): 16곳이 그 규칙이 있는 파일을 가리킨다. thumbnail-editor.css(2), base.css, icons.css, tiles.css·folder-tiles.css(2), folder-window.css(2), folder-tiles.css, top-bar.css, dock.css(3), tag-view.css, tiles.css, over-picture.css. 주석만 바꿨다.

## ISSUE-005

- 수정(4c21a8b): `src` 아래 모든 .ts(하위 폴더 포함)를 읽고, 열쇠 꼴을 `gallery.` 뒤 `[\w.-]+`로 넓혔다. 조각으로 이어 붙인 열쇠(따옴표 안의 `gallery.`만 있는 것, `` `gallery.${…}` ``)가 있으면 실패하는 시험을 더했다. 지금 코드에는 없어 통과한다.
