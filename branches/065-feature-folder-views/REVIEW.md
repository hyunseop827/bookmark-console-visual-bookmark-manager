# 065 폴더마다 보기
상태: 병합 가능

## A 1차

대상 커밋: 5a4459a (리뷰: 서브 에이전트 1명, 코드 읽기만. 사용자 요청으로 검증을 가볍게 함)

### R별 판정

- R1 참: 창 메뉴로 그 창 목록만 바뀌고 `#cards`는 그대로(`views.spec.ts:136`). 같은 폴더를 보이는 다른 창도 함께 바뀜(ISSUE-001 수정, `gallery.ts:1140`, 코드 읽기).
- R2 참: 홈 보기 변경 시 자기 보기 없는 창이 따라감(:136).
- R3 참: 새로 고침 뒤 유지, 홈과 같게면 `gallery.folderViews`가 지워짐(:136), `parseFolderViews` 단위 2개.
- R4 참: `gallery.ts:870`이 놓는 목록의 `data-view`로 앞·뒤를 정함(코드 읽기, 기존 목록 끌기 시험 통과).
- R5 참: 36px 아이콘 메뉴, 자기 보기면 강조색(스크린샷 한 장), 머리글 끌기·두 번 누르기에서 `select` 제외, `folder-windows.spec.ts:347` 통과.
- R6 참: `view.home`·`window.view` 한국어·영어(i18n 단위 시험), DECISIONS 065 절, HANDOFF(단위 385·브라우저 244), PRIVACY, PROJECT_CONTEXT 상태 줄.
- R7 참: 아래 빌드·시험.

### 실행한 확인

- 다시 읽기: DESIGN·IMPLEMENTATION의 `경로:줄`을 `grep -n`으로 맞춰 봄.
- diff: `git diff --stat main...5a4459a` → 소스 7개, 시험 4개, 문서 4개, 기록 폴더.
- 빌드·시험: `npm run check`(0fcb139) → 타입 검사 통과, 단위 385개 통과, 브라우저 242개 통과·2개 실패(`dock-editors.spec.ts:396`, `window-dock.spec.ts:241`: 머리글 고정 자리를 누르다 메뉴로 밀린 `새 폴더` 단추를 누름). 시험 자리만 옮긴 5a4459a에서 `npx playwright test tests/e2e/dock-editors.spec.ts:396 tests/e2e/window-dock.spec.ts:241` → 2개 통과. 소스는 0fcb139와 같음.
- 경계 값: `parseFolderViews`의 null·빈 글·깨진 JSON·배열·문자열·null·숫자·보기 아닌 값(단위). 420px 창 머리글(`folder-windows.spec.ts:347`).
- 실행·검증 명령: 없음

### 발행한 ISSUE·찾은 문제

- ISSUE-001 (권고) 같은 폴더를 보이는 두 창 중 한 창에서 보기를 바꾸면 다른 창은 그대로. 고쳐 확인됨.

## 최종 확인

대상 커밋: 5a4459a

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
