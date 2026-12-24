# 크롬 웹스토어 등록 따라하기

처음 등록하는 사람이 순서대로 따라 할 수 있게 적었습니다. 붙여 넣을 문안(설명·권한 사유·데이터 사용 답)은 `docs/STORE.md`에 있습니다. 화면 이름과 등록비는 바뀔 수 있으니 대시보드에 보이는 값을 따르세요.

## 0. 출시 전에 정할 것

- [x] 이름: `Bookmark Console – Visual Bookmark Manager`(한국어 `북마크 콘솔 – 비주얼 북마크 매니저`, 075). 바꾸려면 `docs/STORE.md`의 "이름을 바꿀 때"에 적은 곳을 함께 바꿉니다.
- [x] 아이콘: 바다 아이콘으로 정했습니다(071, `src/icons/icon.svg`). 바꾸려면 `src/icons/icon.svg`(16·32px은 `icon-small.svg`)를 고친 뒤 `npm run icons`로 PNG를 다시 그립니다.
- [x] 버전: 첫 출시는 `0.1.0`입니다(075). 버전은 `src/manifest.json`의 `version` 한 곳에만 있고(079), 다음부터는 올릴 때마다 숫자를 올려야 업로드됩니다(7절).
- [x] 연락처 이메일: `gustjq2580@gmail.com`(075, `docs/PRIVACY.md`에 채움). 스토어에 공개되는 연락처 메일은 나중에 대시보드에서 바꿀 수 있습니다.

## 1. 개발자 계정 만들기 (한 번만)

1. 출시에 쓸 구글 계정에 **2단계 인증**을 켭니다(없으면 등록이 막힙니다). 이 계정의 메일(개발자 계정 메일)은 등록한 뒤 바꿀 수 없습니다. 바꾸려면 새 개발자 계정을 만들고 항목 이전을 신청해야 합니다(확장 ID는 그대로). 함께 일할 사람은 나중에 계정에 더할 수 있습니다.
2. <https://chrome.google.com/webstore/devconsole> 에 그 계정으로 들어갑니다.
3. 개발자 계약과 정책에 동의합니다.
4. 등록비(지금까지 $5, 1회)를 결제합니다. 이 값은 화면에 보이는 금액을 확인하세요.
5. 계정 설정(Account)에서
   - 게시자 이름(스토어에 보일 이름), 연락처 이메일(`gustjq2580@gmail.com`)을 넣고 **이메일 인증**을 마칩니다. 연락처 이메일은 나중에 여기서 바꿀 수 있습니다.
   - **판매자(Trader) 여부**를 고릅니다. 돈을 벌지 않는 개인 프로젝트면 보통 "비판매자(non-trader)"입니다. 수익화하면 판매자로 주소·전화 등을 공개해야 합니다(EU 규정).

## 2. 올릴 파일 준비 (이 저장소에서)

```bash
npm ci
npm run check
npm run package
npm run screenshots
```

- `release/bookmark-console-0.1.0.zip` — 업로드할 패키지
- `release/screenshot-1.png`, `screenshot-2.png` — 1280×800 스크린샷 영어판(다크·라이트, 최소 1장, 최대 5장)
- `release/screenshot-ko-1.png`, `screenshot-ko-2.png` — 같은 장면의 한국어판
- `src/icons/icon-128.png` — 스토어 아이콘(128×128)
- `release/promo-small.png` — 작은 홍보 타일 440×280(`npm run screenshots`가 스크린샷과 함께 만듦, 075)
- (선택) 대형 홍보 타일 1400×560 — 만들지 않았습니다(스토어 첫 화면에 뽑힐 때만 쓰임).

올리기 전에 `chrome://extensions` → 개발자 모드 → "압축해제된 확장 프로그램 로드"로 `dist/`를 한 번 직접 써 봅니다.

## 3. 개인정보처리방침 주소 확인하기

저장소가 공개라 따로 올릴 곳은 필요 없습니다. 아래 주소를 그대로 씁니다. `main`의 글이 바로 보입니다.

    https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager/blob/main/docs/PRIVACY.md

1. `docs/PRIVACY.md`를 한 번 읽습니다. 본인 이름으로 하는 약속입니다.
2. 로그인 안 한 브라우저(시크릿 창)에서 위 주소가 열리는지 확인합니다.

저장소를 다시 비공개로 바꾸면 이 주소가 열리지 않습니다. 그때는 누구나 볼 수 있는 다른 곳에 올리고 대시보드의 주소를 바꿉니다.

## 4. 새 항목 만들고 zip 올리기

1. 대시보드 → **새 항목(New item)** → zip을 끌어 놓습니다.
2. 오류가 나면 대부분 manifest 문제입니다(버전이 이전과 같음, 아이콘 경로 등). 메시지를 알려 주시면 고칩니다.

## 5. 탭별로 채우기

### 스토어 등록정보(Store listing)
- 글: `docs/STORE.md`의 "스토어 등록정보"(카테고리, 언어, 상세 설명 영어·한국어)를 붙여 넣습니다. 이름과 짧은 설명은 manifest에서 저절로 들어갑니다.
- 그래픽: 아이콘 `src/icons/icon-128.png`, 작은 홍보 타일 `release/promo-small.png`(언어별로 바꿀 수 없어 영어로 만들었습니다). 스크린샷은 영어 등록정보에 `release/screenshot-1.png`·`release/screenshot-2.png`를, 한국어 등록정보에 따로 올릴 수 있으면 `release/screenshot-ko-1.png`·`release/screenshot-ko-2.png`를 올립니다.
- 홈페이지 URL: `https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager`, 지원 URL: 그 뒤에 `/issues`. 공식 URL과 동영상은 비워 둡니다.

### 개인정보 보호(Privacy)
- 단일 목적, 권한별 사유, 원격 코드 "사용 안 함", 데이터 사용 체크: 모두 `docs/STORE.md` "개인정보 보호 탭"을 그대로 붙여 넣습니다(검토자가 읽기 쉬운 영어 답 권장). 2026-12-24의 화면에는 원격 코드와 선택 권한(모든 웹사이트 접근)의 칸이 없었습니다.
- 개인정보처리방침 URL: 3의 주소.
- 권한 사유를 비우거나 대충 쓰면 반려 사유가 됩니다. 빠짐없이 채웁니다.

### 배포(Distribution)
- 결제: 무료.
- 공개 범위: 처음엔 **비공개(Private, 테스터만)** 또는 **목록에 없음(Unlisted, 주소를 아는 사람만)**으로 올려 실제 설치·동기화를 확인한 뒤 **공개(Public)**로 바꾸는 것을 권합니다. 비공개 등록은 PC마다 같은 확장 ID를 주므로 `storage.sync` 동기화 시험에도 좋습니다.
- 지역: 모든 지역.

## 6. 검토 제출

1. 오른쪽 위 **검토를 위해 제출(Submit for review)**.
2. "검토 통과 후 자동 게시"를 끄면 통과 뒤 직접 게시 버튼을 누를 수 있습니다(홍보 날짜를 맞출 때 유용). 30일 안에 게시하지 않으면 초안으로 돌아가 다시 제출해야 하니, 날짜를 맞출 일이 없으면 켜 둡니다.
3. 검토는 보통 며칠, 길면 몇 주입니다. 이 확장은 선택 권한으로 `http://*/*`, `https://*/*`를 요청하므로 더 꼼꼼히 볼 수 있습니다.
4. 반려되면 메일에 정책 항목이 적혀 옵니다. 그 메일을 보여 주시면 고칠 곳을 찾겠습니다.

## 7. 게시 뒤

- 스토어 주소를 홍보에 씁니다(핵심 문구: 개발자 서버가 없고, 개발자는 아무 데이터도 받지 않음. 동기화와 미리보기가 있으니 '크롬 밖으로 나가지 않는다'고는 쓰지 않음).
- `CHANGELOG.md`의 제목 `0.1.0`에 적은 '제출'을 게시된 날짜로 바꿉니다.
- 업데이트: `CHANGELOG.md` 맨 위 제목을 새 버전과 날짜로 바꾸고 `src/manifest.json`의 `version`을 같은 값으로 올립니다(다르면 단위 시험이 실패) → `npm run package` → 대시보드의 그 항목에서 **패키지 → 새 패키지 업로드** → 제출. 앞의 것이 아직 심사 중이면 먼저 심사를 취소해야 합니다.
- 사용자 리뷰·지원 요청은 대시보드에서 확인합니다.

## 참고(공식 문서)

- 개발자 등록: <https://developer.chrome.com/docs/webstore/register>
- 웹스토어 문서(게시·이미지·개인정보·검토): <https://developer.chrome.com/docs/webstore>
