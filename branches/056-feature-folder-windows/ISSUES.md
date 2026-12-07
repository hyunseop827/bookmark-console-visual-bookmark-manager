# 056 ISSUES

## ISSUE-001 (차단) 수식 키·가운데 버튼 열기가 새 창을 만들지 않음
- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/gallery.ts:1548`(수식 키·가운데 버튼 경로가 `fresh` 없이 `openFolder(id)`를 불러 `windows.showing(id)`가 그 창을 앞으로 올림), 독 단추는 `gallery.ts:225`에서 `fresh: true`
- 기대: DESIGN R6과 설계와 이유("수식 키·가운데 버튼·독의 `새 창으로 열기`로 새 창", "이미 열린 같은 폴더면 앞으로"는 갤러리에만 적힘)대로 새 창.
- 실제(E1): 음악 창에서 재즈를 Ctrl·가운데 버튼·Shift로 열면, 재즈가 이미 `folder-window-2`에 열려 있을 때 창 수 2개 그대로이고 `folder-window-2`가 활성만 됨. 같은 상황에서 독 `새 창으로 열기`는 `folder-window-3`을 새로 만듦.
- 근거: 경계 값 E1.

## ISSUE-002 (차단) 활성 타일을 더블클릭해 연 창이 바로 비활성이 됨
- 상태: 확인됨
- 관련 R: R1, R5, 설계와 이유
- 위치: `src/gallery/folder-windows.ts:176-178`(document pointerdown → `lower()`)와 `src/gallery/dock.ts:190-193`(이미 고른 타일은 첫 누르기에서 열림)
- 기대: 설계와 이유 "처음 열린 창은 바로 활성이다(마우스로 열어 포커스가 갤러리 타일에 남아도). 그래서 열자마자 Esc로 닫을 수 있다."
- 실제(E7, E6): 이미 고른 갤러리 폴더 타일을 더블클릭하면 첫 누르기로 창이 열리고, 이어지는 둘째 pointerdown이 갤러리를 활성으로 만들어 `data-front=gallery`, 활성 창 없음, 창은 어두움. Esc로 닫히지 않음. 둘째 창(공부)도, 마우스로 닫아 포커스가 타일에 돌아온 뒤 다시 더블클릭할 때도 같음.
- 근거: 경계 값 E7, E6.

## ISSUE-003 (차단) 활성 창을 닫아도 다음 앞 창이 활성이 되지 않음
- 상태: 확인됨
- 관련 R: R5, R7, 설계와 이유
- 위치: `src/gallery/folder-windows.ts:118-122`(close 처리), `src/gallery/gallery.ts:692`(`focusTile(opener)`), `folder-windows.ts:179-181`(focusin → `lower`). 마우스로 닫을 때는 크롬 dialog가 `show()` 때의 포커스(갤러리 타일)로 포커스를 되돌림.
- 기대: 설계와 이유 "창을 닫을 때 그 창이 활성이고 포커스가 그 안(또는 없음)이었으면 다음 앞 창이 활성이 된다." 이 경우 음악 창이 활성.
- 실제: 음악·공부 창, 공부 활성에서 공부 제목 줄을 누른 뒤 Esc(E2a), 공부 안 타일을 누른 뒤 Esc(E2b), 공부 목록 빈 곳을 눌러 포커스가 DIALOG일 때 Esc(E2d), 닫기 단추를 마우스로(E2c) 모두 포커스가 갤러리 공부 타일(10), `data-front=gallery`, 활성 창 없음, 음악 창 어두움. 다음 Esc는 아무것도 닫지 않음.
- 근거: 키보드로 닫을 때는 R7(포커스를 타일로)과 R4(갤러리 포커스면 갤러리 활성)가 이 설계 문장과 충돌한다. 코드나 DESIGN 중 하나를 맞춰야 한다.

## ISSUE-004 (차단) 사본 창 `크게`가 기억된 자리를 지움
- 상태: 확인됨
- 관련 R: R1, 설계와 이유("옮기거나 크기를 바꾼 창의 자리가 다음에 처음 열 자리로 기억")
- 위치: `src/gallery/folder-window.ts:160-163`의 `save()`. 사본 창은 `placeAt`만 써서 `normal`이 없음(`folder-windows.ts:159`).
- 기대: 사본 창을 크게 했다가 되돌려도 기억된 자리 P = {40,400,520,360}이 남음. 044에서 창 하나일 때도 크게·되돌리기 뒤 자리가 남았음.
- 실제(E3): 사본 창 `크게` 뒤 `gallery.folderWindow`는 `{"maximized":true}`, 되돌린 뒤 `null`. 다시 불러온 뒤 첫 창은 126,180 800×600(기본 자리).
- 근거: 경계 값 E3.

## ISSUE-005 (차단) 기둥 밖 배경을 눌러도 갤러리가 활성이 되지 않음
- 상태: 확인됨
- 관련 R: R4, 요청 5
- 위치: `src/gallery/folder-windows.ts:172-175`(`onGallery`가 `.home-main, .gallery-header`만 봄)
- 기대: 요청 "폴더를 켜두고 뒤에 배경을 누르면 … 배경이 최상단"대로 갤러리 활성.
- 실제(E5): 1440×1000에서 왼쪽 여백 (20,300), (20,900)과 독 앞 틈 (1042,300)은 `elementFromPoint`가 모두 `DIV.home`. 이 자리를 누르면 `data-front=window`, 공부가 계속 활성(`.home`의 padding 48px·gap 24px).
- 근거: 경계 값 E5.

## ISSUE-006 (차단) 사본을 닫는 중 다른 창이 앞으로 올라오면 엉뚱한 창이 목록에서 빠짐
- 상태: 확인됨
- 관련 R: R5, R7 (ISSUE-003의 수정에서 생김)
- 위치: `src/gallery/folder-windows.ts:132-145`(`at`를 `win.dialog.close()` 전에 구함), `:122-124`(focusin → `raise`)
- 기대: 남은 맨 앞 창이 활성이고 Esc나 닫기 단추로 닫힌다.
- 실제: P1(음악 창에서 Cmd+재즈로 사본을 열고 마우스로 닫은 뒤 Esc, 이어 음악 닫기 단추 → 음악 창이 열린 채 `data-front=""`), P2(재즈 안 타일에서 Esc 두 번 → 둘째 Esc 뒤 음악 창이 열린 채), P3(음악·재즈(Cmd)·공부(갤러리) 뒤 재즈를 마우스로 닫음 → 음악이 z12·활성, 공부 z10·비활성). 남은 음악 창은 목록 밖이라 새로 고칠 때까지 닫히지 않음.
- 근거: 크롬은 dialog를 닫을 때 `show()` 때 포커스가 있던 곳(창 안에서 연 창은 다른 창의 타일)으로 포커스를 되돌린다. 닫는 도중 그 창의 focusin이 `raise()`로 `order`를 바꾸고, 이어지는 `order.splice(at, 1)`가 다른 창을 빼며 `active`는 닫힌 창이 된다.

## ISSUE-007 (차단) 독 단추가 갤러리 타일 단추를 코드로 누르면 갤러리 누르기로 취급됨
- 상태: 확인됨
- 관련 R: R4 (ISSUE-002·005의 수정에서 생김)
- 위치: `src/gallery/folder-windows.ts:198-204`(코드로 부른 `click()`(detail 0)도 갤러리 누르기로 봄), `src/gallery/dock.ts:210`(갤러리 타일 단추를 `.click()`으로 누름)
- 기대: 독을 누르면 활성은 그대로.
- 실제: Q12. 갤러리 북마크 A를 고르고 음악 창 제목 줄을 눌러 창 활성, 독 `지우기` → 바로 `gallery`, 취소해도 남고, Esc로 창이 닫히지 않음. 독 `새 탭에서 열기`(`a.card-link.click()`)도 코드상 같음. T 키(`palette-button.click()`)도 같은 원인이지만 끝 상태는 이전과 같음.
- 근거: 경계 값 Q12.

## ISSUE-008 (차단) 경로 단계를 가운데 버튼으로 누르면 아무 일도 없음
- 상태: 확인됨
- 관련 R: R6 (ISSUE-001 영역)
- 위치: `src/gallery/gallery.ts:679`(경로에는 `click`만 붙음), 목록은 `:1741`에서 `auxclick`도 붙음
- 기대: R6 "그냥 열면(누르기·Enter·경로 단계) … 가운데 버튼으로 열면 … 새 창".
- 실제: Q4. 창 수가 그대로.
- 근거: 경로 단계를 R6 범위에서 빼려는 뜻이었다면 R6을 고쳐야 한다.

## ISSUE-009 (차단) 처음 창이 이전 자리를 계속 붙들고 있어 기억된 자리와 어긋남
- 상태: 확인됨
- 관련 R: 설계와 이유("앞 창이 없으면 … 이 PC가 기억한 자리", "옮기거나 크기를 바꾼 창의 자리가 다음에 처음 열 자리로 기억", "앞 창 기준 자리에 놓인 창 … 크게·되돌리기 해도 기억한 자리는 남는다"), ISSUE-004 영역
- 위치: `src/gallery/folder-window.ts:263`(`normal`이 있으면 저장된 자리를 다시 읽지 않음), `:163`(`save()`가 저장된 자리보다 `normal`을 먼저 씀)
- 기대: 같은 페이지에서 다시 열면 마지막으로 옮긴 자리(Q), 앞 창 기준 자리에 다시 쓰인 처음 창을 `크게`·되돌려도 Q가 남음.
- 실제: Q8c(P {40,560,420,300}, 공부를 Q {472,612}로 옮긴 뒤 둘 다 닫고 같은 페이지에서 음악을 다시 열면 P에서 열림, 새로 고친 뒤에야 Q). P8b(앞 창 기준 자리에서 다시 쓰인 처음 창을 `크게` 하면 기억된 Q가 P로 덮임).
- 근거: 경계 값 Q8c, P8b.

## ISSUE-010 (차단) DESIGN.md 37줄이 지금 동작과 다름
- 상태: 확인됨
- 관련 R: R4
- 위치: `branches/056-feature-folder-windows/DESIGN.md:37` "갤러리 타일을 창으로 끄는 동안에도 갤러리가 활성이지만 … (어두울 뿐)"
- 기대: 문서와 동작이 같음.
- 실제: P6. click 기준으로 바뀐 뒤로는 창이 활성일 때 갤러리 타일을 끌기 시작해도 창 활성이 유지되고 어두워지지 않음.
- 근거: 문서나 코드 중 하나를 맞춰야 한다.

## ISSUE-011 (차단) 독 `이름 바꾸기`를 사람처럼 누르면 갤러리가 활성이 됨
- 상태: 확인됨
- 관련 R: R4, ISSUE-007 영역
- 위치: `src/gallery/folder-windows.ts:207-220`(`pressing`이 pointerdown 직후 `setTimeout(0)`으로 풀려, 누르기가 끝날 때(click) 코드가 옮긴 포커스를 키보드로 옮긴 포커스로 보고 `lower()`), `src/gallery/dock.ts:210`(독이 갤러리 타일의 `.card-edit`를 `.click()`), `src/gallery/gallery.ts` `openEditor`(갤러리 타일 안 이름 입력란으로 포커스)
- 기대: R4 "독 … 을 누르는 것은 활성을 바꾸지 않는다", DESIGN 41줄 "누르기가 옮긴 포커스는 활성을 바꾸지 않고, 키보드로 옮긴 포커스만 갤러리를 활성으로", ISSUE-007의 기대 "독을 누르면 활성은 그대로". 음악 창이 활성으로 남아야 함.
- 실제(E7e): 갤러리 A를 고르고 음악 창 제목 줄을 누른 뒤 독 `이름 바꾸기`를 마우스로 150ms 누르고 떼면 `data-front=gallery`, 음악 창 비활성·어두움, 포커스 `INPUT.card-rename-input`.
- 근거: 누름 시간 0인 Playwright `click()`(E7f)은 창이 활성으로 남아 결과가 누르는 시간에 따라 다름. spec 58번은 `지우기`(포커스가 대화 상자로)만 다룸. 독 `태그`도 같은 경로로 해당할 것으로 보임(코드로만 판단).

## ISSUE-012 (권고) 처음 창의 크게·되돌리기가 마지막으로 옮긴 자리를 덮음
- 상태: 확인됨
- 관련 R: ISSUE-009 영역, DESIGN 34·43줄
- 위치: `src/gallery/folder-window.ts:165`(앞 창 기준으로 놓이지 않은 창은 자기 `normal`을 저장)
- 기대·실제(E9b): P{40,560,420,300}에서 열린 처음 창(음악, 옮기지 않음), 다른 창(공부)을 Q{472,612}로 옮기면 저장 Q. 그 뒤 음악을 크게 → {P, true}, 되돌리기 → {P, false}, 다시 열 때와 새로 고친 뒤 모두 P(마지막으로 옮긴 Q가 사라짐). E9c(음악을 R로 옮긴 뒤 공부를 Q로)도 같아 크게·되돌리면 R.
- 근거: 34줄의 "크기를 바꾼"에 크게를 넣고 43줄을 예외로 읽으면 맞는 동작이나, "자기 자리가 있는 창의 크게·되돌리기는 그 창의 자리를 저장한다"가 문장으로 없음. 43줄에 한 줄 보태기를 권함.

## ISSUE-013 (차단) 독·설정에서 갤러리로 옮겨 온 포커스가 R4 문장·IMPLEMENTATION과 다르게 동작함
- 상태: 확인됨
- 관련 R: R4 (ISSUE-011의 수정에서 생김)
- 위치: `branches/056-feature-folder-windows/DESIGN.md:22`(R4 "그쪽으로 포커스가 가면 갤러리가 활성이 된다"), `IMPLEMENTATION.md:7`("키보드로 옮긴 포커스(독·설정·대화 상자·알림에서 페이지가 옮긴 포커스는 빼고)로 갤러리 활성"), `src/gallery/folder-windows.ts:220-224`(`fromAside(event.relatedTarget)`가 사용자의 Tab인지 페이지가 옮긴 것인지 가리지 않고 독·설정·대화 상자·알림에서 온 포커스를 모두 뺌)
- 기대: R4대로면 갤러리로 포커스가 가면 갤러리 활성. IMPLEMENTATION 7줄대로라도 사용자가 독에서 Tab으로 옮긴 포커스는 갤러리를 활성으로 만들어야 함.
- 실제: E11j(공부 사본 창만 열려 활성, 독 첫 단추에서 Shift+Tab → 갤러리 마지막 폴더 타일: 포커스는 갤러리인데 창 활성·밝음, Esc로 창이 닫힘), E11i(독 Esc가 포커스를 갤러리 A로 옮김 → window), E11k(설정 패널을 Esc로 닫아 포커스가 머리글 `설정`으로 → window). 키보드만 쓰면 사본 창에서 갤러리로 가는 길은 독을 거쳐야 해서(E11l) 갤러리에 처음 들어간 포커스로는 활성이 바뀌지 않음. DESIGN 41줄 "창이나 갤러리 안에서 키보드로 옮겨 온 포커스만"과는 맞아, DESIGN 안에서 R4와 41줄이 서로 다름.
- 근거: d668ff0의 focusin은 `!closing && !pressing && onGallery(target)`만 봐서 E11j에서 갤러리가 활성이 됐을 것(코드로 판단). fc9893e는 41줄만 고치고 R4와 IMPLEMENTATION 7줄은 그대로. R4·IMPLEMENTATION을 41줄에 맞추거나, 사용자가 키보드로 옮긴 포커스는 갤러리를 활성으로 보게 코드를 바꿔야 함.

## ISSUE-014 (차단) 설정에서 연 단축키 창을 닫으면 갤러리가 활성이 됨
- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/shortcuts-window.ts:254-262`(단축키 창 close 처리가 setTimeout 안에서 `#palette-button`으로 포커스를 옮김, 앞 포커스가 body라 relatedTarget null), `src/gallery/folder-windows.ts:234-238`(focusin에서 `fromAside(null)`이 false라 `lower()`), `IMPLEMENTATION.md:7`("독·설정·대화 상자·알림이 동작하며 옮긴 포커스는 빼고")도 실제와 다름
- 기대: R4 "독·설정 패널·대화 상자·알림을 누르는 것은 활성을 바꾸지 않고, 그것들이 동작하며 갤러리로 옮긴 포커스(… 설정 패널을 닫으며 돌아간 `설정` 단추)도 활성을 바꾸지 않는다"에 따라 창 활성 유지.
- 실제: E13f(T로 설정을 열고 `단축키`를 마우스로, 단축키 창 `닫기`에서 Enter), E13f2(`단축키`를 Enter로 열고 `닫기` Enter), E13f3(마우스로 열고 `닫기`를 80ms 누름) 모두 front=gallery, 활성 창 없음, 포커스 `#palette-button`, 창이 어두워짐.
- 근거: E13f4 focusin 기록 `BUTTON#palette-button <- null`. fc9893e에서도 같은 길(코드로 판단)이나 이번 커밋에서 R4가 넓어져 R4가 거짓. `?`로 연 단축키 창(E13g·E13h), 지우기 확인 창(E13m·E13n), 옮길 폴더 창(E13o)은 relatedTarget이 대화 상자 안 단추라 기대대로.

## ISSUE-015 (차단) 독이 연 갤러리 입력란을 끝내도(Esc·Enter) 창 활성이 그대로임, DESIGN 41줄 "편집을 끝냄"과 다름
- 상태: 확인됨
- 관련 R: R4 (ISSUE-014 수정에서 생김)
- 위치: `src/gallery/folder-windows.ts:236-239`(focusin이 `!tabbing && !fromGalleryOrWindow(event.relatedTarget)`면 그대로), `src/gallery/inline-edit.ts:94-96`·`src/gallery/tag-editor.ts:256-259`(입력란 form을 먼저 지운 뒤 타일로 포커스, relatedTarget은 늘 null), `src/gallery/gallery.ts:1248-1254`(저장 뒤 body에서 타일로), 문서 `branches/056-feature-folder-windows/DESIGN.md:41`("앞 포커스가 갤러리나 창 안이었던 이동(방향키, 편집을 끝냄)"은 갤러리 활성), R4 "창이나 갤러리 안에서 옮겨 온 포커스"
- 기대: DESIGN 41줄에 따라 갤러리 입력란을 끝내 갤러리 타일로 돌아온 포커스는 갤러리를 활성으로 만듦.
- 실제: E14g-esc·E14g-enter·E14m-esc 모두 front=window, 활성 `folder-window`, 창이 밝은 채. 앞 포커스가 늘 null이라 "편집을 끝냄"은 어떤 편집기에서도 갤러리를 활성으로 만들지 않음.
- 근거: focusin 기록 `A.card-link <- null`. 6598417·fc9893e에서는 같은 입력이 갤러리 활성(4차 E11g·E11h). DESIGN 41줄(필요하면 R4 괄호도)에서 "편집을 끝냄"을 빼고 편집기가 끝나며 돌아간 포커스는 앞 포커스가 없는 이동이라 활성을 바꾸지 않는다고 적거나, 코드를 문서에 맞춰야 함.

