# 073 구현 — 백업 내보내기와 가져오기

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/backup.ts` | 생성 | 파일 형식(`BACKUP_PARTS`, `BACKUP_VERSION`), 저장소에서 읽기(`readTags`·`readThumbnails`·`readFolders`·`readSettings`), 개수(`partCounts`), 파일 글과 이름(`backupText`·`backupFileName`), 파일 읽기와 항목 검사(`parseBackupText`: 묶음 값은 객체일 때만, 항목 안 값 하나라도 틀리면 항목 전체를 건너뛰고 셈), 동기화 쓰기 계획과 한도 검사(`planSyncImport`, 바이트는 크롬이 세는 대로 `syncItemBytes`), 지울 항목은 같은 `set`에 빈 값(`EMPTY_ITEM`)으로 넣어 한 번에 쓰고 그 뒤 아직 빈 값인 것만 지우기(`writeSyncPlan`), 화면 설정 항목(`settingsItems`, 폴더마다 보기를 폴더 키 → 이 PC 폴더로), 사진 data URL 바꾸기 | R2~R7 |
| `src/gallery/backup-window.ts` | 생성 | 백업 창(다섯 체크, 개수, 모두 체크로 열림, 하나도 없으면 내보내기 꺼짐, Enter는 체크) · `파일에서 가져오기`(파일 고르기, 아닌 파일·더 새 파일·빈 파일 알림) · 가져오기 창(파일에 든 묶음만 보임, 만든 때) | R1, R4, R5 |
| `src/gallery/gallery.ts` | 수정 | `photoGroups`·`folderIdsByKey`·`backupCounts`·`backupData`·`exportBackup`(`gallery.ts:2302-2387`), `importBackup`(사진·설정을 먼저 준비 → 태그 `flush` → 동기화 계획·`writeSyncPlan` → 사진 → 설정 → 다시 열기, `gallery.ts:2408`), `sayImportDone`(`gallery.ts:2455`, 불러오기 끝 `gallery.ts:515`), `startBackupWindow` 연결 | R2~R7 |
| `src/gallery/photo-store.ts` | 수정 | `importedPhoto`(그림인지 확인, 1280×720 안의 WebP는 그대로, 아니면 `preparePhoto`), `PhotoStore.entries()`(모든 사진 Blob) | R3, R5, R6 |
| `src/storage/thumbnail-store.ts` | 수정 | `storedChoice`·`toStored`·`Choice`를 내보냄(백업이 저장 값을 같은 규칙으로 읽고 씀) | R3, R5 |
| `src/storage/metadata-store.ts` | 수정 | `newRevision`을 내보냄(가져온 태그 문서의 리비전) | R5, R7 |
| `src/gallery/index.html` | 수정 | 설정 패널의 `#backup-button`(단축키와 초기화 사이), `#backup-dialog`(숨긴 `#backup-file` 포함), `#import-dialog`(`#import-from`) | R1, R4, R8 |
| `src/gallery/palette.ts` | 수정 | 백업 단추를 누르면 패널을 닫음 | R1 |
| `src/gallery/gallery.css` | 수정 | 백업 창: 초기화 창 틀에 체크는 강조색, 숨긴 묶음, 왼쪽 `파일에서 가져오기`, 만든 때 줄. 환영 창 머리 주석을 072에 맞춤(072 ISSUE-001) | R1, R9 |
| `src/gallery/messages.ts` | 수정 | `settings.backup`, `backup.*`, `import.*`(한국어·영어, 개수는 영어 단수) | R8 |
| `tests/unit/backup.test.ts` | 생성 | 읽기, 개수, 파일 글·이름, 거부·건너뛰기(항목 전체), 객체가 아닌 묶음, 동기화 계획(덮어쓰기·그대로 두기·폴더 지우기·고른 묶음만·한도·태그 읽기 불가·틀린 항목의 지금 값 유지), 지울 항목을 같은 `set`에 빈 값으로 쓰기(한도를 지키는 가짜 저장소), 크롬처럼 바이트 세기(크롬 156에서 잰 값), `<` 때문에 크롬 셈으로만 한도를 넘는 가져오기, `set`이 어떤 이유로 거부되든 바뀌지 않음(분당 쓰기 한도), `set` 뒤 빈 값만 지우기(다른 PC의 쓰기는 그대로, 지우기가 실패하면 없음으로 읽힘), 화면 설정 항목, data URL (22개) | R2~R7 |
| `tests/e2e/backup.spec.ts` | 생성 | 창·개수·Enter·내보내기 꺼짐, 전체·일부 내보내기 파일 내용, 모두 초기화 뒤 가져와 되살리기, 일부 묶음만 가져오기, 건너뛴 개수 알림, 아닌 파일·더 새 파일 (2개) | R1~R6 |
| `tests/e2e/palette.spec.ts`, `tests/e2e/top-bar.spec.ts` | 수정 | 설정 패널의 자리·Tab 순서에 백업 단추 | R1 |
| `docs/PRIVACY.md` | 수정 | 백업 파일 줄과 초기화 문단(한국어·영어) | R9 |
| `docs/DECISIONS.md` | 수정 | `백업 내보내기와 가져오기 (073)` 절, 068 절에 "(072에서 건너뛰기 뺌)"(072 ISSUE-001) | R9 |
| `docs/HANDOFF.md` | 수정 | 제목 073 이후, 병합 목록, 백업 줄, 초기화 줄의 설정 열쇠 안내, 시험 수(단위 414·브라우저 252), 다음 번호 074, 4단계 9번 끝남, 남는 데이터 | R9 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 073, §7.4·§15 백업에 073 | R9 |

## 설계와 달라진 점

- 없음. 리뷰 1차 뒤 고친 것: 지울 항목을 먼저 지우고 씀(ISSUE-001), 항목 안 값 하나라도 틀리면 항목 전체를 건너뜀(ISSUE-002), `DESIGN.md`의 설계와 이유에 묶음 값은 객체일 때만(ISSUE-003)과 16칸을 세는 방법(ISSUE-004)을 적음. 리뷰 2차 뒤 고친 것: 바이트를 크롬이 세는 대로 세고, `set`이 거부되면 지운 항목을 되돌림(ISSUE-006). 리뷰 3차 뒤 고친 것: 지울 항목을 따로 지우지 않고 같은 `set`에 빈 값으로 넣어, `set`이 어떤 이유로 거부되든 아무것도 바뀌지 않게 함(되돌리기는 없앰. ISSUE-006·ISSUE-007). 그래서 R7의 "가져온 뒤"를 `set` 직후(빈 값 포함)로 밝혀 적음: 빈 값을 지운 뒤에는 한도 안이어도 `set` 직후 한도를 넘으면(빈 값 하나에 키 길이 + 1바이트, 항목 하나) 크롬이 그 `set`을 거부하므로 미리 거부함. 시험 수(단위 414·브라우저 252)는 리뷰의 전체 `npm run check`로 확인한다.
