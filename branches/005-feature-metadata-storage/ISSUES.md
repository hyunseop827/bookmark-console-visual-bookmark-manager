# 005 ISSUES

## ISSUE-001 (차단) 정규화가 사용자 정보를 지우고 설계에 없는 변환을 함

- 상태: 확인됨
- 관련 R: R1
- 위치: `src/storage/url-key.ts:7`, `src/storage/url-key.ts:33-37`
- 기대·실제: R1에 적힌 것만 뺀다. `URL` 파서로 다시 조립하면서 사용자 정보(`user:pw@`)를 버려 계정이 다른 주소가 같은 키로 묶인다. 같은 원인으로 설계와 이유에 없는 동작: 추적 매개변수를 대소문자 무시로 제거(`/i`), 쿼리 다시 인코딩(`?a`→`?a=`, `%20`→`+`), 호스트 소문자·punycode 변환, 경로 퍼센트 인코딩.
- 근거: `https://user:pw@example.com/a` → `https://example.com/a`, `?UTM_Source=x&Si=1&utm_=k` → `?utm_=k`, `?a` → `?a=`, `?q=a%20b` → `?q=a+b`, `https://例え.jp/パス` → `https://xn--r8jz45g.jp/%E3%83%91%E3%82%B9`, `HTTPS://WWW.EXAMPLE.COM` → `https://example.com`.

## ISSUE-002 (차단) 손상되거나 새 형식인 목록을 알리지 않음

- 상태: 확인됨
- 관련 R: R6
- 위치: `src/storage/codec.ts`의 `assemble`(목록 검사), `src/storage/metadata-store.ts`의 `reload`
- 기대·실제: 손상·새 형식 데이터는 `unreadable`로 알려야 한다. `m`이 `null`이면 TypeError로 `open()`이 실패하고 `onChanged`로 오면 처리되지 않은 rejection. `m`이 객체가 아니거나 `r`·`n`이 없으면 "조각이 덜 옴"으로 보아 오류 없이 저장이 영원히 멈춤. 목록의 `v`는 검사하지 않음.
- 근거: `open m=null THROW`, `open m=garbage ready false`, `v2 manifest ready false errs []`.

## ISSUE-003 (차단) 남는 조각 지우기가 실패하면 영구히 남음

- 상태: 확인됨
- 관련 R: R7
- 위치: `src/storage/metadata-store.ts`의 `save()`(`remove` 전에 `savedChunkCount = chunkCount`)
- 기대·실제: 필요 없어진 조각을 지우고, 실패하면 다시 시도할 때 지워야 한다. `set` 성공 뒤 `remove`만 실패하면 `savedChunkCount`가 이미 줄어 다시 시도해도 지우지 않아 c1~c6(약 48KB)이 한도를 차지한다. 이미 저장된 데이터를 `write` 오류로 알리고 통째로 다시 쓴다.
- 근거: 1,500개 삭제로 조각 7개 → 1개, `remove` 한 번 실패 → `write` 오류 1회, set 3회, 키 `m,c0,…,c6` 그대로.

## ISSUE-004 (권고) 저장 간격이 remove를 세지 않음

- 상태: 확인됨
- 관련 R: R4
- 위치: `src/storage/metadata-store.ts` save
- 기대·실제: 2초 간격은 `set`만 센다. 조각이 줄 때의 `remove`도 쓰기 횟수라, 계속 편집하면 시간당 1,800회를 넘을 수 있다.
- 근거: 코드 읽기. 조각이 주는 일이 드물어 권고.

## ISSUE-005 (권고) 로캘에 따른 중복 판정, 폭 없는 공백 태그

- 상태: 확인됨
- 관련 R: R9
- 위치: `src/storage/metadata-store.ts`의 `normalizeTags`
- 기대·실제: `toLocaleLowerCase`는 PC 로캘에 따라 결과가 다를 수 있어(튀르키예어 `İ`/`I`) PC마다 중복 판정이 달라질 수 있다. NFC `é`와 NFD `é`가 둘 다 남는다. ZWSP만 든 태그가 빈 태그로 걸러지지 않는다.
- 근거: 경계 값 실행 결과.

## ISSUE-006 (차단) `utm_*` 규칙과 구현이 다름

- 상태: 수정됨
- 관련 R: R1
- 위치: `src/storage/url-key.ts:7`(`/^(utm_\w+|…)$/i`), `tests/unit/url-key.test.ts`의 `utm_=k` 기대값
- 기대·실제: R1은 추적 매개변수를 `utm_*`로 적어 `utm_`로 시작하는 이름은 모두 빠져야 한다. `\w+`라서 `utm_`(뒤가 빔), `utm_a-b`(하이픈), ASCII가 아닌 글자가 붙은 이름이 남고, 단위 시험도 `utm_=k`가 남는 것을 기대값으로 고정했다.
- 근거: `https://example.com/?utm_=1&utm_a-b=2&SI=3&Fbclid=4&x=1` → `?utm_=1&utm_a-b=2&x=1`.

## ISSUE-007 (권고) 담을 수 없는 조각 수의 목록이 손상으로 알려지지 않음

- 상태: 수정됨
- 관련 R: R6
- 위치: `src/storage/codec.ts`의 `isManifest`·`assemble`
- 기대·실제: 조각 수 `n`이 저장소가 담을 수 있는 수(512개)를 넘으면 영원히 다 올 수 없으니 손상으로 알리는 편이 낫다. `n=1e9`이면 `incomplete`가 되어 오류 없이 저장이 계속 멈춘다.
- 근거: 경계 값 결과. R6 문장(1 이상 정수)상 손상이 아니라 권고.
