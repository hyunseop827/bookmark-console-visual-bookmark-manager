# 051 단순한 머리글과 설정
상태: A 작업

## A 1차

대상 커밋: e45cb04 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 시간·날짜 글자색 같음(라이트 rgb(22,29,54) = `--text`, 다크 rgb(238,241,255)), `.home-status` 배경 rgba(0,0,0,0)·테두리 0, `#stat-*`·`.home-stats` 0개, `#count`("북마크 7개") visually-hidden, 동기화 줄 평소 hidden, 저장 공간 거의 차면 `저장 확인 필요`, 비우고 다시 열면 숨음.
- R2 참: 메뉴 세 개, 저장값 `shuffle`·`""`·`SHUFFLE`·`섞기`·`null`·없음은 bookmark, name·recent 유지, 단위·drag-sort 통과.
- R3 참(ISSUE-001 별도): `설정` 하나·톱니 마스크, title "설정: 테마 다크", `T` → 패널 "설정"(테마·배경·`단축키 보기·바꾸기 ?`), 줄 Enter·클릭 → 패널 닫힘·단축키 창, `?`도 엶, 키 안내 `T 설정`, 동작 이름 "설정 열기 (테마·배경·단축키)", 창 높이 500px에서 패널 412px·overflow auto로 줄까지 스크롤.
- R4 참: 카드·폴더 타일 배경 라이트 rgba(250,251,253,0.82)·다크 rgba(14,18,36,0.72), 1px 테두리, 그림·이름이 상자 안, 간격 실측 12px(작은·큰 보기, 폴더 창도), 고른 타일도 같은 배경.
- R5 참: 독 340×620, 아이콘 56×56 가운데(오차 0,0), `--text-faint`·opacity 0.7, 보이는 "라이브러리" 없음, 안내 visually-hidden, 고르면 `#dock-library` 숨음, 배경 누르면 다시 보임, 1000px 이하에서 독 숨음.
- R6 참: `npm run check` 통과(단위 323, 브라우저 173).

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, §17과 package.json·scripts/(일치)
- diff: `git diff --name-status main...e45cb04` → 18개 파일, 변경 표 모두 포함. `git diff --stat main...e45cb04` → +256 −180. `git diff main...e45cb04 -- src docs .workflow`, `git diff main...e45cb04 -- tests`(합쳐 전체). grep으로 shuffle·섞기·stat-*·테마 팔레트 → sort.ts 주석 한 줄만
- 빌드·시험: `npm run check` → EXIT 0(28 files 323 tests, 브라우저 173 passed 5.8분)
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs`, `... edge.spec.ts -g "R1|R2"`, `... focus051.spec.ts` → 모두 통과(이전 세션 시험도 함께, 판정에 안 씀). 저장값 `shuffle`·`""`·`SHUFFLE`·`섞기`·`null`·없음 → bookmark. name·recent → 그대로. 검색 중 `#count` → "북마크 7개". 저장 공간 거의 참 → `저장 확인 필요`·시계·날짜 보임. 창 높이 500px → 패널 스크롤. 목록 보기 간격 → 정하지 않음, 2px(050과 같음). 설정 패널 단축키 줄로 연 창 Esc → 정하지 않음, ISSUE-001
- 실행·검증 명령: §17 명령이 package.json과 모두 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고), ISSUE-003(권고), ISSUE-004(권고). 작업 밖 원인 없음(main의 포커스 복원은 실행하지 않고 표준 dialog 동작으로 추정).

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
