# 001 개발 기반 세팅
상태: 병합 가능

## A 1차

대상 커밋: 669345d (리뷰: 서브 에이전트)

R별 판정:
- R1 참: `npm ci` 뒤 `dist/stale.txt`를 둔 채 빌드하면 사라지고, 다섯 파일과 소스맵 2개가 생김(소스맵은 DESIGN 설계와 이유에 있음)
- R2 참: `dist/manifest.json`이 MV3, 모듈 서비스 워커 `background.js`, action 있음, `minimum_chrome_version` "114", 권한 없음. 원본과 `cmp` 같음
- R3 참: `npm run typecheck` 종료 코드 0, `tsc --listFilesOnly`에 src·tests·설정 파일 포함
- R4 참: `npm test` 3 passed
- R5 참: `npm run test:e2e` 빌드 뒤 smoke 1 passed(서비스 워커로 확장 ID, 제목·h1 `북마크 갤러리`)
- R6 참: PROJECT_CONTEXT §17에 설치·빌드·타입 검사·단위·브라우저 시험·전체 확인·실제 실행·빌드 결과물이 있고 `미정` 없음, 명령이 package.json 스크립트와 맞음
- R7 참: 네 경로가 `.gitignore` 1~4줄에 걸림

실행한 확인:
- 다시 읽기: DESIGN.md(R 7개), IMPLEMENTATION.md(변경 표 16개 경로), `.workflow/PROJECT_CONTEXT.md` §17, README-workflow.md(규칙 문서 아님, CHANGELOG·CONTRIBUTING 없음)
- diff: `git diff --name-status main...669345d` 16개 파일(A 15, M 1)이 변경 표와 같음 / `git diff main...669345d -- . ':!package-lock.json'` 본문 읽음, `git diff main...669345d | wc -l` 2390줄 / `git diff 669345d HEAD --name-status` 기록 문서 3개만
- 빌드·시험: `rm -rf node_modules dist && npm ci` 성공 / `npm run build` built dist/ / `npm run typecheck` EXIT=0 / `npm test` 3 passed / `npm run test:e2e` 1 passed / `npm run check` CHECK_EXIT=0 / `git check-ignore -v node_modules/ dist/ test-results/ playwright-report/` 네 경로 모두 걸림. 설정 파일 확인(공통 지침 3절): 이전 결과물 지우고 `npm ci`·빌드·전체 시험·브라우저 실제 실행 통과
- 경계 값: 하위 폴더에 남은 낡은 파일(`dist/gallery/sub/old.txt`) → 사라져야 함 → 사라짐 / 다른 cwd에서 `node .../scripts/build.mjs` → 저장소 dist에 빌드 → 파일 7개 / 연속 두 번 빌드 → 둘 다 성공 → 성공 / dist 없는 상태 → 새로 만듦 → 만들어짐 / 빌드 실패의 종료 코드 전달은 소스를 고쳐야 해서 확인 안 함
- 실행·검증 명령: §17 명령 모두 실행해 통과, `sed -n '/## 17/,$p' .workflow/PROJECT_CONTEXT.md | grep -n 미정` 출력 없음
- A 확인: `git diff --name-only 669345d HEAD -- . ':!branches/'` 출력 없음(0줄)

발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 669345d

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
