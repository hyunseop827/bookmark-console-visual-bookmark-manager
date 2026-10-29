# 023 ISSUES

## ISSUE-001 (차단) `--out`을 검사하지 않아 프로젝트나 src가 지워짐
- 상태: 확인됨
- 관련 R: R3
- 위치: scripts/build.mjs:13-14, :19
- 기대·실제: 빈 값·루트·src 같은 경로는 거부해야 하나, `--out=`이면 프로젝트 전체, `--out src`이면 src가 지워짐(임시 사본에서 확인).
- 근거: 새 옵션이 경계 값에서 틀리게 동작.

## ISSUE-002 (차단) 명령줄 옵션 동작이 설계와 이유에 없음
- 상태: 확인됨
- 관련 R: R3, R4
- 위치: scripts/build.mjs:13, scripts/package.mjs:12-15
- 기대·실제: 모르는 옵션이면 오류 종료(main은 무시), `--out`·`--from` 상대 경로를 프로젝트 루트 기준으로 풂, build.mjs `--out` 자체가 설계와 이유에 없음.
- 근거: 쓰는 쪽에 보이는 오류·기본값이 DESIGN에 없음.

## ISSUE-003 (차단) 스크린샷에 태그가 없음
- 상태: 확인됨
- 관련 R: R5
- 위치: DESIGN.md 설계와 이유의 스크린샷 항목, scripts/screenshots.mjs:21-35,46-55
- 기대·실제: 문서는 "북마크·폴더·태그"이나 스크립트는 태그를 넣지 않음.
- 근거: 기록 문서가 실제와 다름.

## ISSUE-004 (권고) HANDOFF가 병합 전에 병합됐다고 적음
- 상태: 철회
- 관련 R: -
- 위치: docs/HANDOFF.md:3
- 기대·실제: 대상 커밋 시점에 023은 병합 전.
- 근거: main 맨 위 095d854.

## ISSUE-005 (권고) 짧은 설명의 "외부 서버 없이 크롬 동기화만"이 오해 소지
- 상태: 확인됨
- 관련 R: R6
- 위치: docs/STORE.md 짧은 설명
- 기대·실제: 유튜브 요청과 켰을 때 웹 페이지 요청이 있음. 저장 방식만 뜻하도록 다듬기.
- 근거: PRIVACY·상세 설명은 정확.

## ISSUE-006 (권고) HANDOFF·변경 표의 단위 시험 수가 247
- 상태: 확인됨
- 관련 R: R8
- 위치: docs/HANDOFF.md:18, IMPLEMENTATION.md 변경 표
- 기대·실제: a3e37cb에서 시험 2개를 더해 실제 249개.
- 근거: `npm run check` Tests 249 passed.

## ISSUE-007 (권고) 짧은 설명 "크롬 동기화로만 저장"이 저장 위치와 다름
- 상태: 확인됨
- 관련 R: R6
- 위치: docs/STORE.md:21
- 기대·실제: storage.local(gallery.ts:116,126)·IndexedDB(photo-store.ts:68)에도 저장. "내 브라우저와 크롬 동기화에만 저장"처럼.
- 근거: PRIVACY.md:13-14.

## ISSUE-008 (차단) 임시 폴더 안의 `..`로 시작하는 이름을 거부
- 상태: 확인됨
- 관련 R: R3
- 위치: scripts/build.mjs `tempFolder`의 `relative.startsWith('..')`
- 기대·실제: `T/..review`는 받아야 하나 거부(`path.relative`가 `..review`).
- 근거: 설계와 이유의 경계에서 다름(안전한 쪽).

## ISSUE-009 (권고) TMPDIR이 프로젝트를 품으면 프로젝트 안을 받음
- 상태: 확인됨
- 관련 R: R3
- 위치: scripts/build.mjs `tempFolder`
- 기대·실제: `TMPDIR=/Users/hyunseop/Developer`면 `--out src`·`.`이 받아짐.
- 근거: 설계대로지만 프로젝트 안을 따로 막으면 더 안전.
