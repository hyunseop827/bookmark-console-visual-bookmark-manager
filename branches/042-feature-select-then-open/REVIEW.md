# 042 고르고 열기와 독 정리
상태: A 작업

## A 1차

- 대상 커밋: 6e5ca07 (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: 라이브러리·북마크 A·이름 400자·위 폴더·안쪽 폴더·목록 보기·1001px 모두 [340, 620], 동작 버튼 위쪽이 북마크·폴더 모두 372px(`gallery.css:846~`).
  - R2 참: 라이트·다크 둘, 처음 다크. 저장값 없음·`system`·`garbage`·빈 값·`LIGHT`·` light` → 다크, `light` → 라이트, `dark` → 다크(시스템 색을 바꿔도 같음). 팔레트 테마 2개·미리보기 1개씩(`theme.ts`, `palette.ts:116~`).
  - R3 참: 카테고리 다섯·제목·빈 글·`duplicatesOf`·태그 변경 시 다시 그림, 갤러리 태그 편집기로 붙여도 사본이 함께 빠짐.
  - R4 거짓(Alt만): 첫 누르기 고르기·둘째 열기·패널 안·좁은 창·chrome://·Shift·Enter·Space·Ctrl/Cmd·가운데·더블·세 번(탭 1) 참. Alt+누르기는 탭을 열지 않고 내려받음(ISSUE-001).
  - R5 참: 1001·1440px(목록 포함) 바깥·폴더 타일 막대 숨김, 1000px·패널 열림에서 보임, 독 `이름 바꾸기` → 입력란.
  - R6 거짓: `npm run screenshots` 실패(ISSUE-002). 나머지는 `npm run check` 통과.
  - R7 참: `npm run check` 0.
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION 읽음. 규칙 문서(CONTRIBUTING·CHANGELOG) 없음, HANDOFF·DECISIONS·STORE 형식 맞음.
  - diff: `git diff --name-status main...6e5ca07` → 29개, 변경 표 파일 모두 있음. `git diff --stat main...6e5ca07` → +514 −163. `git diff main...6e5ca07` → 파일로 저장된 것을 읽음. `git diff main...6e5ca07 -- src docs`, `-- tests/e2e/home.spec.ts`, `-- tests/unit tests/e2e/theme.spec.ts`, `-- tests/e2e/keyboard.spec.ts tests/e2e/shortcuts.spec.ts tests/e2e/palette.spec.ts tests/e2e/views.spec.ts tests/e2e/folders.spec.ts` → 다시 봄.
  - 빌드·시험: `npm run check` → 26 files·306 passed, 143 passed (3.8m), exit=0(HANDOFF 수와 같음).
  - 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.mjs`·`pw2.config.mjs`(boundary·boundary2, 첫 실행의 "R4 press edges" 실패는 스펙 시간 초과라 boundary2에서 다시 통과). R1 위와 같음; 1280×560 → (정하지 않음) → 340×620, 마지막 버튼 아래끝 773px(화면 밖, 스크롤로 닿음). R3 중복 묶음: `watch?v=b`·`youtu.be/b`, `b.example/`·`B.example/#frag`, `chrome://settings/` 둘 함께, `b.example/?q=1` 빠짐, 6개; 이름순 → `0 B 사본`·`B`·`설정`·`설정 사본`·`영상`·`Z 영상 짧은`; 북마크 없음 → 빈 글 둘; 태그 편집기로 B 태그 → B·사본 빠짐. R4: chrome:// 첫 0·둘째 1; Shift 1; Alt(고르지 않음·고름) → 열림 → 탭 0·내려받기(틀림); 오른쪽 버튼 → (정하지 않음) → 탭 0·고름; 세 번 → 1; 키보드 포커스 뒤 누르기 → 1; 폴더 Space → 열림; 패널 안 폴더·북마크 첫 고르기·둘째 열림; 1000px 첫 0(링)·둘째 1; 패널 연 채 빈 곳 더블 → 첫 누르기가 닫음(018). R5 위와 같음.
  - 실행·검증 명령: §17 명령이 package.json·scripts/와 맞음. `npm run screenshots` → TimeoutError, `node scripts/screenshots.mjs` → `locator.click: Timeout 30000ms exceeded`(`.card-tags-edit` 보이지 않음), 종료 1(release png는 백업 후 `cmp`로 그대로임 확인, `git status --short` 깨끗함). icons·package는 실행 안 함(관계없음).
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
