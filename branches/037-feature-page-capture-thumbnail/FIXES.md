# 037 FIXES

## ISSUE-001

- 수정: 탭마다 대기 중인 배지 되돌리기를 `badgeResets`에 두고, 새 결과를 보일 때 앞의 것을 취소함(`src/background/capture.ts:87`~). 시험: capture.spec "a second capture within the badge time shows its own result for the full time". DESIGN 설계와 이유·R별 검증 방법에 적음. 커밋 a82bba0.

## ISSUE-002

- 반박: `docs/HANDOFF.md`는 이 작업이 병합된 뒤 읽히는 인수인계 문서라 병합 뒤 시점으로 적는다. 리뷰도 "병합하면 맞는 말이 되고, 이전 작업도 같은 방식"이라 함(001~036 모두 같은 방식). 병합 전에 문장을 바꾸면 병합 직후 다시 고쳐야 하고, 그 커밋이 기록 폴더 밖 파일을 바꿔 대상 커밋이 달라진다. 권고의 반박이므로 철회로 받아들임.
