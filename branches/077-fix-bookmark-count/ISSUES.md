# 077 ISSUES

## ISSUE-001 (권고) DESIGN의 R3 검증 방법에 적힌 시험 줄 번호가 대상 커밋과 다름

- 상태: 확인됨
- 관련 R: R3
- 위치: `branches/077-fix-bookmark-count/DESIGN.md:91`
- 기대·실제: 기대는 대상 커밋에서 그 확인문이 있는 줄인 `folders.spec.ts`:356. 실제는 `folders.spec.ts`:352라고 적혀 있음. 대상 커밋의 352줄은 `fill('재즈')`임.
- 근거: `#section-count` '1' 확인은 대상 커밋에서 356줄에 있음. 352는 main에서의 줄 번호로, `:57-60`에 4줄이 더해지며 밀림. 가리키는 시험은 있고 바뀌지 않은 채 통과하므로 차단은 아님.
