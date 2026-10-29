# 030 테마 설정
상태: A 작업

## A 1차

- 대상 커밋: fa67429 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: `#theme`(aria-label 테마) 정렬 옆, `THEME_CHOICES` 순서, 저장 없으면 `system`.
  - R2 참: `resolveTheme`, matchMedia change 따라감, 저장소가 있으면 강제 테마 유지.
  - R3 거짓: 다시 열기·다른 탭 따라가기는 참이나, 저장소를 쓸 수 없을 때 고른 테마가 시스템 변화에 풀림(ISSUE-001).
  - R4 참: `<head>`의 일반 스크립트 `theme-boot.js`(export 0개), DOMContentLoaded 때 `data-theme=light`.
  - R5 참: 다크 토큰 값 그대로, 선택자만 `:root[data-theme='dark']`, 라이트 `color-scheme: light`.
  - R6 참: `npm run check` 통과.
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...fa67429` → 15개, 변경 표 12개 모두 있음. `git diff main...fa67429 -- . ':!branches'`, 기록 폴더 문서는 작업 트리에서 읽음.
  - 빌드·시험: `npm run check` → typecheck 통과, 단위 253, 브라우저 90 passed (2.7m). `npm run typecheck` → 통과. `npm test` → 19 files, 253 passed. `npm run screenshots` → 두 장(다크·라이트, 메뉴 "시스템 테마"). `npm run package` → 10개 파일, `gallery/theme-boot.js` 있음, .map 없음.
  - 경계 값: scratchpad/edge.cjs·edge2.cjs(headless). 처음·시스템 라이트 → system·light → 같음. 저장값 `"Dark"`·`""` → 정하지 않음 → system·light(ISSUE-003). A 탭 다크 → B dark·메뉴 dark → 같음. A 탭 system → B light·메뉴 system → 같음. 다른 키 변경 → B 그대로 → 그대로. A 탭 `localStorage.clear()` → 메뉴·테마 같음 → 메뉴 system·dark(ISSUE-002). system일 때 시스템 다크 → dark → dark. 저장소 예외 처음 → system·light → 같음. 저장소 예외 다크 선택 → dark → dark. 저장소 예외 다시 열기 → system → system·light. 콘솔 오류 → 없음 → 없음. 저장소 예외 라이트 선택 후 시스템 다크 → light → dark·메뉴 light(ISSUE-001). 저장소 예외 다크 선택 후 시스템 라이트 → dark → light·메뉴 dark(ISSUE-001). 저장소 정상 라이트 후 시스템 다크 → light → light.
  - 실행·검증 명령: §17이 package.json scripts와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고), ISSUE-003(권고), ISSUE-004(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
