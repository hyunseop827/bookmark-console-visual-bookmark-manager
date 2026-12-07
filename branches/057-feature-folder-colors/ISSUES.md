# 057 ISSUES

## ISSUE-001 (차단) 방향키로 미리 볼 때마다 storage.sync에 바로 써서 분당 쓰기 한도를 넘김
- 상태: 수정됨
- 관련 R: R2, PROJECT_CONTEXT §4("`chrome.storage.sync` 쓰기는 반드시 모아서(debounce/배치) 처리한다")
- 위치: `src/gallery/gallery.ts:1592`(방향키 keydown이 누를 때마다 `takeColor`), `:1573`(`takeColor`가 `folderColors.set`), `src/storage/folder-color-store.ts:60`, `:86`(바로 씀), `gallery.ts:1578`(저장 전에 `aria-checked`를 바꾸고 실패해도 되돌리지 않음)
- 기대(R2): 방향키로 옮긴 견본의 색이 바로 그 폴더에 보인다.
- 실제(경계 값 O, 40ms 간격 ArrowRight 140번): 골라진 견본은 teal인데 타일 색 없음, `fc` 없음, 알림 `폴더 색을 저장하지 못했습니다: This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.` 그 1분 동안 다른 동기화 저장(태그·썸네일)도 같은 한도를 나눠 써 실패할 수 있음(확인하지 않음).
- 근거: DESIGN의 "손으로 하나씩 바꾸므로 바로 쓴다"는 방향키 미리 보기에는 맞지 않음.

## ISSUE-002 (차단) 지운 폴더의 색이 `fc`에 남는 동작이 설계와 이유에 없음
- 상태: 수정됨
- 관련 R: R3, R5
- 위치: `src/gallery/gallery.ts:388`(`rememberColoredFolders`는 id만 지움), `:337`(`colorMoves`도 지운 폴더를 다루지 않음), `src/storage/folder-color-store.ts`(정리하는 곳 없음)
- 기대: 요청·DESIGN 모두 지울 때의 결과를 정하지 않음(이 작업으로 생긴, 쓰는 쪽에 보이는 동작).
- 실제: B(빨강 '음악'을 지운 뒤 `fc` {"24a73154":"red"}가 남고, 같은 자리에 '음악'을 새로 만들면 빨강), C(파랑 'b'를 지우고 빨강 'a'를 'b'로 바꾸면 그 폴더가 파랑, 빨강은 옛 키에 남아 `fc` {"3080b7af":"blue","c799c246":"red"}, R5와 달리 색이 따라가지 않는 것으로 보임), L(지우기를 되돌리면 색도 돌아옴).
- 근거: 남는 동작(되돌리기 복원 포함)을 설계에 적거나 정리하는 동작을 정해야 함.

## ISSUE-003 (차단) 다른 PC의 색 변경이 진행 중인 이름 바꾸기 칸을 닫고 쓰던 이름을 저장함
- 상태: 수정됨
- 관련 R: 기존 동작(편집 중에는 동기화 변경을 미룸)
- 위치: `src/gallery/gallery.ts:1970`(`folderColors.onChange`가 `editing`을 보지 않고 바로 `render()`). 기존은 미룸: `onTagsChanged`(`:1021`), `onThumbnailsChanged`(`:1197`), `scheduleReload`(`:1007`)
- 기대: 기존처럼 편집이 끝난 뒤 반영.
- 실제: N('음악'을 F2로 '음악 새이름'까지 입력한 중에 다른 PC가 그 폴더 색을 바꾸면 입력 칸이 사라지고 이름이 '음악 새이름'으로 저장됨), N2(그 타일 안 하위 폴더 색이 바뀌어도 같음, 상관없는 폴더면 칸이 남음), 대조 N0(다른 북마크가 바뀌면 칸이 남음). 끌기 중에도 같은 경로로 다시 그려질 수 있음(확인하지 않음).
- 근거: 경계 값 N, N2, N0.

## ISSUE-004 (권고) 쓰지 않는 메시지 키
- 상태: 수정됨
- 관련 R: 없음
- 위치: `src/gallery/messages.ts:146` `color.list`
- 기대·실제: 어디서도 쓰지 않음.
- 근거: 검색 결과.

## ISSUE-005 (권고) STORE.md 권한 설명이 그대로
- 상태: 수정됨
- 관련 R: R3, R5
- 위치: `docs/STORE.md:49`(`storage` 권한 설명)
- 기대·실제: 폴더 색(sync)과 `folderColorIds`(local)가 없음. PRIVACY.md는 고침.
- 근거: 문서 읽기.

## ISSUE-006 (권고) 비활성 창 아이콘이 어두워지지 않음
- 상태: 수정됨
- 관련 R: R6
- 위치: `src/gallery/gallery.css:2206`(056의 비활성 창 아이콘 규칙 `:2090` `--text-faint`와 우선순위가 같고 뒤에 있음)
- 기대·실제: 색 있는 창은 비활성이어도 아이콘이 색 그대로(M: 갤러리를 누른 뒤 class "folder-window"인데 아이콘 rgb(228, 93, 88)). 의도라면 DESIGN에 한 줄.
- 근거: 경계 값 M.
