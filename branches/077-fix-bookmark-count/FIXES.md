# 077 FIXES

## ISSUE-001

- 수정(기록 폴더 안 문서만): `DESIGN.md:91`이 가리키는 `folders.spec.ts`의 줄을 1dd6034 기준 :356으로 고쳤다. 352는 main의 줄 번호로, 077이 `:57-60`에 4줄을 더해 밀렸다. 고친 뒤 다시 읽어 그 줄이 `#section-count` `1` 확인문인지 확인했다(`git show 1dd6034:tests/e2e/folders.spec.ts | sed -n 356p`).
