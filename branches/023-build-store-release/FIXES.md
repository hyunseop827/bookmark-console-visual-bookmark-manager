# 023 FIXES

## ISSUE-001
- 수정: scripts/build.mjs에서 `--out`이 빈 값이거나 프로젝트 폴더·그 상위 폴더·`src/`(안쪽 포함)를 가리키면 아무것도 지우지 않고 오류로 끝냄. 시험 tests/unit/release.test.ts "refuses to build into the project..."(`--out=`, `.`, `..`, `src`, `src/gallery`). 커밋 a3e37cb.

## ISSUE-002
- 수정: DESIGN.md 설계와 이유에 "스크립트 옵션" 항목(용도, 프로젝트 기준 상대 경로, 모르는 옵션 오류, 위험한 출력 폴더 거부)을 더하고, 두 스크립트 머리 주석에도 적음. 모르는 옵션 오류 시험 추가. 커밋 a3e37cb.

## ISSUE-003
- 수정: DESIGN.md 스크린샷 항목을 "예시 북마크·폴더(이모지 아이콘)를 넣고(태그는 카드에 보이지 않으므로 넣지 않음)"로 고침. 커밋 a3e37cb.

## ISSUE-004
- 반박: docs/HANDOFF.md는 병합 뒤 main에서 읽는 문서라, 이 작업과 함께 병합될 때의 상태를 적는다(021까지의 HANDOFF도 같은 방식). 병합 전에 이 문장이 보이는 곳은 작업 브랜치뿐.

## ISSUE-005
- 수정: docs/STORE.md 짧은 설명을 "개발자 서버 없이 크롬 동기화로만 저장합니다."로(저장 방식만 말함). 커밋 a3e37cb.

## ISSUE-001 (다시 열림 뒤)
- 수정: scripts/build.mjs `tempFolder`가 `--out`을 링크를 푼 실제 경로로 바꿔, 시스템 임시 폴더 안쪽일 때만 받음(그 밖은 지우기 전에 오류). 막을 곳 대신 허용할 곳만 정해 대소문자 변형·상위 폴더도 거부. 시험에 `SRC`, `Src/gallery`, `dist2`, 임시 폴더 자체, `/` 추가. DESIGN.md 스크립트 옵션 항목 고침. 커밋 a072310.

## ISSUE-006
- 수정: docs/HANDOFF.md와 IMPLEMENTATION.md 변경 표의 시험 수를 249로. 커밋 a072310.

## ISSUE-007
- 수정: docs/STORE.md 짧은 설명을 "개발자 서버 없이 내 브라우저와 크롬 동기화에만 저장합니다."로. 커밋 a072310.

## ISSUE-008
- 수정: scripts/build.mjs `within`이 `..` 자체나 `..${sep}`로 시작할 때만 밖으로 봄(`..review`는 안). 시험 "takes a folder inside the temporary folder whose name starts with '..'". DESIGN.md 스크립트 옵션 항목. 커밋 302165b.

## ISSUE-009
- 수정: 실제 경로가 프로젝트 안이거나 프로젝트를 품으면(대소문자 무시) 임시 폴더 안이어도 거부. 시험 "refuses the project even when the temporary folder holds it"(TMPDIR=프로젝트 상위에서 `src`, `.`, 상위 폴더). 시험 수 251로 HANDOFF·변경 표 고침. 커밋 302165b.
