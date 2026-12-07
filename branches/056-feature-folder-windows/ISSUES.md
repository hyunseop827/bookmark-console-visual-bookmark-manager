# 056 ISSUES

## ISSUE-001 (차단) 수식 키·가운데 버튼 열기가 새 창을 만들지 않음
- 상태: 수정됨
- 관련 R: R6
- 위치: `src/gallery/gallery.ts:1548`(수식 키·가운데 버튼 경로가 `fresh` 없이 `openFolder(id)`를 불러 `windows.showing(id)`가 그 창을 앞으로 올림), 독 단추는 `gallery.ts:225`에서 `fresh: true`
- 기대: DESIGN R6과 설계와 이유("수식 키·가운데 버튼·독의 `새 창으로 열기`로 새 창", "이미 열린 같은 폴더면 앞으로"는 갤러리에만 적힘)대로 새 창.
- 실제(E1): 음악 창에서 재즈를 Ctrl·가운데 버튼·Shift로 열면, 재즈가 이미 `folder-window-2`에 열려 있을 때 창 수 2개 그대로이고 `folder-window-2`가 활성만 됨. 같은 상황에서 독 `새 창으로 열기`는 `folder-window-3`을 새로 만듦.
- 근거: 경계 값 E1.

## ISSUE-002 (차단) 활성 타일을 더블클릭해 연 창이 바로 비활성이 됨
- 상태: 수정됨
- 관련 R: R1, R5, 설계와 이유
- 위치: `src/gallery/folder-windows.ts:176-178`(document pointerdown → `lower()`)와 `src/gallery/dock.ts:190-193`(이미 고른 타일은 첫 누르기에서 열림)
- 기대: 설계와 이유 "처음 열린 창은 바로 활성이다(마우스로 열어 포커스가 갤러리 타일에 남아도). 그래서 열자마자 Esc로 닫을 수 있다."
- 실제(E7, E6): 이미 고른 갤러리 폴더 타일을 더블클릭하면 첫 누르기로 창이 열리고, 이어지는 둘째 pointerdown이 갤러리를 활성으로 만들어 `data-front=gallery`, 활성 창 없음, 창은 어두움. Esc로 닫히지 않음. 둘째 창(공부)도, 마우스로 닫아 포커스가 타일에 돌아온 뒤 다시 더블클릭할 때도 같음.
- 근거: 경계 값 E7, E6.

## ISSUE-003 (차단) 활성 창을 닫아도 다음 앞 창이 활성이 되지 않음
- 상태: 수정됨
- 관련 R: R5, R7, 설계와 이유
- 위치: `src/gallery/folder-windows.ts:118-122`(close 처리), `src/gallery/gallery.ts:692`(`focusTile(opener)`), `folder-windows.ts:179-181`(focusin → `lower`). 마우스로 닫을 때는 크롬 dialog가 `show()` 때의 포커스(갤러리 타일)로 포커스를 되돌림.
- 기대: 설계와 이유 "창을 닫을 때 그 창이 활성이고 포커스가 그 안(또는 없음)이었으면 다음 앞 창이 활성이 된다." 이 경우 음악 창이 활성.
- 실제: 음악·공부 창, 공부 활성에서 공부 제목 줄을 누른 뒤 Esc(E2a), 공부 안 타일을 누른 뒤 Esc(E2b), 공부 목록 빈 곳을 눌러 포커스가 DIALOG일 때 Esc(E2d), 닫기 단추를 마우스로(E2c) 모두 포커스가 갤러리 공부 타일(10), `data-front=gallery`, 활성 창 없음, 음악 창 어두움. 다음 Esc는 아무것도 닫지 않음.
- 근거: 키보드로 닫을 때는 R7(포커스를 타일로)과 R4(갤러리 포커스면 갤러리 활성)가 이 설계 문장과 충돌한다. 코드나 DESIGN 중 하나를 맞춰야 한다.

## ISSUE-004 (차단) 사본 창 `크게`가 기억된 자리를 지움
- 상태: 수정됨
- 관련 R: R1, 설계와 이유("옮기거나 크기를 바꾼 창의 자리가 다음에 처음 열 자리로 기억")
- 위치: `src/gallery/folder-window.ts:160-163`의 `save()`. 사본 창은 `placeAt`만 써서 `normal`이 없음(`folder-windows.ts:159`).
- 기대: 사본 창을 크게 했다가 되돌려도 기억된 자리 P = {40,400,520,360}이 남음. 044에서 창 하나일 때도 크게·되돌리기 뒤 자리가 남았음.
- 실제(E3): 사본 창 `크게` 뒤 `gallery.folderWindow`는 `{"maximized":true}`, 되돌린 뒤 `null`. 다시 불러온 뒤 첫 창은 126,180 800×600(기본 자리).
- 근거: 경계 값 E3.

## ISSUE-005 (차단) 기둥 밖 배경을 눌러도 갤러리가 활성이 되지 않음
- 상태: 수정됨
- 관련 R: R4, 요청 5
- 위치: `src/gallery/folder-windows.ts:172-175`(`onGallery`가 `.home-main, .gallery-header`만 봄)
- 기대: 요청 "폴더를 켜두고 뒤에 배경을 누르면 … 배경이 최상단"대로 갤러리 활성.
- 실제(E5): 1440×1000에서 왼쪽 여백 (20,300), (20,900)과 독 앞 틈 (1042,300)은 `elementFromPoint`가 모두 `DIV.home`. 이 자리를 누르면 `data-front=window`, 공부가 계속 활성(`.home`의 padding 48px·gap 24px).
- 근거: 경계 값 E5.
