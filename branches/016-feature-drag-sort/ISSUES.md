# 016 ISSUE

## ISSUE-001 (권고) 이름 정렬의 숫자 비교 문구가 실제와 다름
상태: 확인됨
관련 R: R7
위치: `branches/016-feature-drag-sort/DESIGN.md` R7 "숫자는 값 순", `docs/DECISIONS.md` 016 절, `src/gallery/sort.ts`의 collator
기대·실제: 값 순이면 '1.10'이 '1.5'보다, '-5'가 '-1'보다 앞이어야 하나 실제로는 반대다. `Intl.Collator`의 numeric은 숫자 덩어리만 정수로 비교하고 소수점·부호는 보지 않는다.
근거: `node -e "const c=new Intl.Collator('ko',{numeric:true,sensitivity:'base'});console.log(['1','-1','-5','0.9','1.10','1.5','10'].sort(c.compare))"` → -1, -5, 0.9, 1, 1.5, 1.10, 10. 설계대로 동작하고 버전 번호 같은 이름에는 맞는 순서라 권고. 제안: 문구를 "숫자 덩어리는 정수 값 순(소수점·부호는 보지 않음)"으로.

## ISSUE-002 (권고) 핸드오프가 016 병합을 미리 적음
상태: 철회
관련 R: 없음
위치: `docs/HANDOFF.md:3`
기대·실제: 대상 커밋 시점에는 병합 전인데 "작업 001~016은 main에 병합·push됨"이라고 적혀 있다.
근거: 병합 뒤 상태를 미리 적은 것. 병합 후에는 맞게 된다.

## ISSUE-003 (권고) 시험 이름에 옛 표현이 남음
상태: 철회
관련 R: R7
위치: `tests/unit/sort.test.ts:21`
기대·실제: 시험 이름이 아직 "numbers by value"다. 고친 문구처럼 "runs of digits by integer value"로 쓰는 것이 맞다.
근거: 시험 자료는 정수(b2, b10 등)만 써서 판정은 틀리지 않고, ISSUE-001과 관련된 표현만 남았다.
