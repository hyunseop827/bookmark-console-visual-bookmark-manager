# 026 폴더 모양 타일
상태: 병합 가능

## A 1차

- 대상 커밋: d707840 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: render.ts `createPaper`·`createFolderCard`(탭 `::before`, `.folder-papers`, `.folder-flap`), gallery.ts `tilesOf` `slice(0, FOLDER_PREVIEWS)`, 종이 썸네일은 카드와 같은 `thumbnailSources`. E1~E4·E11, folders.spec 통과.
  - R2 참: `icon-picker.ts`·`folder-icon.ts`와 시험 삭제, 버튼 `card-edit`·`card-delete` 2개, `EditKind`에서 `icon` 빠짐. 남은 주석 2곳은 ISSUE-001.
  - R3 참: `folderName`이 타일·경로·확인 문구·정렬(`tileKey`)에. E5·E8·E15.
  - R4 참: 입력란은 이모지 포함 전체 이름, 저장 그대로(E6·E7·e2e). 앞뒤 공백 자름은 ISSUE-002.
  - R5 참: `signatureOf`에 처음 항목. redraw.spec, E9·E10·E13.
  - R6 참: 토큰만(`--flap-shadow` 새로), 라이트·다크 화면에서 폴더로 읽힘.
  - R7 참: `npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...d707840` → 17개, 변경 표 14개 모두 있음. `git diff main...d707840` → 1901줄 전부.
  - 빌드·시험: `npm run check` → 종료 0, 타입 통과, 17 files·243 passed, 브라우저 87 passed (4.1m). `git grep -n -e "folder-icon" -e "icon-picker" -e "folderLabel" -e "splitFolderIcon" -e "아이콘 바꾸기" -e "folder icon" d707840 -- src tests scripts docs | grep -v "DECISIONS.md"` → 주석 2곳(render.ts:79, thumbnail-editor.ts:1).
  - 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.ts`(셋째 실행 통과). E1 빈 폴더 → 종이 0·덮개 1 → 같음. E2 항목 1개 → 종이 1 → 1(기울기 none, 정하지 않음). E3 [공백 이름 폴더, 빈 제목 북마크, 유튜브, 4번째] → 3장·첫 장 작은 폴더 → 같음. E4 빈 제목 북마크 → 호스트 첫 글자 → ["Z","Y"]. E11 유튜브 종이 → 카드와 같은 썸네일 → i.ytimg hqdefault. E5 이름 `​ ` → 넷 모두 `이름 없는 폴더` → 같음. E15 `🎵 노래` → 확인·경로에 이모지 → 같음. E10 4번째 항목 이름 변경 → 유지 → 유지. E9 4번째를 맨 앞으로 → 새로 → 새로·["F","Z"]. E13 처음 항목 하위 폴더 이름 변경 → 새로 → 새로. E6 `"  ⭐  "` 저장 → 입력 그대로 → `"⭐"`(ISSUE-002). E7 빈 이름 → `""`·`이름 없는 폴더` → 같음. E8 이름순 정렬 → 이모지 포함 ko 정렬 → 같음.
  - 실행·검증 명령: §17이 package.json scripts와 맞음.
- 발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고)

## A 2차

- 대상 커밋: 4cd6d0d (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 d707840, ISSUE-001·002)
  - ISSUE-001 고쳐짐(예): render.ts:79·thumbnail-editor.ts:1 주석 정리, `git grep -n -i -E "icon-picker|아이콘 (버튼|판)|folder-icon" 4cd6d0d -- src tests` 0건, 변경 표 반영.
  - ISSUE-002 고쳐짐(예): DESIGN R4 문구가 inline-edit.ts:81 `trim()`과 맞음.
  - R2 참(folders.spec.ts:461 버튼 2개), R4 참(folders.spec.ts:464-471), R7 참. R1·R3·R5·R6은 이번 차이와 무관(전체 시험 통과).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff d707840...4cd6d0d --stat`, `git diff d707840...4cd6d0d` → 4개 파일 +5 −4. `git diff --stat 4cd6d0d HEAD -- . ':!branches'` → 없음.
  - 빌드·시험: `npm run build` → built dist/. `npm run check 2>&1 | tail -25` → 브라우저 87 passed (5.0m). `npm test 2>&1 | grep -E "Test Files|Tests "` → 17 files, 243 passed.
  - 경계 값: `"  ⭐  "` → R4대로 `"⭐"` → 실행하지 않고 inline-edit.ts:81 `trim()`으로 확인. 그 밖에 관련 입력 없음(주석·문서만 바뀜).
  - 실행·검증 명령: 볼 것에 들지 않음.
  - A 확인: `git diff --name-only 4cd6d0d HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 4cd6d0d

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
