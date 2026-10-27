# 020 ISSUES

## ISSUE-001 (차단) 1,000자 이하 주소가 항목당 용량 초과로 저장되지 않음

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/storage/thumbnail-store.ts` normalizeThumbnailUrl(1,000자 검사), ThumbnailStore.set(용량 검사)
- 기대: R2대로 앞뒤 공백을 뺀 1,000자 이하 http(s) 주소는 저장된다.
- 실제: 길이는 입력값으로 세고 저장은 정규화한 `href`라 비ASCII 문자가 퍼센트 인코딩으로 약 9배 늘어, `storage.sync` 항목당 한도 8,192바이트를 넘음. `set`은 전체 100KB만 봐서 크롬 영어 오류(`Resource::kQuotaBytesPerItem quota exceeded`)가 상태 줄에 뜸. 한글 경로는 약 926자부터 실패.
- 근거: 경계 값 B1과 node 계산(한글 980자 → href 8,840자, 항목 8,853바이트).

## ISSUE-002 (권고) 항목 개수 한도(512)를 보지 않음

- 상태: 확인됨
- 관련 R: R2, R9
- 위치: `src/storage/thumbnail-store.ts` set
- 기대: 주소 항목이 늘어도 크롬 항목 수 한도 512(태그 문서 `m`·`c*` 포함)를 넘지 않게.
- 실제: 주소 하나마다 항목이 하나씩 늘어 약 500개를 넘으면 영어 오류로 실패하고 태그 저장에 필요한 청크 자리도 모자랄 수 있음. DESIGN.md는 바이트 한도만 다룸.
- 근거: 실행하지 않음(북마크 500개 이상 필요). 코드 검토.

## ISSUE-003 (권고) 사진이 있을 때 같은 주소를 적용하면 사진이 남음

- 상태: 확인됨
- 관련 R: R7
- 위치: `src/gallery/thumbnail-editor.ts` submit 처리(`checked.url === options.currentUrl`이면 바로 finish)
- 기대: R7 "적용한 주소가 보이도록" 사진을 지움(또는 DESIGN.md에 명시).
- 실제: 미리 채워진 지금 주소를 그대로 적용하면 R2의 "같으면 쓰지 않고 닫음"을 따라 사진이 남고 주소는 보이지 않음.
- 근거: 경계 값(같은 주소 적용 → 사진 `blob:` 그대로).

## ISSUE-004 (차단) 정규화하면 1,000자 이하가 되는 1,001자 이상 입력을 거절함

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/storage/thumbnail-store.ts:44-45`(정규화 전 입력 길이가 1,000자를 넘으면 바로 `tooLong`)
- 기대: DESIGN.md R2 "정규화한 주소가 1,000자 이하"면 저장. 길이로 거절하는 경우는 "정규화한 주소가 1,000자 초과" 하나뿐.
- 실제: `:443`가 붙은 1,001자 입력(href 997자), `./`를 반복한 1,100자 입력(href 훨씬 짧음)이 `주소가 너무 깁니다(1,000자까지).`로 거절됨. 이 사전 검사는 DESIGN.md 설계와 이유에 없고, 주석의 "cannot get shorter by normalizing"은 사실과 다름.
- 근거: 경계 값 B6·B7.
