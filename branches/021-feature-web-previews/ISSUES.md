# 021 ISSUES

## ISSUE-001 (차단) 따옴표 속 `>`가 든 meta를 잘못 읽음

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/web-previews.ts` findPreviewImage(정규식 `/<(meta|link)\b[^>]*>/gi`가 따옴표 안의 `>`에서 태그를 끊음)
- 기대: 따옴표 속 `>`는 올바른 HTML 값. og:image `https://a.example/x.png?a>b`를 씀.
- 실제: `https://site.example/a/%22https://a.example/x.png?a`를 돌려주고 "찾음"으로 30일 캐시, 카드는 대체 아트.
- 근거: 경계 값 F2.

## ISSUE-002 (차단) 요청·설계에 없는 오류 처리

- 상태: 확인됨
- 관련 R: R1, R7
- 위치: `src/gallery/gallery.ts` togglePreviews의 `failed`
- 기대: DESIGN.md 설계와 이유에는 거절 문구만 있음.
- 실제: request·remove가 reject되면 상태 줄 `웹 미리보기를 바꾸지 못했습니다: <메시지>`. remove가 false면 아무 표시 없이 켜진 채. 둘 다 DESIGN.md에 없음.
- 근거: "요청에 없는 동작이 설계와 이유에 없는 것".

## ISSUE-003 (권고) 기록 문서와 실제 변경의 작은 차이

- 상태: 확인됨
- 관련 R: R4
- 위치: `branches/021-feature-web-previews/DESIGN.md`(R4, 영향 범위)
- 기대·실제: 저장 형식이 R4에 `{u,t}`로 적혔으나 실제는 실패 구분 `e:1`을 더함(DECISIONS.md에는 있음). 영향 범위에 `src/gallery/gallery.css`가 있으나 바꾸지 않음(버튼은 `.new-folder` 재사용), IMPLEMENTATION "설계와 달라진 점"에 없음.
- 근거: diff와 문서 대조.

## ISSUE-004 (권고) 태그가 아닌 곳의 meta 글자를 읽음

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/web-previews.ts` findPreviewImage
- 기대: 닫히지 않은 주석 뒤와 `<title>`·`<textarea>`(RCDATA) 안의 글자는 태그가 아님(DOMParser라면 무시).
- 실제: meta로 읽음.
- 근거: 경계 값 F3, F7, F13. 실제 페이지에서는 드묾.

## ISSUE-005 (권고) HANDOFF가 병합 전에 병합됨을 적음

- 상태: 철회
- 관련 R: (없음)
- 위치: `docs/HANDOFF.md` 3행
- 기대·실제: 대상 커밋 시점에는 병합 전인데 "작업 001~021은 main에 병합·push됨".
- 근거: 문서 대조.

## ISSUE-006 (차단) 속성 값 안의 `<title>`·`<script>`·`<!--` 글자 뒤의 대표 이미지를 놓침

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/web-previews.ts` `NOT_MARKUP`(ISSUE-004 수정)
- 기대: 따옴표 속성 값 안의 `<`는 태그가 아니므로 뒤의 og:image(`/img.png`)를 찾음(DESIGN.md "HTML 파서처럼", R2).
- 실제: 속성 값 안의 `<title`·`<script`·`<style`·`<textarea`·`<!--`를 시작으로 보고 닫는 태그가 없으면 페이지 끝까지 지워 undefined, "없음"으로 7일 캐시. c51a301에서는 찾았으니 퇴행. `\b` 때문에 `<title-x>`도 title로 봐서 뒤의 meta를 놓침(`/td.png` → undefined).
- 근거: 경계 값 "값에 `<title>`·`<script>`·`<!--`" 세 줄과 `<title-x>`.

## ISSUE-007 (권고) 따옴표 없는 값 안의 `'`·`"`를 따옴표 시작으로 봄

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/web-previews.ts` `PREVIEW_TAG`(ISSUE-001 수정)
- 기대: 따옴표 없는 값 안의 `'`·`"`는 값의 일부(파스 오류지만 브라우저는 받아들임). `/it's.png`를 찾음.
- 실제: 다음 `'`까지 삼켜 undefined. c51a301에서는 찾음.
- 근거: 경계 값 `<meta property=og:image content=/it's.png><meta name=x content='y'>`.

## ISSUE-008 (권고) `>` 없이 `<meta`가 반복되면 처리 시간이 입력 길이의 제곱으로 늘어남

- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/web-previews.ts` `PREVIEW_TAG`
- 기대: 1MB까지 읽은 본문은 짧은 시간 안에 처리.
- 실제: 5000회 421ms, 10000회 1603ms, 20000회 5589ms, 1MB(약 150000회)는 몇 분. c51a301에서도 같은 정도.
- 근거: `for n in 5000 10000 20000; do node <scratchpad>/perf.mjs $n; done`.

## ISSUE-009 (차단) 빈 주석 `<!-->`·`<!--->` 뒤의 대표 이미지를 놓침

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/web-previews.ts` `startTags` 주석 분기(`find('-->', i + 3)`이 `<!--` 바로 뒤의 `>`·`->`를 주석 끝으로 보지 않음)
- 기대: HTML 파서는 `<!-->`·`<!--->`를 그 자리에서 끝나는 빈 주석으로 봄(abrupt-closing-of-empty-comment). 뒤의 og:image `https://site.example/img.png`.
- 실제: 다음 `-->`나 페이지 끝까지 건너뛰어 undefined, "없음"으로 7일 캐시. c51a301에서는 찾았고 f22de8e부터 퇴행.
- 근거: 경계 값 `<!-->`·`<!--->` 두 줄, c51a301·f22de8e 비교(`node <scratchpad>/empty.mjs`).

## ISSUE-010 (차단) `--!>`로 닫은 주석 뒤의 대표 이미지를 놓침

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/web-previews.ts:92-96` `startTags` 주석 분기(주석 끝을 `-->`로만 찾음)
- 기대: HTML 파서는 `--!>`를 주석 끝으로 봄(incorrectly-closed-comment 파스 오류지만 받아들임). 뒤의 og:image `https://site.example/img.png`.
- 실제: undefined, 다음 `-->`나 페이지 끝까지 건너뛰어 "없음"으로 7일 캐시. c51a301에서는 찾았고 f22de8e부터 퇴행.
- 근거: 경계 값 13번(`<!-- x --!>`+M), 커밋별 비교 표.

## ISSUE-011 (차단) `--!>` 끝 찾기 때문에 주석 처리 시간이 입력 길이의 제곱으로 늘어남

- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/web-previews.ts:97` `i = Math.min(length, find('-->', i + 3) + 3, find('--!>', i + 3) + 4)`
- 기대: 주석이 많은 1MB 본문도 1bdf073처럼 짧게(13ms) 끝남. DESIGN.md "각 글자를 정해진 횟수만 읽으므로 길이에 비례하는 시간(ISSUE-008)".
- 실제: 주석마다 두 끝을 모두 페이지 끝 방향으로 찾아, 한쪽 끝이 없으면 주석마다 남은 본문 전체를 훑음. 주석 1000개 48ms, 5000개 815ms, 10만 개 322초. 그동안 갤러리 메인 스레드가 멈춤(10초 제한은 받기에만 걸림).
- 근거: 1bdf073과의 비교(n=100: 3ms/1ms, 1000: 48ms/0ms, 5000: 815ms/1ms, 100000: 322234ms/13ms).
