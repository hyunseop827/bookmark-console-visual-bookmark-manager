# 028 ISSUES

## ISSUE-001 (권고) R1의 "30초까지"가 시험 전체 제한 30초와 겹침
- 상태: 확인됨
- 관련 R: R1
- 위치: tests/e2e/redraw.spec.ts:151, playwright.config.ts
- 기대·실제: 북마크를 만드는 시간이 먼저 들어가 실제 기다림은 30초보다 짧음(약 28초).
- 근거: 관찰된 느린 경우(약 6초)는 덮음. R1·주석에 한계를 적거나 test.setTimeout.
