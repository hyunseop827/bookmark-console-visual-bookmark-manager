# 005 FIXES

## ISSUE-001

- 수정: `normalizeUrl`이 사용자 정보(`user:pw@`)를 남김. 그 밖의 표준형 변환(호스트 소문자·퓨니코드·경로 인코딩, 대소문자 무관 추적 매개변수, 폼 인코딩 쿼리)은 의도한 동작이라 R1과 설계와 이유에 적음. 단위 시험 추가. 커밋 b2a97c3.

## ISSUE-002

- 수정: `assemble`이 목록을 검사해(객체, 비지 않은 문자열 저장 번호, 1 이상 정수 조각 수, 형식 버전 1) 아니면 `invalid`를 돌려주고, `reload`가 이를 `unreadable` 오류로 알림(처음 열 때와 `onChanged` 모두). `null` 목록의 TypeError 없어짐. R6·설계 갱신, codec·store 시험 추가. 커밋 b2a97c3.

## ISSUE-003

- 수정: `remove`를 쓰지 않고, 남는 조각 자리를 같은 `set` 호출에서 `0`으로 덮음(`toItems`의 `slots`, 저장소의 가장 큰 `cN`으로 자리 수를 셈). `set`이 성공하면 공간도 비워지고, 실패하면 데이터와 함께 다시 시도됨. R7·설계 갱신, 시험 바꿈. 커밋 b2a97c3.

## ISSUE-004

- 수정: ISSUE-003 수정으로 저장 한 번이 쓰기 한 번(`set`)뿐이라 2초 간격이 모든 쓰기를 셈. 커밋 b2a97c3.

## ISSUE-005

- 수정: `normalizeTags`가 NFC로 바꾸고, `trimBlank`로 앞뒤 보이지 않는 글자를 빼고, `toLowerCase`(로캘 무관)로 비교함. R9·설계 갱신, 시험 추가. 커밋 b2a97c3.

## ISSUE-006

- 수정: 정규식을 `utm_[\s\S]*`로 바꿔 `utm_`로 시작하는 이름은 뒤가 비거나 하이픈·한글이 붙어도 모두 뺌(대소문자 무관). 단위 시험 기대값을 R1대로 고치고 `utm_`·`utm_a-b`·`utm_캠페인`·`utmsource`(남음) 추가. R1·설계 문구를 "`utm_`로 시작하는 모든 이름"으로 고침. 커밋 11dfa7e.

## ISSUE-007

- 수정: `isManifest`가 조각 수를 1 이상 511 이하(`MAX_ITEMS` 512에서 목록 하나를 뺌)로 제한해, 넘으면 `invalid` → `unreadable`. codec 시험 추가, R6·설계 갱신. 커밋 11dfa7e.
