# 073 FIXES

## ISSUE-001

- 수정: 지울 항목을 먼저 `remove` 한 번, 그다음 `set` 한 번으로 쓰는 `writeSyncPlan`(`src/gallery/backup.ts:454-468`)을 두고, `importBackup`이 그것으로 씀(`src/gallery/gallery.ts:2437`). 가져온 뒤가 한도 안이면 지운 뒤도, 쓴 뒤도 한도 안이다(항목 수도 같음). 단위 시험 `tests/unit/backup.test.ts:337`(크롬처럼 한도를 넘는 쓰기를 거부하는 가짜 저장소: `set`을 먼저 하면 거부되고 `writeSyncPlan`은 통과)을 더함. 크롬에서도 리뷰의 S2와 같은 경우(102,000바이트, 폴더 이미지 주소를 지우고 898자 썸네일 주소를 더함)를 임시 탐침으로 돌려 `가져왔습니다.`와 101,912바이트를 확인. `DESIGN.md`의 설계 "동기화 쓰기"와 R7 검증 방법, `docs/DECISIONS.md` 073 절도 고침. 커밋 58b8c78.

## ISSUE-002

- 수정: 썸네일·폴더 항목 안에서 이 버전이 아는 이름(썸네일 `url`·`text`·`color`, 폴더 `color`·`shape`·`text`·`url`)의 값이 하나라도 규칙에 맞지 않으면 항목 전체를 건너뛰고 셈(`src/gallery/backup.ts:302-334`, `parseThumbnail`·`parseFolder`). 건너뛴 항목의 키는 동기화 계획에 들지 않으므로 지금 값은 그대로다. 단위 시험: `tests/unit/backup.test.ts:214`(B10과 같은 `{text:'abc', color:'nope'}`, B9와 같은 `{color:'nope', shape:'film'}`가 통째로 빠지고 세어짐)과 `:325`(B9 입력을 계획까지 돌려 `fc`·`fs`가 그대로). `DESIGN.md`의 "값 검사"와 R6 검증 방법, `docs/DECISIONS.md`도 고침. 커밋 58b8c78.

## ISSUE-003

- 수정: 동작은 그대로 두고, `DESIGN.md` 설계 "파일 형식"에 "묶음 값이 객체일 때만 그 묶음이 든 것으로 보고(배열·null·글자·수는 없는 묶음), 사진 묶음 안 `bookmarks`·`folders`가 객체가 아니면 빈 것으로 본다"를 적음(R4 검증 방법도). `src/gallery/backup.ts` 머리 주석과 `parseBackupText` 주석(`:243-250`), `docs/DECISIONS.md`도 맞춤. 단위 시험 `tests/unit/backup.test.ts:249`로 B7·B8을 고정. 커밋 58b8c78.

## ISSUE-004

- 수정: 동작은 그대로 두고, `DESIGN.md` 설계 "한도"를 실제로 세는 방법으로 고침(태그 문서 항목을 뺀 항목이 496개를 넘지 않게 셈. 스토어는 하나씩 더할 때 모든 항목으로 세 가져오기가 몇 개 더 받을 수 있지만, 태그 문서는 많아야 14칸이라 태그 자리는 늘 남음). `planSyncImport` 주석, 단위 시험 주석, `docs/DECISIONS.md`, `IMPLEMENTATION.md`의 "설계와 달라진 점"도 맞춤. 커밋 58b8c78.

## ISSUE-005

- 반박: 지워지는 값은 이 버전이 보이지 못하는 값(모르는 색, 069부터 기본으로 보이는 067의 옛 모양)이라 가져오기 전후 화면이 같다. 폴더 색·모양 저장소(`FolderValueStore`, `src/storage/folder-color-store.ts`)도 색이나 모양을 하나 바꿀 때마다 같은 값을 버리므로 이 작업이 새로 만든 동작이 아니다. 폴더 묶음이 비어 있을 때 `fc`·`fs`를 다시 쓰는 것도 같은 값을 쓰는 것이라 보이는 차이가 없다.

## ISSUE-006

- 수정: 두 가지를 고침. 커밋 41c2c35.
  - 한도 셈: 바이트를 크롬이 세는 대로 세는 `syncItemBytes`(`src/gallery/backup.ts:382-428`)를 두고 `planSyncImport`의 한도 검사가 그것으로 셈(`:497`). 크롬의 JSON은 `<`·U+2028·U+2029를 6바이트, 짝 없는 서로게이트를 3바이트로 쓰고, 32비트를 넘는 수는 실수로 쓴다(가장 짧은 숫자, 10^12 이상과 10^-6 미만은 지수, 아니면 `.0`). 크롬 156에서 39가지 값을 `getBytesInUse`로 재어 맞춤. codec의 `itemBytes`는 스토어들이 쓰므로 바꾸지 않음.
  - 되돌리기: `writeSyncPlan`(`:524-548`)이 `set`이 거부되면 지운 항목을 읽어 둔 값으로 한 번에 되돌려 씀(그사이 다른 PC가 그 키에 쓴 것은 덮지 않음). 되돌리기까지 거부되면 지운 채 남고, 어느 쪽이든 `set`의 오류를 알림. `importBackup`이 읽어 둔 값을 넘김(`src/gallery/gallery.ts:2436-2439`).
  - 단위 시험 `tests/unit/backup.test.ts:365`(크롬에서 잰 바이트), `:395`(`<` 때문에 크롬 셈으로만 한도를 넘으면 거부), `:409`(거부되면 되돌림, 다른 PC의 쓰기는 그대로, 되돌리기도 거부되면 지운 채)를 더함.
  - 크롬 탐침(리뷰의 LT와 같은 꼴: `<` 12자 썸네일 글자 25개, 폴더 이미지, 102,000바이트)에서 `가져오지 못했습니다: 동기화 저장 공간의 한도를 넘습니다`, 다시 열리지 않음, 저장소 그대로(102,000바이트, `fl.abcdef01` 있음). 같은 파일을 100,000바이트에서 가져오면 `가져왔습니다.`, 100,827바이트.
  - `DESIGN.md`의 "동기화 쓰기"·"한도"와 R7 검증 방법, `docs/DECISIONS.md` 073 절, `IMPLEMENTATION.md`, `docs/HANDOFF.md`(단위 413)도 고침.
- 수정(3차 리뷰에서 다시 열림 뒤): 크롬 셈은 그대로 두고(`src/gallery/backup.ts:382-428`, 한도 검사 `:508`), 남은 부분(먼저 지운 항목만 사라짐)을 ISSUE-007과 함께 고침. 커밋 cb2b229. 지울 항목을 따로 지우지 않고 가져오기의 `set` 하나에 빈 값으로 넣으므로, 그 `set`이 어떤 이유로 거부되든 아무것도 바뀌지 않음(아래 ISSUE-007). 크롬 탐침(리뷰의 LT 입력)은 cb2b229 빌드에서도 `가져오지 못했습니다: 동기화 저장 공간의 한도를 넘습니다`, 바뀐 항목 없음, 102,000바이트 그대로.

## ISSUE-007

- 수정: 커밋 cb2b229.
  - 쓰기: `writeSyncPlan`(`src/gallery/backup.ts:526-546`)이 계획을 `set` 한 번으로 씀. 지울 항목은 `planSyncImport`(`:452`, `drop` `:461`)가 같은 `set`에 빈 값 `EMPTY_ITEM`(`0`, `:433`)으로 넣고, `set`이 끝나면 아직 `0`인 것만 `remove` 한 번으로 지움(그사이 다른 PC가 쓴 키는 그대로). 크롬은 `set`을 통째로 받거나 거부하므로 분당 쓰기 한도를 포함해 어떤 이유로 거부되든 아무것도 바뀌지 않음. 먼저 지우기와 되돌리기(`putBack`)는 없앰. 뒤의 `remove`가 실패하면 빈 값이 남지만 폴더 글자·이미지(`storedFolderLook`), 색·모양(`parseFolderValues`), 내보내기(`readFolders`)가 모두 없음으로 읽음.
  - 한도: `set` 직후(빈 값 포함)로 셈. 그래서 빈 값을 지운 뒤에는 한도 안이어도 `set` 직후 한도를 넘으면 미리 거부함(크롬도 그 `set`을 거부함). R7의 "가져온 뒤"를 이 뜻으로 밝혀 적음.
  - `importBackup`(`src/gallery/gallery.ts:2436-2438`)은 읽어 둔 값을 넘기지 않음.
  - 단위 시험 `tests/unit/backup.test.ts:349`(한도 가까이에서 빈 값을 같은 `set`에 넣어 가져와짐, 빈 값이 없으면 거부), `:416`(ISSUE-007 입력: 모든 `set`을 거부하고 `remove`는 받는 가짜 저장소에서 아무것도 바뀌지 않음), `:431`(`set` 뒤 빈 값만 지움, 다른 PC의 쓰기는 그대로, 지우기가 실패해도 없음으로 읽힘). 단위 전체 414개 통과, `npm run build`, `tests/e2e/backup.spec.ts` 2개 통과.
  - 크롬 탐침(cb2b229 빌드): 리뷰의 minute-import(그 분에 `set`이 거부될 때까지 쓴 뒤 가져오기)에서 `가져오지 못했습니다: This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.`, 바뀐 항목 없음(`fl.abcdef01`·`fs` 그대로). 경계: `set` 직후 크롬 셈 102,400바이트면 `가져왔습니다.`(뒤에 `fl.abcdef01`을 지워 102,388), 102,401이면 한도 알림·바뀐 항목 없음, 빈 값을 지운 뒤 102,400(`set` 직후 102,412)도 한도 알림·바뀐 항목 없음.
  - `DESIGN.md`의 R7·"동기화 쓰기"·"한도"·R7 검증 방법, `docs/DECISIONS.md:466`, 주석(`backup.ts:429-451`·`:526-534`, `gallery.ts`의 `importBackup` 주석), `IMPLEMENTATION.md`, `docs/HANDOFF.md`(단위 414)도 고침.
