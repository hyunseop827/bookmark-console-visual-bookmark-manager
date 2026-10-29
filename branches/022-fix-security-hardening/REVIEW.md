# 022 보안 점검 반영
상태: 병합 가능

## A 1차

- 대상 커밋: 1941951 (리뷰: 서브 에이전트)
- R별 판정
  - R1 거짓: 이름·IPv4는 설계대로 거르고 `wantsPreview`(src/gallery/gallery.ts:621-622)·`lookUp`(src/gallery/web-previews.ts:332)이 `isPublicWebUrl`을 거쳐 내부망이면 fetch 안 함. 그러나 IPv6 정규식(web-previews.ts:76)이 `[20::1]`·`[2::1]`·`[3ff::1]`을 공개로 봄(ISSUE-001).
  - R2 참: 최종 주소 `http://localhost/`·`http://[::1]/`이면 null, `{u:null}` 저장. 단위 시험 통과.
  - R3 참: 내부망 og:image 건너뜀, `isEntry`(web-previews.ts:266)가 내부망 캐시 버림. IPv6 이미지 주소에도 ISSUE-001이 걸림.
  - R4 참: init에 `referrerPolicy: 'no-referrer'`, `credentials: 'omit'`(web-previews.ts:335-340).
  - R5 참: 열 때(thumbnail-store.ts:89)와 바뀔 때(:139) `isStoredUrl`로 거름. 숫자·빈 값·null·ftp·1,001자·javascript:·data:·상대 주소 무시, 1,000자 통과.
  - R6 참: javascript: 변형(대소문자·앞 공백·NUL·중간 탭·줄바꿈) 거짓, chrome:·file:·data:·about:·https·해석 불가 참.
  - R7 참: `npm run check` 통과(단위 243, 브라우저 85).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff --name-status main...1941951` → 12개 파일, 변경 표 파일 모두 있음. `git diff main...1941951 -- . ':!branches'`, `git diff main...1941951 -- branches | head -5`. `git rev-parse --short HEAD` → 1941951, `git status --short` → 깨끗함.
  - 빌드·시험: `npm run check` → 통과(브라우저 85 passed, 2.7m). `npm run typecheck` → 오류 없음. `npm test` → 16 files, 243 tests passed.
  - 경계 값: src를 esbuild로 묶어 node로 실행(scratchpad/b.ts). IPv6 `[20::1]` → false → true, `[2::1]` → false → true, `[3ff::1]` → false → true, `[1fff::1]` → false → false, `[2000::]` → true → true, `[3fff:ffff::1]` → true → true, `[4000::]` → false → false, `[::ffff:a00:1]` → false → false, `[fe80::1%25eth0]` → false → false, `[2001:db8::1]:8080` → true → true. IPv4 `127.0.0.1.`·`0`·`user:p@10.0.0.1`·`172.16.0.0`·`224.0.0.0`·`0x0a.0.0.1`·`10.1`·`127.255.255.255` → false → false, `1.1.1.1:8080`·`100.63.255.255`·`100.128.0.0`·`223.255.255.255`·`169.253.255.255`·`169.255.0.0`·`128.0.0.0`·`192.0.2.1` → true → true. 이름 `localhost.`·`printer.local.`·`.local`·`local` → false → false, `HTTPS://EXAMPLE.COM/`·`xn--3e0b707e.kr` → true → true, `example.com:99999`·`ex ample.com` → false → false, `localhost..` → true(설계 규칙) → true. isOpenable `" javascript:alert(1)"`·`JAVASCRIPT:x`·`javascript:`·`jav\nascript:x`·`\u0000javascript:x` → false → false, `javascript`·`vbscript:x`·`about:blank`·`https://a/javascript:x` → true → true. WebPreviews 최종 주소 없음 → 이미지·요청 1, `http://localhost/` → null·요청 1·`{u:null}`, `http://[::1]/` → null, `https://b.example/` → 이미지, `ftp://a.example/` → null·요청 0, `http://intranet/` → null·요청 0. ThumbnailStore 앞뒤 공백 https → 통과, 숫자·빈 값·null·1,001자 → undefined, 1,000자 → 통과, `https://a.example/ä` → 통과, 바뀔 때 지움 → undefined, `http://localhost/a.png` → 통과, `ftp://a/` → undefined.
  - 실행·검증 명령: §17이 package.json scripts(build, typecheck, test, test:e2e, check)와 맞음.
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## A 2차

- 대상 커밋: 35ef292 (리뷰: 서브 에이전트)
- R별 판정(다시 하는 리뷰: 이전 대상 1941951, ISSUE-001·002)
  - ISSUE-001 고쳐짐(예): web-previews.ts:76 `^\[[23][0-9a-f]{3}:`. `[20::1]`·`[2::1]`·`[3ff::1]`·`[20:0:0:0:0:0:0:1]` 거짓, `[2000::1]`·`[3fff:ffff::1]`·`[2001::]` 참. 시험과 DESIGN.md 맞음.
  - ISSUE-002 고쳐짐(예): web-previews.ts:75 `/\.+$/`. `localhost..`·`localhost...`·`a.local...`·`intranet...`·`127.0.0.1..` 거짓.
  - R1 참: 내부망 이름·IPv6 경계 값이 설계대로.
  - R3 참: 이미지 후보·캐시 검사도 같은 `isPublicWebUrl`.
  - R7 참: `npm run check` 통과.
  - R2·R4·R5·R6: 이번 diff에서 바뀌지 않아 범위 밖(단위 시험 통과).
- 실행한 확인
  - 다시 읽기: 없음
  - diff: `git diff 1941951...35ef292` → DESIGN.md 두 줄, web-previews.ts:75-76, 시험 경계 값 추가. `git diff --name-status main...35ef292` → 변경 표 파일 모두 있음. `git diff 35ef292 HEAD --stat` → 기록 폴더 문서 3개만 다름.
  - 빌드·시험: `npm run build` → `built dist/`. `npm run check` → 타입 오류 없음, 16 files·243 tests passed, 브라우저 85 passed (2.7m).
  - 경계 값: `npx esbuild src/gallery/web-previews.ts --bundle --format=esm --platform=node --outfile=<scratchpad>/wp.mjs --log-level=error` 뒤 `node <scratchpad>/b.mjs`. `[2000::1]` → true → true, `[3fff:ffff::1]` → true → true, `[1fff:ffff::1]` → false → false, `[4000::1]` → false → false, `[0:0:0:0:0:0:0:1]` → false → false, `[0002::1]` → false → false, `[2001::]` → true → true, `[2001:db8::127.0.0.1]` → true → true, `[2::]` → false → false, `[::2000:1]` → false → false, `[20:0:0:0:0:0:0:1]` → false → false, `localhost...` → false → false, `.localhost.` → false → false, `a.local...` → false → false, `127.0.0.1..` → false → false, `10.0.0.1.` → false → false, `8.8.8.8..` → true → true, `intranet...` → false → false. 정하지 않은 입력: `[02001::1]` → 해석 오류 false, `example.com..` → true, `...` → false, `.` → false, `a..b` → true(설계 규칙과 맞음).
  - 실행·검증 명령: 볼 것에 들지 않음(`npm run build`·`npm run check`는 그대로 동작).
  - A 확인: `git diff --name-only 35ef292 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 35ef292

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
