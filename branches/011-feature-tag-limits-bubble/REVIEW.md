# 011 태그 25자 상한과 말풍선 안내, 넘친 태그 정리
상태: A 작업

## A 1차

대상 커밋: 9832bc0 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 칩 9개에서 "p q " → p만 칩(10개), q 지워짐, 10개 말풍선. 칩 10개에서 Enter·스페이스·쉼표도 입력란 비움·말풍선(기존 e2e). 대소문자만 다른 중복(T0)은 말풍선 없이 지워짐. `src/gallery/tag-editor.ts:125-135`
- R2 참: `#`+26자 친 그대로 남고 25자 말풍선, `#`+이모지 25개 칩, 한 자 지우면 칩, 붙여넣기는 짧은 낱말만 칩, 칩 10개에 "긴 낱말 + extra" → 25자 안내
- R3 참: Escape로 닫으면 긴 낱말 둘 버리고 칩 10개만 저장, 칩 8개에서 "n1 LONG n2 n3" 뒤 밖 누름 → [..t7, n1, n2]만 저장
- R4 참: 말풍선이 상자 위·카드 안, `role=status`, 3초 뒤 사라짐, 붉은 테두리·흔들림, 움직임 줄이기면 animation none, 옛 안내 줄 삭제(`gallery.css:283-330, 445-447`). 떠 있는 동안 상자가 커지는 경우는 ISSUE-001
- R5 참: `normalizeTags` 25자 초과 삭제·앞 10개(`metadata-store.ts:71-90`), `applySnapshot` 정리·dirty·저장(`:211-230`). 갤러리 연 상태에서 옛 형식(13개, 40자 1개)을 storage.sync에 직접 쓰자 칩 10개, manifest r이 'oldpc'에서 새 리비전으로, 저장값 r0~r9. 로컬 미저장 편집 유지는 단위 시험
- R6 참: 기존 e2e(tags, rename 포함) 45개 통과
- R7 참: `npm run check` 종료 코드 0

실행한 확인:
- 다시 읽기: 작업 트리의 DESIGN.md·IMPLEMENTATION.md, `docs/DECISIONS.md`(011 기록이 실제 동작과 맞음), `.workflow/PROJECT_CONTEXT.md` 17절, package.json
- diff: `git diff --stat main...9832bc0` → 11개 파일, +456 -115. `git diff --name-status main...9832bc0` → A 기록 3개, M docs/DECISIONS.md·src/gallery/gallery.css·src/gallery/tag-editor.ts·src/gallery/tags.ts·src/storage/metadata-store.ts·tests/e2e/tags.spec.ts·tests/unit/metadata-store.test.ts·tests/unit/tags.test.ts, 변경 표 8개 파일 모두 있음. `git diff main...9832bc0`는 경로 없이 실행하지 않고 `-- src docs`, `-- tests/e2e/tags.spec.ts`, `-- tests/unit`로 나눠 읽음
- 빌드·시험: `npm run check` → typecheck 통과, vitest 10 files / 158 tests passed, build 뒤 playwright 45 passed (1.2m), exit=0
- 경계 값: `npx esbuild <scratch>/entry.ts --bundle --format=esm --platform=node --outfile=<scratch>/lib.mjs` 뒤 `node <scratch>/b.mjs` → 'a'×25 유지, 'a'×26 삭제, 😀×25 유지·×26 삭제, NFD e+◌́ ×25 → NFC 25자 유지, 앞뒤 zero-width+'a'×25 유지, tagOfWord('#') → '', tagOfWord('##abc') → 'abc', tagOfWord('#'+25자) → 25자, tagWords('# , ##  a') → ['a'], normalizeTags([]) → [], 11개 → 10, ['A','a',t0..t10] → A, t0..t8, 긴 것+10개 → 10 모두 기대대로. `npx playwright test --config <scratch>/e2e/pw.config.ts`(첫 실행 import 오류로 실패, 경로 고쳐 다시 실행. 이전 세션이 scratch에 남긴 다른 spec도 함께 돌아 2개 실패, 판단에 안 씀), `npx playwright test --config <scratch>/e2e/pw.config.ts reflow` → 칩 10개+붙여넣기 "x y z"(정하지 않음) → x·y 지워짐·말풍선, z는 치는 중 글자로 남음(009 붙여넣기 규칙과 같음), 이어 Enter → z 지워짐 / 긴 낱말 남은 채 Enter → 닫히지 않고 남음 / "# " → 칩 늘지 않음. (<scratch> = 세션 scratchpad)
- 실행·검증 명령: 17절의 build·typecheck·test·test:e2e·check가 package.json scripts와 맞음

발행한 ISSUE: ISSUE-001(권고), ISSUE-002(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
