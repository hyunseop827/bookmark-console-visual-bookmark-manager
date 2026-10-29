# 023 스토어 출시 준비 — 설계

## 요청

> 일단 다 고쳐볼래? 내가 원하는건 그냥 빠르게 올리고 내가 계속 개발 하려고 해

(앞선 점검의 "웹스토어 체크"에서 필수로 꼽은 아이콘·개인정보처리방침·권한 설명·스토어 자료와, 보안 L3(배포 패키지의 source map)를 이 작업에서 한다. 등록비 결제, 공개 URL에 방침 올리기, 실제 제출은 사용자가 한다.)

## 목표

`npm run package` 한 번으로 웹스토어에 그대로 올릴 zip이 나오고, 등록 화면에 붙일 아이콘·스크린샷·문안·개인정보처리방침이 저장소에 있다.

## 완료 조건

- R1: `src/icons/icon-16.png`, `icon-32.png`, `icon-48.png`, `icon-128.png`이 있고 각각 그 크기의 RGBA PNG다. `scripts/icons.mjs`(`npm run icons`)가 이 파일들을 다시 만든다.
- R2: `src/manifest.json`에 `icons`(16·32·48·128)와 `action.default_icon`(16·32)이 위 파일을 가리킨다. 권한·그 밖의 manifest 항목은 바뀌지 않는다.
- R3: `npm run build`는 지금처럼 source map을 포함한다. `node scripts/build.mjs --release`는 source map 없이 만든다.
- R4: `npm run package`는 배포용으로 다시 빌드한 `dist/`의 파일 전부를 루트에 담은 `release/bookmark-tile-gallery-<manifest version>.zip`을 만든다. zip 안에 `.map` 파일이 없고 `manifest.json`이 맨 위에 있다.
- R5: `npm run screenshots`는 화면에 창을 띄우지 않고(headless) 예시 북마크를 넣은 갤러리를 1280×800 PNG `release/screenshot-1.png`로 찍는다.
- R6: `docs/PRIVACY.md`(한국어·영어)가 수집·전송·저장하는 데이터와 그 위치(크롬 북마크, `storage.sync`, `storage.local`, IndexedDB, 사용자가 켠 웹 미리보기와 유튜브 oEmbed 요청)를 실제 동작대로 적는다. `docs/STORE.md`가 등록 화면 문안(이름, 132자 이하 짧은 설명, 상세 설명, 단일 목적, 권한별 사유, 데이터 사용 항목 답, 제출 순서)을 담는다.
- R7: `.gitignore`와 `.workflow/PROJECT_CONTEXT.md` §17에 `release/`(빌드 결과물)와 새 명령(`icons`, `package`, `screenshots`)이 적혀 있다.
- R8: `npm run check`가 통과한다.

## 설계와 이유

- 아이콘: 외부 자산 없이 코드로 그린 오리지널(남색→보라 둥근 사각형 위 빛나는 2×2 타일, §4 상표 금지 준수). PNG는 의존성 없이 `node:zlib`(`deflateSync`, `crc32`)으로 쓴다. 128px은 스토어 지침대로 둘레에 투명 여백(12px)을 두고, 작은 크기는 여백 없이 꽉 채운다. 생성 결과 PNG를 커밋해, 빌드가 이 스크립트에 의존하지 않게 한다(빌드는 `src/`의 비 TS 파일을 그대로 복사).
- 배포 빌드(R3): 개발 중 디버깅을 위해 기본 빌드는 source map을 유지하고, `--release`만 뺀다. 코드 축소(minify)는 하지 않는다(심사자가 읽기 쉽고, 크기가 작아 이득이 적음).
- 스크립트 옵션(R3·R4): `build.mjs --out <폴더>`, `package.mjs --from <폴더> --out <파일>`은 시험이 임시 폴더로 빌드·패키지하려고 둔다. 상대 경로는 실행한 폴더가 아니라 프로젝트 폴더 기준이다(npm 스크립트와 같은 기준). 모르는 옵션은 오타를 놓치지 않게 오류로 끝낸다(`node:util` `parseArgs` 기본). `build.mjs`는 출력 폴더를 먼저 지우므로, `--out`은 링크를 푼 실제 경로가 시스템 임시 폴더(`os.tmpdir()`) 안쪽(그 안의 `..`로 시작하는 이름 포함)이면서 프로젝트 안도, 프로젝트를 품은 폴더도 아닐 때만(프로젝트 비교는 대소문자 무시) 받고, 그 밖(빈 값, 임시 폴더 자체, 프로젝트 안, `src/`, 대소문자만 다른 경로 등)은 아무것도 지우지 않고 오류로 끝낸다. 지킬 곳을 막는 대신 허용할 곳만 정해, 대소문자를 구분하지 않는 파일 시스템에서도 우회되지 않게 한다.
- zip(R4): 새 의존성을 들이지 않으려고 `scripts/package.mjs`에 작은 zip 작성기(deflate, CRC32, 중앙 디렉터리)를 둔다. 파일은 경로 순으로 넣고 시각은 고정해(1980-01-01) 같은 입력이면 같은 zip이 나온다. 혹시 남은 `.map`은 넣지 않는다. 버전은 `src/manifest.json`의 `version`.
- 스크린샷(R5): Playwright(이미 있는 개발 의존성)로 `dist/`를 확장으로 올려 headless로 찍는다(사용자 요청 없이 보이는 창을 띄우지 않음). 예시 북마크·폴더(이모지 아이콘)를 넣고(태그는 카드에 보이지 않으므로 넣지 않음), 사이트 이미지는 네트워크 없이 대체 아트로 보인다. 시험 시간을 늘리지 않게 `npm run check`에는 넣지 않는다.
- 개인정보처리방침(R6): 저장소가 비공개라 공개 URL은 사용자가 정한다(예: 저장소 공개, GitHub Gist, Notion 공개 페이지). 문서 안에 이 점을 적지는 않고 `docs/STORE.md`의 제출 순서에 적는다. 연락처 이메일은 사용자 Git 설정이 아닌 자리표시(`<연락처 이메일>`)로 두어 사용자가 채운다.
- 확장 이름: 아직 정하지 않았으므로(§14) 지금 이름 `Bookmark Tile Gallery`로 문안을 쓰고, STORE.md에 바꿀 자리를 적는다. manifest의 이름·설명은 바꾸지 않는다.
- 버전: `0.1.0` 그대로.

## 영향 범위

- 새 파일: `scripts/icons.mjs`, `scripts/package.mjs`, `scripts/screenshots.mjs`, `src/icons/*.png`, `docs/PRIVACY.md`, `docs/STORE.md`, `tests/unit/release.test.ts`
- 수정: `scripts/build.mjs`, `src/manifest.json`, `package.json`(scripts만, 의존성 변경 없음), `.gitignore`, `tests/unit/manifest.test.ts`, `.workflow/PROJECT_CONTEXT.md` §17·상태 줄, `docs/HANDOFF.md`

## R별 검증 방법

- R1: 단위 — 네 PNG의 서명·IHDR 크기·색 형식(8비트 RGBA). `npm run icons` 뒤 `git status`에 변화 없음(같은 결과).
- R2: 단위(manifest 시험) — `icons`·`action.default_icon` 경로와 파일 존재, 권한 그대로.
- R3·R4: 단위 — 임시 폴더로 `build.mjs --release --out`과 기본 빌드를 실행해 `.map` 유무 비교. `package.mjs`로 만든 zip을 시험 안의 작은 읽기기로 풀어 파일 목록이 `dist/`와 같고 내용이 같은지, `.map` 없음, `manifest.json` 있음. 실제 `npm run package` 실행과 `unzip -l`.
- R5: `npm run screenshots` 실행 뒤 PNG 크기 1280×800 확인, 이미지를 직접 봄.
- R6: 문서를 manifest·코드(권한, 요청 대상, 저장소)와 대조해 다시 읽음.
- R7: 파일 확인.
- R8: `npm run check`.
