# 027 조금 느린 움직임
상태: 병합 가능

## A 1차

- 대상 커밋: 498cef7 (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: drag.ts:111 `SLIDE_MS = 300`, `slide()`(:143)가 사용, 실측 inline `translate 300ms cubic-bezier(0.2, 0.8, 0.2, 1)`.
  - R2 참: gallery.css:466-467 620ms·36ms, 지연 0s…0.864s, 25번째부터 0.864s, render.ts:113 그대로.
  - R3 참: 카드 transform 0.26s, `.card-thumb` box-shadow 0.26s, `.card-actions` 0.2s, 패널 0.3s, `.folder-card` 0.62s·0.26s, 140ms 색 변화 그대로.
  - R4 참: 곡선·reduced motion 규칙 변경 없음, reduced motion에서 animation none·transition 0s.
  - R5 참: `npm run check` exit 0(단위 243, 브라우저 88).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...498cef7` → 기록 3개와 5개 파일, 변경 표 모두 있음. `git diff main...498cef7`.
  - 빌드·시험: `npm run check 2>&1 | tail -40` → exit 0, 88 passed (3.3m). `npm test 2>&1 | grep -E 'Tests|Test Files'` → 17 files, 243 passed.
  - 경계 값: scratchpad/e2e/motion.spec.ts(`npx playwright test --config <scratch>/playwright.config.ts` → 14 passed, 앞 두 번은 모듈 해석 오류). 타일 40개 움직임 켬 → 36ms씩·25번째부터 864ms → 일치. 버튼 막대·링·폴더 타일·패널 → 0.2/0.26/0.62·0.26/0.3s → 일치. reduced motion → 없음 → 일치. 첫 타일을 세 번째 0.8로 끌기 → 300ms 미끄러짐 → 일치.
  - 실행·검증 명령: §17이 package.json scripts와 맞음.
  - A 확인: `git diff --name-only 498cef7 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 498cef7

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
