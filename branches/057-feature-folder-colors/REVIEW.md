# 057 폴더 색
상태: A 작업

## 서브 에이전트 1차

대상 커밋: 10c92ca (리뷰: 서브 에이전트)

R별 판정:
- R1 참: e2e 1번(독 단추 순서, 창 제목, 견본 9개, 기본 골라짐). E: 기타 북마크 독 ["열기","색 바꾸기"], 창 제목 ‘기타 북마크’ 폴더 색. K: 영어 "Change color", Color of “A”, Default (by name)·Red….
- R2 거짓: 보통 입력(누르기·기본·방향키·Enter·Esc, A1~A3 빠른 연속 키)은 맞으나 방향키를 1분 안에 120번 넘게(키를 4~5초 누름) 누르면 색이 적용되지 않음(ISSUE-001).
- R3 참: 새로 고친 뒤 유지, `fc` 하나·8자리 키, 기본이면 항목 없음, 다른 PC 값 바로 보임, J 잘못된 `fc`는 오류 없이 무시. 지운 폴더 색이 남음(ISSUE-002).
- R4 참: 단위 시험, F 빈 이름·2000자·특수문자 이름도 8자리 키·새로 고친 뒤 유지.
- R5 참(확인한 경우): e2e 2번, I 색 있는 하위 폴더의 부모를 옮기거나 닫힌 동안 부모 이름을 바꿔도 따라감. 지운 폴더 색 자리로 이름을 바꾸면 남은 색을 받음(ISSUE-002).
- R6 참: e2e 창·하위 폴더 종이 `data-color`, K 계산값(라이트 색 있음 64/80/66 vs 기본 42/80/66, 다크 56/47/31 vs 36/30/15), M 창 아이콘 빨강 rgb(228, 93, 88)·색 없음 rgb(93, 156, 255).
- R7 참: H1(용량 102,388B)·H2(항목 496개) 모두 `폴더 색을 저장하지 못했습니다: 폴더 색을 더 저장할 자리가 동기화 저장 공간에 없습니다.`, 타일 색·`fc` 그대로.
- R8 참: `npm run build`, `npm run check` 통과(타입 검사, 단위 339, 브라우저 196).

실행한 확인:
- 다시 읽기: `ls branches/057-feature-folder-colors/ && git status --short && git log --oneline -3 && ls` → 문서 3개, 깨끗함, HEAD 10c92ca. DESIGN·IMPLEMENTATION·PROJECT_CONTEXT 읽음, 코드 읽기(gallery.ts 불러오기·색, topLevel, css 색 값, 저장소, 시험)
- diff: `git diff --name-status main...10c92ca && git diff --stat main...10c92ca && cat package.json && ls docs README* CONTRIBUTING* CHANGELOG* 2>/dev/null` → 19개 파일(831+/25−), `CONTRIBUTING*` glob 없음으로 종료 코드 1(출력 정상). `git diff main...10c92ca`(77.7KB 전체), `git diff main...10c92ca -- src/ | head -700` → 읽음. 변경 표 파일 모두 있음, 규칙 문서 없음
- 빌드·시험: `npm run build 2>&1 | tail -20` → `built dist/`. `npm run check > …/check.log 2>&1; echo "exit $?"` → tsc 통과, Test Files 30, Tests 339, 브라우저 196 passed (6.5m), exit 0
- 경계 값: 스크래치 e2e(A1~A3, B, C, E, F, H1, H2, I, J, K, L, M, N, N0, N2, O) — 위 판정과 ISSUE-001~006
- 실행·검증 명령: §17 명령이 package.json scripts와 모두 맞음

발행한 ISSUE: ISSUE-001~003(차단), ISSUE-004~006(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
