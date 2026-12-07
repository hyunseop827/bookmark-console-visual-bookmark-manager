# 057 ISSUES

## ISSUE-001 (차단) 방향키로 미리 볼 때마다 storage.sync에 바로 써서 분당 쓰기 한도를 넘김
- 상태: 확인됨
- 관련 R: R2, PROJECT_CONTEXT §4("`chrome.storage.sync` 쓰기는 반드시 모아서(debounce/배치) 처리한다")
- 위치: `src/gallery/gallery.ts:1592`(방향키 keydown이 누를 때마다 `takeColor`), `:1573`(`takeColor`가 `folderColors.set`), `src/storage/folder-color-store.ts:60`, `:86`(바로 씀), `gallery.ts:1578`(저장 전에 `aria-checked`를 바꾸고 실패해도 되돌리지 않음)
- 기대(R2): 방향키로 옮긴 견본의 색이 바로 그 폴더에 보인다.
- 실제(경계 값 O, 40ms 간격 ArrowRight 140번): 골라진 견본은 teal인데 타일 색 없음, `fc` 없음, 알림 `폴더 색을 저장하지 못했습니다: This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.` 그 1분 동안 다른 동기화 저장(태그·썸네일)도 같은 한도를 나눠 써 실패할 수 있음(확인하지 않음).
- 근거: DESIGN의 "손으로 하나씩 바꾸므로 바로 쓴다"는 방향키 미리 보기에는 맞지 않음.

## ISSUE-002 (차단) 지운 폴더의 색이 `fc`에 남는 동작이 설계와 이유에 없음
- 상태: 확인됨
- 관련 R: R3, R5
- 위치: `src/gallery/gallery.ts:388`(`rememberColoredFolders`는 id만 지움), `:337`(`colorMoves`도 지운 폴더를 다루지 않음), `src/storage/folder-color-store.ts`(정리하는 곳 없음)
- 기대: 요청·DESIGN 모두 지울 때의 결과를 정하지 않음(이 작업으로 생긴, 쓰는 쪽에 보이는 동작).
- 실제: B(빨강 '음악'을 지운 뒤 `fc` {"24a73154":"red"}가 남고, 같은 자리에 '음악'을 새로 만들면 빨강), C(파랑 'b'를 지우고 빨강 'a'를 'b'로 바꾸면 그 폴더가 파랑, 빨강은 옛 키에 남아 `fc` {"3080b7af":"blue","c799c246":"red"}, R5와 달리 색이 따라가지 않는 것으로 보임), L(지우기를 되돌리면 색도 돌아옴).
- 근거: 남는 동작(되돌리기 복원 포함)을 설계에 적거나 정리하는 동작을 정해야 함.

## ISSUE-003 (차단) 다른 PC의 색 변경이 진행 중인 이름 바꾸기 칸을 닫고 쓰던 이름을 저장함
- 상태: 확인됨
- 관련 R: 기존 동작(편집 중에는 동기화 변경을 미룸)
- 위치: `src/gallery/gallery.ts:1970`(`folderColors.onChange`가 `editing`을 보지 않고 바로 `render()`). 기존은 미룸: `onTagsChanged`(`:1021`), `onThumbnailsChanged`(`:1197`), `scheduleReload`(`:1007`)
- 기대: 기존처럼 편집이 끝난 뒤 반영.
- 실제: N('음악'을 F2로 '음악 새이름'까지 입력한 중에 다른 PC가 그 폴더 색을 바꾸면 입력 칸이 사라지고 이름이 '음악 새이름'으로 저장됨), N2(그 타일 안 하위 폴더 색이 바뀌어도 같음, 상관없는 폴더면 칸이 남음), 대조 N0(다른 북마크가 바뀌면 칸이 남음). 끌기 중에도 같은 경로로 다시 그려질 수 있음(확인하지 않음).
- 근거: 경계 값 N, N2, N0.

## ISSUE-004 (권고) 쓰지 않는 메시지 키
- 상태: 확인됨
- 관련 R: 없음
- 위치: `src/gallery/messages.ts:146` `color.list`
- 기대·실제: 어디서도 쓰지 않음.
- 근거: 검색 결과.

## ISSUE-005 (권고) STORE.md 권한 설명이 그대로
- 상태: 확인됨
- 관련 R: R3, R5
- 위치: `docs/STORE.md:49`(`storage` 권한 설명)
- 기대·실제: 폴더 색(sync)과 `folderColorIds`(local)가 없음. PRIVACY.md는 고침.
- 근거: 문서 읽기.

## ISSUE-006 (권고) 비활성 창 아이콘이 어두워지지 않음
- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/gallery.css:2206`(056의 비활성 창 아이콘 규칙 `:2090` `--text-faint`와 우선순위가 같고 뒤에 있음)
- 기대·실제: 색 있는 창은 비활성이어도 아이콘이 색 그대로(M: 갤러리를 누른 뒤 class "folder-window"인데 아이콘 rgb(228, 93, 88)). 의도라면 DESIGN에 한 줄.
- 근거: 경계 값 M.

## ISSUE-007 (차단) 이름을 맞바꾸거나 연달아 바꾼 것이 한 번에 잡히면 색이 사라지고 다른 폴더로 감
- 상태: 확인됨
- 관련 R: R5
- 위치: `src/gallery/folder-colors.ts:84-90`(`colorMoves`의 holders 규칙), `src/storage/folder-color-store.ts:69-75`(`move`가 이미 덮어쓴 `next`에서 `next.get(from)`를 읽음)
- 기대: 이름을 맞바꾸거나 연달아 바꿔도 각 폴더가 자기 색을 지킨다(R5, 닫힌 동안 포함).
- 실제: S1(닫힌 동안 맞바꾸기: 음악 id 5 → tmp, 공부 id 7 → 음악, tmp → 공부 → 5 색 없음, 7 red, `fc` {"24a73154":"red"}), S2(닫힌 동안 공부 → 과학, 음악 → 공부 → 5 색 없음, 7 red, `fc` {"9d40d687":"red"}), S3(S2를 열린 상태에서 한 번에 → 같음), U(단위: moves [{a→b},{b→a}] → `fc` {"aaaaaaaa":"red"}, 기대 {"bbbbbbbb":"red","aaaaaaaa":"blue"}). S4(열린 상태에서 하나씩)는 맞음.
- 근거: 이번 수정으로 `colorMoves`가 색 있는 키로도 옮기게 되어 한 배치 안에 한 옮기기의 `to`가 다른 옮기기의 `from`인 사슬이 나오는데, `move`가 차례로 적용해 앞의 옮기기가 뒤 옮기기의 원래 색을 덮어씀(결과가 id 순서에 따라 다름). 10c92ca에서는 이 경우 옮기기를 건너뛰어 색이 이름 자리에 남았음(코드로 추론).

## ISSUE-008 (권고) DECISIONS.md에 이번에 정한 세 가지가 없음
- 상태: 확인됨
- 관련 R: ISSUE-001·002·003
- 위치: `docs/DECISIONS.md:309-315` "폴더 색 (057)"
- 기대·실제: `docs/HANDOFF.md:4` "정한 결정은 `docs/DECISIONS.md`"인데 창이 닫힐 때 한 번 저장, 지운 폴더의 색을 남기고 되돌리기로 복원, 편집·끌기 중에는 미룸이 없음.
- 근거: 문서 읽기.

## ISSUE-009 (권고) 주석과 DESIGN 한 줄이 바뀐 동작과 맞지 않음
- 상태: 확인됨
- 관련 R: ISSUE-001·002
- 위치: `src/storage/folder-color-store.ts:3-4`, `:59`, `src/gallery/gallery.ts:1547` 주석, `branches/057-feature-folder-colors/DESIGN.md:30` "따라가기"의 "(새 키에 이미 색이 있으면 그 색을 둠)"
- 기대·실제: "하나씩 손으로 바꾸니 바로 씀", "방향키가 바로 고름", "새 키에 색이 있으면 둠"이 바뀐 동작(닫을 때 저장, 남은 색은 비킴)과 맞지 않음. DESIGN은 다음 줄 "다만…"으로 보충될 뿐.
- 근거: 문서·코드 읽기.

## ISSUE-010 (차단) 기록 문서가 e2e 시험 내용과 다름
- 상태: 확인됨
- 관련 R: R5, ISSUE-007
- 위치: `branches/057-feature-folder-colors/DESIGN.md:53`(R5 검증 방법 "e2e — … 닫힌 동안 두 폴더의 이름을 맞바꾸거나 연달아 바꿔도 자기 색"), `IMPLEMENTATION.md:16`(e2e 내용 "닫힌 동안 이름 맞바꾸기·연달아 바꾸기")
- 기대: e2e에 닫힌 동안 사슬(b → c, a → b) 시험이 있거나 문서가 맞바꾸기만 적음.
- 실제: `tests/e2e/folder-colors.spec.ts:205`는 맞바꾸기 하나뿐, 사슬은 단위 `tests/unit/folder-colors.test.ts:108-121`에만 있음. FIXES ISSUE-007도 e2e는 맞바꾸기만 적음.
- 근거: 시험 목록 grep. 동작은 E2에서 맞음.

## ISSUE-011 (권고) 쌍둥이 중 하나의 이름만 바꿔도 그대로 둔 다른 하나가 함께 쓰던 색을 잃음
- 상태: 확인됨
- 관련 R: R5
- 위치: `src/storage/folder-color-store.ts:81`(옮기는 `from` 키를 지움), `colorMoves`는 `to`만 다른 폴더가 쓰는지 봄
- 기대·실제(E9): 같은 부모의 '음악' 둘(a, b)이 빨강을 나눠 쓰다가 닫힌 동안 b → 미술이면 b(미술) 빨강, a(음악) 색 없음, `fc` {"41972e37":"red"}. DESIGN "색을 새 키로 옮긴다"대로면 맞으나 "같은 이름 둘은 같은 색을 나눠 쓴다"와 R5 어디에도 손대지 않은 폴더의 색이 빠진다는 말이 없음.
- 근거: 10c92ca부터 있던 동작, ISSUE-007 수정이 만든 것은 아님. 의도한 동작이면 DESIGN "키"나 "따라가기"에 한 줄.

