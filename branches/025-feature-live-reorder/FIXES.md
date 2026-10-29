# 025 FIXES

## ISSUE-001
- 수정: src/gallery/drag.ts의 dragover 처리를 `over`로 묶어 `dragenter`에도 같은 판정·받아들임. 시험 tests/e2e/drag-sort.spec.ts "the slot moves into the panel too…"에 패널 M1을 바깥 C 뒤로 옮기자마자 빈칸 위에서 놓는 단계. 이 수정으로 빈칸이 바깥 목록에 바로 들어오게 되어, "tiles move out of the panel…"의 목록 끝 놓기 단계는 빈칸이 들어온 뒤 마지막 줄을 재도록 고침. DESIGN.md 설계와 이유에 적음. 커밋 8899e28.
