# 055 ISSUES

## ISSUE-001 (차단) 720px 이하에서 시간 글자가 26px
- 상태: 수정됨
- 관련 R: R6
- 위치: `src/gallery/gallery.css:2507-2509`(`@media (max-width: 720px) .home-clock-time { font-size: 26px }`)
- 기대: R6에 폭 조건이 없으므로 시간 글자는 늘 28px 이상.
- 실제: 720px 이하에서 26px(720·400px에서 측정).
- 근거: 이 26px은 IMPLEMENTATION 표에만 있고 DESIGN의 설계와 이유·R6에는 없다.

## ISSUE-002 (차단) 긴 단축키에서 독 안 키 안내 이름이 말줄임 없이 잘림
- 상태: 수정됨
- 관련 R: R1, 요청의 "가독성"
- 위치: `src/gallery/gallery.css:1229-1243`(`.dock-keys .key-legend-item`의 `overflow: hidden; white-space: nowrap`, `.dock-keys kbd { flex: none }`)
- 기대: 요청도 DESIGN도 정하지 않음. 다만 바꿀 수 있는 키(049 keyName이 허용하는 수식키 조합)를 바꾸면 따라가야 하고, 이전 맨 아래 안내에서는 이름이 끝까지 보였다.
- 실제: `Ctrl+Alt+Shift+ScrollLock` → 항목이 넘쳐(scrollWidth 195 > 146) "검색"이 안 보임. `Ctrl+Alt+Shift+F11` → ko "새 …", en "Ne"까지만. en `Shift+Insert` → "Shortcuts" 끝이 잘림. 말줄임표 없이 잘린다(글이 익명 flex 항목이라 `text-overflow`가 듣지 않음). 900px의 맨 아래 안내에서는 모두 보인다.
- 근거: 이 작업이 새로 만든, 쓰는 쪽에 보이는 동작인데 DESIGN 설계와 이유에 없다. 스크린샷 `scratchpad/rv055/p2/keys-ko-a.png`, `keys-en-a.png`.

## ISSUE-003 (차단) DESIGN의 `margin-top: auto`와 실제 `margin-top: 16px`이 다름
- 상태: 수정됨
- 관련 R: R2
- 위치: `branches/055-feature-clock-and-dock-keys/DESIGN.md:31`, `src/gallery/gallery.css:1217-1227`
- 기대(DESIGN): 독 안 키 안내를 `margin-top: auto`로 독 맨 아래에 둔다.
- 실제: `.dock-keys`는 `margin-top: 16px`이고, 맨 아래에 놓이는 것은 형제 `.dock-item`(`flex: 1 1 auto`)·`.dock-library`(`flex: 1`)가 늘어나기 때문이다.
- 근거: 동작 결과는 같지만 IMPLEMENTATION의 "설계와 달라진 점"에 없다.

## ISSUE-004 (권고) 낡은 문서·주석
- 상태: 수정됨
- 관련 R: R3
- 위치: `docs/HANDOFF.md:8`("메시지는 키 안내 위 알림"), `src/gallery/gallery.css:403`("the key guide along the bottom"), `:638`("a toast above the key guide"), `:1291`("above the key guide")
- 기대: 1001px 이상에서는 맨 아래 키 안내가 없으니 그에 맞는 글.
- 실제: 이 작업이 고친 줄·파일에 예전 글이 남음.
- 근거: 리뷰 diff 읽기.
