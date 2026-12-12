# 073 ISSUES

## ISSUE-001 (차단) 가져온 뒤 한도 안인데 크롬이 쓰기를 거부한다

- 상태: 확인됨
- 관련 R: R7
- 위치: `src/gallery/gallery.ts:2436-2437`(`set` 뒤에 `remove`), `src/gallery/backup.ts:419-430`(한도는 set과 remove를 모두 한 뒤의 상태만 계산)
- 기대·실제: 입력은 동기화 저장소 사용량 102,000바이트(`fl.abcdef01` 폴더 이미지 주소 약 1,000바이트 포함), 파일 `folders {abcdef01:{color:'red'}}`(그 폴더의 이미지 주소를 지우게 됨)와 `thumbnails {AAAAAAAA:{url 898자}}`. 기대: 가져온 뒤가 101,934바이트(B15)로 한도 안이므로 가져오고, 다시 열린 뒤 `가져왔습니다.`. 실제(S2): set만 한 중간 상태가 102,931바이트라 크롬이 set을 거부하고, 페이지가 다시 열리지 않고, 한국어 화면에 크롬 원문 `가져오지 못했습니다: Resource::kQuotaBytes quota exceeded`. 저장소는 그대로(데이터 손상 없음).
- 근거: R7은 "가져온 뒤의 동기화 저장소가 한도를 넘으면"만 거부한다. 항목 512개 한도도 같은 순서 문제가 있을 수 있음(실행하지 않음).

## ISSUE-002 (차단) 항목 안 일부 값이 틀리면 세지 않고 빼고, 폴더는 지금 값을 지운다

- 상태: 확인됨
- 관련 R: R6, R5
- 위치: `src/gallery/backup.ts:304-313`(parseFolder), `src/gallery/backup.ts:401-417`, `tests/unit/backup.test.ts:199,216`(이 동작을 고정)
- 기대·실제: 입력(B9)은 파일 `folders {abcdef01:{color:'nope', shape:'film'}}`, 지금 값 `fc {abcdef01:red, 12345678:blue}`, `fs {abcdef01:grid}`. 기대: R6의 "규칙에 맞지 않는 키·값은 건너뛰고 … 건너뛴 개수"와 DESIGN의 "규칙에 맞지 않거나 … 항목은 건너뛰고 센다"에 따라 틀린 값은 세고 지금 색은 지우지 않는다(값 단위로 빼는 것이 의도라면 그것과 "지금 값을 지운다"는 점이 DESIGN에 없음. DESIGN은 글자와 이미지가 함께 있는 경우만 적음). 실제: 항목은 `{shape:'film'}`로 남고 건너뛴 수 0, plan이 `fc {12345678:blue}`로 abcdef01의 red를 지움, 알림은 개수 없이 `가져왔습니다.`(코드상 합계 0). 비교: B9b `{color:'gold'}`만 있으면 건너뛰고 세며 지금 색은 그대로. B10 썸네일 `{text:'abc', color:'nope'}` → `{text:'abc'}`, 셈 0(썸네일은 통째로 바뀌므로 normalizeLook으로 정리한 것으로 볼 수 있지만 같은 부류).
- 근거: 사용자에게 보이는 동작이라 차단.

## ISSUE-003 (차단) 묶음 값이 객체가 아니면 묶음이 없는 것으로 본다

- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/backup.ts:260-270`, `src/gallery/backup-window.ts:94-97`
- 기대·실제: 입력(B7)은 묶음이 하나뿐인 파일에서 `tags: []`, `null`, `"x"`, `0`. 기대: DESIGN의 "묶음 키가 있으면 그 묶음이 든 것이다"와 R4 "맞는 파일이면 가져오기 창이 열리고, 파일에 든 묶음만 … 보인다"에 따라 태그 묶음이 있는 것으로 본다. 실제: `data {}`, 건너뛴 수 0, 창 대신 `이 백업 파일에는 가져올 것이 없습니다.`(다른 묶음이 함께 있으면 태그 칸이 숨음). 반면 `photos: {bookmarks: [], folders: "x"}`(B8)는 사진 묶음이 있는 것으로 봄(빈 묶음, 셈 0). 서로 다르게 다룸.
- 근거: 고치는 방법은 DESIGN에 "묶음 값이 객체일 때만 든 것으로 본다"를 적는 것.

## ISSUE-004 (차단) 16칸 규칙이 DESIGN의 "지금 스토어처럼"과 다르다

- 상태: 확인됨
- 관련 R: R7
- 위치: `src/gallery/backup.ts:427`(태그 항목을 뺀 항목 수 ≤ 496), 스토어 규칙 `src/storage/thumbnail-store.ts:231`·`folder-look-store.ts:188`·`folder-color-store.ts:202`(모든 항목 수 + 1 > 496이면 거부), `tests/unit/backup.test.ts:282`(태그 2칸 + 썸네일 496개, 모두 498칸을 통과로 고정)
- 기대·실제: 입력(B12)은 지금 태그 문서 2칸(m, c0)과 `th.*` 494개로 모두 496칸, 새 썸네일 1개를 가져옴. 기대: DESIGN의 "지금 스토어처럼 태그 문서용 16칸을 남긴다" → 스토어라면 거부(quota). 실제: ok(497칸).
- 근거: R7 문장("썸네일·폴더 항목은 태그용 16칸을 남김")과는 맞는다. 태그 문서는 최대 14칸이라 기능에는 영향이 없고 DESIGN 문구만 고쳐도 된다. IMPLEMENTATION.md의 "설계와 달라진 점: 없음"도 이와 맞지 않는다.

## ISSUE-005 (권고) 파일에 없는 폴더 키의, 이 버전이 읽지 못하는 `fc`·`fs` 값을 지운다

- 상태: 철회
- 관련 R: R5
- 위치: `src/gallery/backup.ts:401-417`
- 기대·실제: 입력(B22)은 지금 값 `fc {abcdef01:'gold'}`(이 버전이 모르는 색), `fs {abcdef01:'box'(067의 옛 모양), 12345678:'grid'}`, 파일 `folders {12345678:{color:'red'}}`. 결과: set `fc {12345678:red}`, remove `fs`, abcdef01의 gold와 box가 사라짐. folders 묶음이 비어 있어도 `fc`를 지우고 `fs`를 다시 씀.
- 근거: 이 버전 화면에서는 전후가 같고(색 없음·기본) FolderValueStore도 자기 쓰기에서 같은 값을 버려 권고. 요청의 "없는 항목은 그대로"를 생각하면 바뀌는 키가 있을 때만 쓰거나 읽지 못하는 값을 남기는 쪽을 권함.

## ISSUE-006 (차단) 값에 `<`가 있으면 한도 셈이 크롬보다 작아, 한도를 넘는 가져오기에서 먼저 지운 항목만 사라진다

- 상태: 다시 열림
- 관련 R: R7
- 위치: `src/gallery/backup.ts:465-468`(먼저 지우고, set이 실패해도 되돌리지 않음), `src/gallery/backup.ts:439-449` 한도 셈과 `src/storage/codec.ts:89-90` `itemBytes`(JS의 `JSON.stringify` 바이트로 셈. 크롬은 `<`를 `\u003C`, U+2028·2029를 `\u2028`·`\u2029`로 셈(각 6바이트)), `src/gallery/gallery.ts:2437-2441`(set이 거부되면 크롬 원문 그대로 알림)
- 기대·실제: 입력은 동기화 저장소 127항목(썸네일 글자 25개가 각각 `<` 12자이고, 나머지는 980자 안의 이미지 주소 썸네일과 `fl.abcdef01` 이미지 주소(약 1,000바이트)), 확장 셈 100,500바이트, 크롬 셈(getBytesInUse) 102,000바이트. 파일은 `folders {abcdef01:{color:'red'}}`, `thumbnails {AAAAAAAA:{url 900자}, BBBBBBBB:{url 900자}}`. 기대(R7): 가져온 뒤 크롬 셈이 102,827바이트라 한도를 넘으므로, 아무것도 바꾸지 않고 한도 때문에 못 가져왔다고 알린다. 실제(크롬): 확장 셈은 101,327바이트라 사전 검사를 통과한다. remove로 `fl.abcdef01`이 지워진 뒤 크롬이 set을 거부한다. 그 결과 폴더 이미지만 사라지고 fc·th는 써지지 않는다. 화면에는 `가져오지 못했습니다: Resource::kQuotaBytes quota exceeded`가 뜨고 페이지는 다시 열리지 않는다(크롬 셈 100,981바이트).
- 근거: 1차의 "set 먼저" 순서에서는 같은 입력에서 set이 거부되어 아무것도 바뀌지 않았다(지운 뒤의 set도 거부될 정도면 지우기 전 set은 더 크다). 부분 변경은 이번 순서 변경으로 생긴 것이다. 크롬이 다른 이유로 set을 거부해도 같은 일이 생긴다(분당 쓰기 한도나 다른 PC 동기화 도착 등. 가짜 저장소 P24에서 `fl.abcdef01`이 사라지고 F의 red는 들어가지 않았다). 셈 차이 자체는 스토어들이 함께 쓰는 codec에서 오며 이 작업 전부터 있었지만, 가져오기의 "아무것도 바꾸지 않음"을 깨는 것은 이번 변경이다. 프로젝트에는 되돌리는 선례가 있다(`folder-look-store.ts`의 setText(:136-)는 뒤 쓰기가 실패하면 putBack). 참고(고치는 길): set이 실패하면 지운 항목을 `current` 값으로 되돌려 쓰고 한도 오류는 `backup.quota`로 알린다. 또는 바이트를 크롬처럼 센다.

## ISSUE-007 (차단) 분당 쓰기 한도로 set이 거부되면 되돌리는 set도 거부되어, 먼저 지운 항목만 사라진다

- 상태: 미해결
- 관련 R: R7(설계 "동기화 쓰기"), R9
- 위치: `src/gallery/backup.ts:524-548`(writeSyncPlan이 거부 직후 같은 `set`으로 되돌림), 주석 `src/gallery/backup.ts:515-523`(`:520`의 "the writes a minute"), `branches/073-feature-backup/DESIGN.md:41`("분당 쓰기 한도에 걸리는 등 … 되돌려 써서 아무것도 바꾸지 않고"), `docs/DECISIONS.md:466`, `tests/unit/backup.test.ts:409-428`(`:412`에서 분당 한도 오류를 앞 set에만 내고 되돌리는 set은 받아 주는 가짜를 씀. 크롬과 다르게 동작함)
- 기대·실제: 입력은 sync에 `fl.abcdef01 {u:'https://img.example/f.png'}`, `fs {abcdef01:'grid'}`, 그 분에 이 확장의 `storage.set`이 이미 120회, 파일 `folders {abcdef01:{color:'red'}}`. 기대: DESIGN:41이 이 경우를 예로 들므로 지운 항목을 되돌려 아무것도 바꾸지 않고 크롬 오류를 알림. 실제(크롬, 실제 importBackup 흐름): remove는 되고, set은 거부되고, 되돌리는 set도 같은 오류로 거부됨. `fl.abcdef01`과 `fs`가 사라지고 `fc`는 써지지 않음. 화면은 `가져오지 못했습니다: This request exceeds the MAX_WRITE_OPERATIONS_PER_MINUTE quota.`, 페이지는 다시 열리지 않음.
- 근거: minute.spec에서 121번째 set이 거부된 뒤 remove는 됨. set은 바로 뒤·다시·이어서 모두 거부되어 0회 더 들어감(같은 분의 버킷이 그대로 남음). 1차의 "set 먼저" 순서였다면 같은 입력에서 아무것도 바뀌지 않았음. 이 부분 변경은 58b8c78의 순서 변경에서 생겼고, 41c2c35의 되돌리기로 막히지 않음. DESIGN·DECISIONS·주석·단위 시험이 모두 크롬에서 일어나지 않는 결과를 적거나 고정함.
