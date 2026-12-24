# 크롬 웹스토어 등록 자료

등록 화면(Chrome Web Store Developer Dashboard)에 그대로 붙여 넣을 글입니다. 하는 순서와 올릴 파일은 `docs/PUBLISH_GUIDE.md`에 있습니다.

## 스토어 등록정보

- 이름: manifest에서 자동으로 들어가고, 대시보드에서는 고칠 수 없습니다.
- 짧은 설명(요약): manifest의 `appDescription`이 자동으로 들어갑니다(132자 이하).
  - 영어: Your Chrome bookmarks as thumbnail tiles in a tab of their own, gathered with tags. No developer server: it stays in your Chrome.
  - 한국어: 크롬 북마크를 전용 탭에서 썸네일 타일로 펼쳐 보고, 태그로 모아 봅니다. 개발자 서버 없이 내 브라우저와 크롬 동기화에만 저장합니다.
- 카테고리: 도구(Tools). 대시보드에서 생산성(Productivity) 묶음 아래에 보일 수 있습니다. 대시보드의 분류 이름이 바뀌었으면 가장 가까운 것을 고릅니다.
- 홈페이지 URL: `https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager`, 지원 URL: `https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager/issues`
- 언어: 기본 언어는 영어입니다(`default_locale: en`). 한국어 등록정보를 더하고, 아래 상세 설명을 언어별로 붙여 넣습니다.

### 상세 설명 — 영어

> See your Chrome bookmarks as thumbnail tiles instead of a text list.
>
> • Click the toolbar icon to open your bookmarks in a tab of their own (your New Tab page stays as it is).
> • Each bookmark shows a color gradient and its first letter; turn on previews to see thumbnails (below).
> • Rename bookmarks, add tags, and set your own thumbnail: an image address, a photo of yours, or text you type on a color you pick. Right-click a page to use its view as that bookmark's thumbnail.
> • Search titles, addresses, folders and tags at once, or search by tag to gather bookmarks like a playlist.
> • Beside the search box, choose what to show: all, every bookmark on its own (however deep in folders), folders, or tags.
> • See every tag at a glance, the ones used most in bigger letters. Open a tag to see its bookmarks and their folders, and rename, merge or remove a tag on every bookmark at once (with undo).
> • Bookmark the page you are on from the right-click menu or a shortcut (Alt+Shift+S is suggested, Alt+Shift+K on ChromeOS), then name it, pick its folder and tag it in a small window.
> • Folders show as folder tiles with their first items peeking out. Drag to reorder or to move into a folder, and sort. Give each folder its own thumbnail (text you type, an image address or a photo), color and shape (Classic, Cards, Grid, Capsule).
> • Choose small, medium or large tiles or a list, a light or dark theme, and a backdrop (five hand-drawn scenes or a solid color).
> • Move between tiles and tags with the arrow keys and open with Enter. Take back the last thing you did with ⌘Z or Ctrl+Z.
> • Open what you found all at once, or watch the YouTube videos in it one after another.
> • Back up your tags, thumbnails, folder styles, photos and display settings to one file, and import it on another computer.
> • In English and Korean.
> • Previews (optional): YouTube videos and playlists show their thumbnails, and other sites show the image they name for themselves. Access to websites is asked only when you turn previews on.
>
> Privacy: no developer server, and no analytics or tracking code. Tags, thumbnails set by address or text, and folder styles are synced between your computers only through your Google account's Chrome sync. Photos, page captures included, are not synced: they stay on this computer unless you carry them to another with a backup file.

### 상세 설명 — 한국어

> 크롬 북마크를 텍스트 목록 대신 썸네일 카드로 한눈에 보세요.
>
> • 툴바 아이콘을 누르면 북마크 전용 탭이 열립니다(새 탭 페이지는 덮어쓰지 않습니다).
> • 북마크는 사이트마다 색 그라데이션과 첫 글자로 보이고, 미리보기를 켜면 썸네일이 보입니다(아래).
> • 카드마다 이름 바꾸기, 태그 붙이기, 썸네일 직접 지정(이미지 주소, 내 사진, 또는 직접 넣은 글자와 바탕색)을 할 수 있습니다. 보고 있는 페이지에서 우클릭 한 번으로 그 화면을 북마크 썸네일로 쓸 수도 있습니다.
> • 제목·주소·폴더·태그로 한 번에 검색하거나, 태그로만 검색해 같은 태그의 북마크를 재생목록처럼 모아 봅니다.
> • 검색창 옆에서 전체, 모든 북마크(폴더 안 것까지 하나씩), 폴더, 태그 가운데 볼 것을 고릅니다.
> • 모든 태그를 한눈에, 많이 쓴 태그일수록 크게 봅니다. 태그를 누르면 그 북마크와 폴더가 보이고, 태그 이름 바꾸기·합치기·지우기를 모든 북마크에 한 번에 합니다(되돌리기 가능).
> • 보고 있는 페이지를 우클릭 메뉴나 단축키(처음 제안 Alt+Shift+S, 크롬OS는 Alt+Shift+K)로 바로 북마크하고, 작은 창에서 이름·폴더·태그를 넣습니다.
> • 폴더는 안의 항목이 삐져나온 폴더 모양 타일로 보이고, 끌어서 순서 바꾸기·폴더로 옮기기, 정렬을 지원합니다. 폴더마다 썸네일(직접 넣은 글자, 이미지 주소, 내 사진)과 색, 모양(기본·카드·격자·캡슐)을 고를 수 있습니다.
> • 타일 크기(작은·보통·큰 타일)와 목록 보기, 테마(라이트·다크), 배경(직접 그린 그림 5장 또는 단색)을 고를 수 있습니다.
> • 방향키로 타일과 태그 사이를 옮겨 다니고 Enter로 엽니다. 마지막에 한 일은 ⌘Z·Ctrl+Z로 되돌립니다.
> • 찾은 북마크를 한꺼번에 열거나, 그 안의 유튜브 영상을 이어서 봅니다.
> • 태그·썸네일·폴더 꾸미기·사진·화면 설정을 파일 하나로 백업하고, 다른 PC에서 가져올 수 있습니다.
> • 한국어와 영어를 지원합니다.
> • 미리보기(선택): 켜면 유튜브 영상·재생목록은 썸네일을, 그 밖의 사이트는 각 사이트가 정한 대표 이미지를 보여 줍니다. 켤 때만 사이트 접근 권한을 묻습니다.
>
> 개인정보: 개발자 서버가 없고, 분석·추적 코드가 없습니다. 태그, 주소나 글자로 정한 썸네일, 폴더 꾸미기는 내 구글 계정의 크롬 동기화로만 PC 간에 동기화됩니다. 사진(캡처한 화면 포함)은 동기화되지 않으며, 백업 파일로 옮기지 않는 한 이 PC에만 있습니다.

## 개인정보 보호 탭

이 탭은 언어가 하나라서 영어 답을 붙여 넣는 것을 권합니다. 한국어는 뜻을 확인하는 용도입니다. 2026-12-24의 화면에는 호스트 권한(선택)과 원격 코드의 칸이 없어서, 호스트 권한의 설명을 단일 목적에 넣었습니다. 칸이 보이면 아래의 답을 씁니다.

### 단일 목적

- 영어: Shows the user's Chrome bookmarks as thumbnail tiles in a tab of its own, and lets the user manage each bookmark's name, tags and thumbnail. Access to websites is optional: it is asked only when the user presses "Turn on previews", to find the image each bookmarked page names (og:image), and is given back when previews are turned off.
- 한국어: 사용자의 크롬 북마크를 전용 탭에서 썸네일 타일로 보여 주고, 북마크별 이름·태그·썸네일을 관리하게 합니다. 웹사이트 접근은 선택입니다. 사용자가 `미리보기 켜기`를 누를 때만 묻고, 북마크한 페이지가 정한 대표 이미지(og:image)를 찾는 데 쓰며, 미리보기를 끄면 돌려줍니다.

### 권한별 사유 — 영어

| Permission | Justification |
| --- | --- |
| `bookmarks` | Reads the bookmarks to show them as tiles, and bookmarks the page being viewed, renames, creates folders, moves or deletes only when the user asks. |
| `storage` | Syncs tags, thumbnail addresses, thumbnail text and colors, folder colors, folder thumbnail text and image addresses, and folder shapes between the user's computers with `storage.sync`. Keeps the preview cache, this computer's bookmark ids of the folders given a color, a thumbnail or a shape, the folder that pages bookmarked from the right-click menu or the shortcut go in, the bookmark last given a folder in the small window that opens then (with that folder and the time), and the version number after an update until the gallery has told the user of it, in `storage.local`. |
| `unlimitedStorage` | Keeps the thumbnail photos the user chooses (for bookmarks and folders) and the page screenshots the user takes in this computer's IndexedDB, so they are not cleared. |
| `contextMenus` | Adds "Bookmark Console" to the right-click menu of web pages, with "Add bookmark…" (bookmarks the page) and "Use this view as the bookmark thumbnail" under it, and "Bookmark this page…" to the right-click menu of the toolbar button. |
| `activeTab` | Used only on the tab where the user presses one of the extension's menu items or the shortcut that bookmarks the page, at that moment. "Add bookmark…", "Bookmark this page…" and the shortcut read that tab's address and title to bookmark it. "Use this view as the bookmark thumbnail" captures what that tab shows as the thumbnail of that page's bookmark. This permission is not used on any other tab. |
| Host permissions (optional, `http://*/*`, `https://*/*`) | Asked only when the user presses "Turn on previews". Fetches the bookmarked pages to find the image they name (`og:image`). YouTube thumbnails do not need it but are turned on and off with the same button. Given back when previews are turned off. |

### 권한별 사유 — 한국어

| 권한 | 사유 |
| --- | --- |
| `bookmarks` | 북마크를 읽어 타일로 보이고, 사용자가 요청할 때 보고 있는 페이지 북마크하기·이름 바꾸기·폴더 만들기·옮기기·지우기를 합니다. |
| `storage` | 태그·썸네일 주소·썸네일 글자와 색·폴더 색·폴더 썸네일 글자와 이미지 주소·폴더 모양을 `storage.sync`로 PC 간 동기화하고, 미리보기 캐시와 색이나 썸네일, 모양을 고른 폴더의 이 PC 북마크 번호, 우클릭 메뉴나 단축키로 북마크한 페이지가 들어갈 폴더, 그때 뜨는 작은 창에서 마지막으로 폴더를 고른 북마크와 그 폴더·시각, 업데이트를 알릴 때까지 그 버전 번호를 `storage.local`에 둡니다. |
| `unlimitedStorage` | 사용자가 고른 썸네일 사진(북마크·폴더)과 캡처한 화면을 이 PC의 IndexedDB에 지워지지 않게 보관합니다. |
| `contextMenus` | 웹 페이지의 우클릭 메뉴에 "북마크 콘솔"을 두고 그 아래에 "북마크 추가…"(그 페이지를 북마크)와 "이 화면을 북마크 썸네일로 쓰기"를, 툴바 아이콘의 우클릭 메뉴에 "이 페이지 북마크 추가…"를 둡니다. |
| `activeTab` | 사용자가 그 메뉴나 바로 북마크 단축키를 누른 탭에만, 그 순간 씁니다. "북마크 추가…"·"이 페이지 북마크 추가…"와 단축키는 그 탭의 주소와 제목을 읽어 북마크하고, "이 화면을 북마크 썸네일로 쓰기"는 그 탭에 보이는 화면을 찍어 그 페이지 북마크의 썸네일로 씁니다. 이 권한을 다른 탭에는 쓰지 않습니다. |
| 호스트 권한(선택, `http://*/*`, `https://*/*`) | 사용자가 `미리보기 켜기`를 누를 때만 요청합니다. 북마크한 페이지를 받아 대표 이미지(`og:image`)를 찾습니다. 유튜브 썸네일은 이 권한이 필요 없지만 같은 단추로 함께 켜고 끕니다. 끄면 돌려줍니다. |

### 원격 코드

- 영어: No, I am not using remote code. All code is in the package.
- 한국어: 사용하지 않음(모든 코드는 패키지 안에 있음).

### 데이터 사용(권장 답, 보수적으로 표시)

- 수집 항목
  - "웹 기록"(Web history): 북마크 주소·제목을 다룹니다.
  - "웹사이트 콘텐츠"(Website content): 미리보기를 켜면 웹 미리보기가 페이지를 읽습니다.
  - 데이터는 사용자 기기와 사용자의 크롬 동기화에만 있고 개발자에게 오지 않습니다. 그래도 대시보드는 확장이 다루는 데이터를 표시하라고 정하므로 표시합니다.
- 세 가지 확인 항목을 모두 체크합니다(대시보드의 영어 문장, 뜻).
  - I do not sell or transfer user data to third parties, outside of the approved use cases (허용된 경우 말고는 제3자에게 팔거나 넘기지 않음)
  - I do not use or transfer user data for purposes that are unrelated to my item's single purpose (단일 목적과 무관한 용도로 쓰거나 전송하지 않음)
  - I do not use or transfer user data to determine creditworthiness or for lending purposes (신용도 판단·대출 목적으로 쓰지 않음)
- 개인정보처리방침 URL: `docs/PUBLISH_GUIDE.md` 3의 주소.

## 이름을 바꿀 때

확장 이름(075)은 영어 `Bookmark Console – Visual Bookmark Manager`, 한국어 `북마크 콘솔 – 비주얼 북마크 매니저`입니다. 이름을 바꿀 때는 아래를 함께 바꿉니다.
- 확장 이름과 툴바 글: `src/_locales/ko/messages.json`·`src/_locales/en/messages.json`의 `appName`·`actionTitle`(`manifest.json`은 `__MSG_appName__`·`__MSG_actionTitle__`)
- 갤러리 글(`src/gallery/messages.ts`): 탭 제목·숨은 h1·설정 이름 칸·우클릭 메뉴의 부모 항목(078)·썸네일 편집기의 캡처 안내(078)(`app.title`), 환영 제목(`welcome.title`), 툴바에 고정하는 법(`welcome.notPinned`, 080. 한국어 글에도 영어 이름이 있음), 단축키 안내 2단계(`shortcuts.step2`), 캡처·빠른 추가 뒤 툴바 툴팁(`action.title`, `actionTitle`과 같게)
- `src/gallery/index.html`의 처음 글: `<title>`, h1, 설정 이름 칸, 단축키 안내 2단계
- 홍보 타일 글(`scripts/screenshots.mjs`), zip 이름(`scripts/package.mjs`), 백업 파일 이름(`src/gallery/backup.ts`의 `backupFileName`)
- 이 값들을 확인하는 시험: `tests/unit/`의 manifest·backup·badge·quick-add, `tests/e2e/`의 welcome·top-bar·shortcuts·language·entry·smoke·backup·quick-add·dock-editors
- 이 문서와 `docs/PUBLISH_GUIDE.md`, `docs/PRIVACY.md`, `README.md`

백업 파일 안의 표지(`app: "bookmark-gallery"`)와 사진 저장소(IndexedDB) 이름, npm 패키지 이름은 바꾸지 않습니다. 앞의 둘은 바꾸면 옛 백업 파일과 이 PC의 사진을 읽지 못하고, 셋 다 사용자에게 보이지 않습니다.
