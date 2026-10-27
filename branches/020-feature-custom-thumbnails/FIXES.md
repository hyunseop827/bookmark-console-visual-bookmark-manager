# 020 FIXES

## ISSUE-001

- 수정: `src/storage/thumbnail-store.ts`
  - normalizeThumbnailUrl이 저장하는 정규화 형태(`href`)의 길이로 1,000자를 센다. 입력이 1,000자를 넘으면 정규화하기 전에 거절한다.
  - 그래서 한글 경로처럼 퍼센트 인코딩으로 늘어나는 주소는 `주소가 너무 깁니다(1,000자까지).`로 막히고, 항목당 한도에 닿지 않는다.
  - 덧붙여 `set`도 항목당 8,192바이트를 넘으면 `ThumbnailQuotaError`(크롬 영어 오류 대신 우리 문구)를 낸다.
- 시험: 단위 시험 "counts the normalized address…", "refuses an item larger than storage.sync takes per item"
- 문서: DESIGN.md R2·저장 절, DECISIONS.md에 반영했다.
- 커밋: 4761d45

## ISSUE-002

- 수정: `set`이 새 키를 더할 때 `storage.sync` 항목 수가 `MAX_ITEMS`(512)에서 태그 문서용 `TAG_ITEMS_RESERVED`(16)를 뺀 수를 넘으면 `ThumbnailQuotaError`를 낸다. 이미 있는 키를 바꾸는 것은 항목 수가 늘지 않아 받는다.
- 시험: 단위 시험 "keeps items free for the tag document…"
- 문서: DESIGN.md 저장 절, DECISIONS.md에 반영했다.
- 커밋: 4761d45

## ISSUE-003

- 수정: `src/gallery/thumbnail-editor.ts`는 같은 주소라도 이 PC에 사진이 있으면(`hasPhoto`) 적용을 진행해 사진을 지운다. 주소 쓰기는 같은 값이라 일어나지 않는다. 판 옵션은 `hasCustom` 대신 `hasPhoto`와 `currentUrl`로 `자동으로` 활성 여부를 정한다.
- 시험: e2e 사진 시험에 "같은 주소 다시 적용 → 사진 지움"을 더했다.
- 문서: DESIGN.md R2·R7을 고쳤다.
- 커밋: 4761d45

## ISSUE-004

- 수정: `src/storage/thumbnail-store.ts`의 정규화 전 사전 검사를 1,000자에서 `MAX_TYPED_URL_LENGTH`(20,000자)로 올렸다.
  - 길이 판정은 정규화한 `href`의 1,000자 검사 하나뿐이다. 그래서 `:443`·`./`처럼 정규화로 짧아지는 주소도 받는다.
  - 20,000자 검사는 주소가 아닌 아주 긴 붙여넣기를 파싱하지 않으려는 것이고, 같은 문구로 거절한다.
  - 틀린 주석은 지웠다.
- 시험: 단위 시험 "takes typed addresses longer than 1,000 characters that normalize to 1,000 or fewer"(`:443` 1,001자 → href 997자 저장, `./`×540 → 짧은 주소 저장, 20,000자 넘는 입력 거절)
- 문서: DESIGN.md R2에 사전 검사를 적었다.
- 커밋: 8e6713f
