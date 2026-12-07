# 055 ISSUES

## ISSUE-001 (차단) 720px 이하에서 시간 글자가 26px
- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/gallery.css:2507-2509`(`@media (max-width: 720px) .home-clock-time { font-size: 26px }`)
- 기대: R6에 폭 조건이 없으므로 시간 글자는 늘 28px 이상.
- 실제: 720px 이하에서 26px(720·400px에서 측정).
- 근거: 이 26px은 IMPLEMENTATION 표에만 있고 DESIGN의 설계와 이유·R6에는 없다.

## ISSUE-002 (차단) 긴 단축키에서 독 안 키 안내 이름이 말줄임 없이 잘림
- 상태: 확인됨
- 관련 R: R1, 요청의 "가독성"
- 위치: `src/gallery/gallery.css:1229-1243`(`.dock-keys .key-legend-item`의 `overflow: hidden; white-space: nowrap`, `.dock-keys kbd { flex: none }`)
- 기대: 요청도 DESIGN도 정하지 않음. 다만 바꿀 수 있는 키(049 keyName이 허용하는 수식키 조합)를 바꾸면 따라가야 하고, 이전 맨 아래 안내에서는 이름이 끝까지 보였다.
- 실제: `Ctrl+Alt+Shift+ScrollLock` → 항목이 넘쳐(scrollWidth 195 > 146) "검색"이 안 보임. `Ctrl+Alt+Shift+F11` → ko "새 …", en "Ne"까지만. en `Shift+Insert` → "Shortcuts" 끝이 잘림. 말줄임표 없이 잘린다(글이 익명 flex 항목이라 `text-overflow`가 듣지 않음). 900px의 맨 아래 안내에서는 모두 보인다.
- 근거: 이 작업이 새로 만든, 쓰는 쪽에 보이는 동작인데 DESIGN 설계와 이유에 없다. 스크린샷 `scratchpad/rv055/p2/keys-ko-a.png`, `keys-en-a.png`.

## ISSUE-003 (차단) DESIGN의 `margin-top: auto`와 실제 `margin-top: 16px`이 다름
- 상태: 확인됨
- 관련 R: R2
- 위치: `branches/055-feature-clock-and-dock-keys/DESIGN.md:31`, `src/gallery/gallery.css:1217-1227`
- 기대(DESIGN): 독 안 키 안내를 `margin-top: auto`로 독 맨 아래에 둔다.
- 실제: `.dock-keys`는 `margin-top: 16px`이고, 맨 아래에 놓이는 것은 형제 `.dock-item`(`flex: 1 1 auto`)·`.dock-library`(`flex: 1`)가 늘어나기 때문이다.
- 근거: 동작 결과는 같지만 IMPLEMENTATION의 "설계와 달라진 점"에 없다.

## ISSUE-004 (권고) 낡은 문서·주석
- 상태: 확인됨
- 관련 R: R3
- 위치: `docs/HANDOFF.md:8`("메시지는 키 안내 위 알림"), `src/gallery/gallery.css:403`("the key guide along the bottom"), `:638`("a toast above the key guide"), `:1291`("above the key guide")
- 기대: 1001px 이상에서는 맨 아래 키 안내가 없으니 그에 맞는 글.
- 실제: 이 작업이 고친 줄·파일에 예전 글이 남음.
- 근거: 리뷰 diff 읽기.

## ISSUE-005 (차단) 독이 숨은 동안 단축키가 바뀌면 다시 넓혀도 긴 항목을 다시 재지 않음
- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/shortcuts-window.ts:86-88`(`fitDockKeys`), `:77`, `:96`
- 기대: 한 칸에 안 들어가는 항목은 줄 전체를 쓰고 키와 이름이 다 보인다(R2, DESIGN "독 폭이 바뀌면 다시 잰다").
- 실제: 1440 → 900 좁힘 → 새 폴더를 `Ctrl+Alt+Shift+F11`로 바꿈 → 1440 넓힘이면 그 항목이 한 칸에 남고 "새.."로 잘린다(label 17px, 필요 36px). 다른 탭이 저장한 경우도 같다. 새로 고침하면 바로잡힌다.
- 근거: 1000px 이하에서는 `clientWidth`가 0이라 `renderLegend`의 `fitDockKeys(true)`가 바로 돌아가고 `fittedWidth`가 예전 302로 남는다. 새로 그린 항목에는 wide 클래스가 없고, 다시 넓히면 ResizeObserver의 `fitDockKeys()`가 302 = 302라 재지 않는다. 새 시험은 새로 고치기만 해서 이 경로를 보지 못한다. 스크린샷 `scratchpad/rv055r2/keys-b-after-widen.png`.

## ISSUE-006 (차단) R6의 위치 문장이 720px 이하에서 맞지 않음
- 상태: 확인됨
- 관련 R: R6
- 위치: `branches/055-feature-clock-and-dock-keys/DESIGN.md:24`(R6), `src/gallery/gallery.css:2504`·`:2534`(720px 이하 `.gallery-search-box { order: 3; flex-basis: 100% }`)
- 기대(R6 문장): 시계 묶음은 검색 칸 오른쪽, `설정` 단추 왼쪽.
- 실제: 720px 이하에서 검색 칸이 시계 아래 줄 전체로 내려가고 시계는 왼쪽 위(x=16). 721px 이상은 맞다.
- 근거: 이 배치는 main에도 있는 기존 동작이고 이 작업은 바꾸지 않았다. 다만 R6에 폭 조건이 없고 이번 수정이 "어느 폭에서나"를 더해 720px 이하도 R6 범위가 됐다. 고칠 곳은 R6(또는 설계와 이유)의 폭 범위 문장이다.

## ISSUE-007 (차단) R6의 자리 문장이 영어의 긴 날짜에서 맞지 않음
- 상태: 확인됨
- 관련 R: R6
- 위치: `branches/055-feature-clock-and-dock-keys/DESIGN.md:24`(R6), `src/gallery/gallery.css:508`(`.gallery-search-box { flex: 1 1 320px }`), `:548`(`.gallery-tools`의 `flex-wrap: wrap`), `:156-162`(`.palette-box`의 `padding-left: 18px`·세로 줄), `:461`(날짜 자간 0.06em)
- 기대(R6): 721px 이상에서는 시계 묶음이 검색 칸 오른쪽. 720px 이하에서는 시계 묶음과 `설정`이 위 줄에 있고 시계 묶음이 `설정` 왼쪽.
- 실제(영어, `12:59 PM`): `Wednesday, September 30`일 때 721·740px에서 시계 묶음과 `설정`이 검색 칸 아래 줄 왼쪽(x=48)으로 내려가고 757px부터 오른쪽. 320px에서는 `설정`이 시계 아래 줄로 내려가고 세로 줄이 홀로 남음, 349px부터 옆. 2026년 날짜로 721px 97일, 740px 17일, 750px 6일이 검색 칸 오른쪽이 아니고, 320px 57일, 340px 8일 `설정`이 옆에 오지 않음. 760px·360px은 0일.
- 근거: R6은 폭 범위를 언어·날짜 조건 없이 적었다. 스크린샷 `scratchpad/rv055r3/clock-en-09-30-{721,740,320}.png`. main에서도 같은 줄바꿈이 나는지는 main에서 실행해 봐야 안다.

## ISSUE-008 (차단) 721~756px 영어 긴 날짜에서 검색 칸보다 날짜가 먼저 줄어듦
- 상태: 수정됨
- 관련 R: R6
- 위치: `src/gallery/gallery.css:508`(`.gallery-search-box { flex: 1 1 320px }`), `:548-555`(`.gallery-tools`: flex-shrink 기본 1, `min-width: 0`), `:574-583`(721px 이상 규칙), 시험 `tests/e2e/language.spec.ts:94-130`(721px 이상에서 날짜 잘림을 보지 않음)
- 기대: R6 "721px 이상에서는 … 검색 칸이 먼저 줄어들어(최소 160px)", 설계와 이유 "아주 좁은 창에서 … 날짜만 말줄임", 말줄임 범위는 720px 이하 "약 350px 미만".
- 실제: 721px에서 검색 칸이 302px인데 날짜가 "Wednesday, Septemb…"(164/181px). 2026년 기준 721px 90일, 730px 46일, 740px 16일, 750px 4일.
- 근거: 두 flex 항목이 모두 flex-shrink 1이라 넘치는 폭을 basis 비율로 나눠 함께 줄어듦. 도구 묶음이 줄지 않게 흉내 내면 해결(검색 칸 285px, 날짜 전체). 스크린샷 `scratchpad/rv055r4/en-0930-721.png`.

## ISSUE-009 (차단) 동기화 경고 줄이 보이면 시간이 경고 줄과 겹치고 날짜가 크게 잘림
- 상태: 수정됨
- 관련 R: R6
- 위치: `src/gallery/gallery.css:557-560`(`.gallery-tools .home-status { flex-wrap: nowrap; min-width: 0 }`), `:562-566`
- 기대: 요청·DESIGN이 정하지 않음. 기존 동작(main `gallery.css:470-475`, 3180b72)은 `.home-status`가 wrap이라 경고 줄이 시계 아래로 내려감.
- 실제: 영어 360px "PM"이 빨간 점·"Check saving"과 겹치고 날짜 "Wednesda…". 영어 721px 시간이 빨간 점과 3px, 한국어 721px 8px 겹침. 영어는 800px부터 날짜가 잘림.
- 근거: 6015411이 바꾼, 쓰는 쪽에 보이는 동작인데 설계와 이유에 없음. 기존 동작이 깨졌고 R6 "날짜는 아래 줄"·말줄임 범위와도 어긋남. 스크린샷 `scratchpad/rv055r4/sync-en-360.png`, `sync-en-721.png`, `sync-ko-721.png`.

## ISSUE-010 (권고) DECISIONS.md에 이번에 정한 머리글 배치가 없음
- 상태: 수정됨
- 관련 R: R6
- 위치: `docs/DECISIONS.md:294-299`("시계와 독 안의 키 안내 (055)")
- 기대: `docs/HANDOFF.md:4`의 "정한 결정은 `docs/DECISIONS.md`"에 따라 이번 머리글 배치(721px 이상 한 줄·검색 칸 최소 160px, 시계·`설정` 줄바꿈 없음·좁으면 날짜 말줄임)가 결정 문서에 있음.
- 실제: 055 절에 시계 모양만 있고 배치 결정은 없음.
- 근거: `git diff 3180b72...6015411 --stat`에 DECISIONS.md가 없음.

