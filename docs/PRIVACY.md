# 개인정보처리방침 — Bookmark Console

시행일: 2026-12-22

Bookmark Console(북마크 콘솔, 이하 "확장")는 크롬 북마크를 썸네일 타일로 보여 주는 크롬 확장 프로그램입니다. 확장은 개발자가 운영하는 서버가 없으며, 사용자의 데이터를 개발자나 제3자에게 보내거나 팔지 않습니다. 분석·광고·추적 코드도 없습니다. 이 확장은 다루는 데이터를 제한적 사용(Limited Use) 요건을 포함한 크롬 웹스토어 사용자 데이터 정책에 맞게 씁니다.

## 다루는 데이터와 저장 위치

| 데이터 | 저장 위치 | 설명 |
| --- | --- | --- |
| 북마크(제목, 주소, 폴더) | 크롬 북마크 | 갤러리에 보이고, 사용자가 이름 바꾸기·폴더 만들기·옮기기·지우기를 할 때만 바꿉니다. 크롬의 북마크 동기화를 따릅니다. 보고 있는 페이지를 우클릭 메뉴(`북마크 콘솔` → `북마크 추가…`, 툴바 아이콘의 `이 페이지 북마크 추가…`)나 바로 북마크 단축키로 북마크할 때는, 사용자가 누른 그 탭의 주소와 제목만 읽어 북마크를 만듭니다. 다른 탭은 읽지 않습니다. |
| 태그, 직접 지정한 썸네일(이미지 주소, 또는 직접 넣은 글자와 고른 색), 폴더 색(폴더 자리를 줄인 값과 색 이름), 폴더 썸네일(직접 넣은 글자 또는 이미지 주소, 폴더 자리를 줄인 값으로), 폴더마다 고른 모양(폴더 자리를 줄인 값과 모양 이름) | `chrome.storage.sync` | 사용자의 구글 계정으로 크롬이 동기화합니다. |
| 웹 미리보기·유튜브 재생목록 썸네일 주소 캐시, 색이나 썸네일, 모양을 고른 폴더의 이 PC 북마크 번호, 바로 북마크할 때 쓰는 폴더(작은 창에서 마지막으로 고른 폴더와 그 북마크의 이 PC 북마크 번호, 고른 시각), 업데이트 알림을 보일 때까지 업데이트된 버전 번호 | `chrome.storage.local` | 이 PC에만 있습니다. |
| 사용자가 고른 썸네일 사진(북마크와 폴더), 사용자가 캡처한 페이지 화면 | 확장의 IndexedDB | 이 PC에만 있고 동기화하지 않습니다. 줄인 사본만 저장합니다. 폴더 사진은 이 PC의 폴더 번호로 저장하고, 폴더가 없어지면 지웁니다. 화면은 사용자가 그 페이지의 우클릭 메뉴로 요청할 때만, 북마크한 페이지일 때만 찍습니다. |
| 화면 설정(정렬 방식, 태그 정렬, 보기, 폴더마다 보기, 테마, 배경, 언어, 단축키), 폴더 창 위치와 크기, `폴더로 옮기기`와 바로 북마크 작은 창에서 최근 고른 폴더(이 PC 북마크 번호, 5개까지), 단축키 안내를 한 번만 보이기 위한 표시 | 확장 페이지의 localStorage | 이 PC에만 있습니다. |
| 백업 파일(사용자가 고른 태그, 직접 지정한 썸네일, 폴더 꾸미기, 사진, 화면 설정. 폴더 사진과 폴더마다 보기는 폴더 자리를 줄인 값으로) | 사용자가 내보낸 JSON 파일 | 설정의 `백업`에서 사용자가 내보낼 때만 만들어 브라우저의 다운로드로 저장합니다. 확장이 어디로도 보내지 않으며, 사용자가 고른 파일에서만 가져옵니다. 북마크 자체는 담지 않습니다. |

설정의 `초기화`로 태그, 썸네일, 화면 설정(언어는 빼고 폴더 창 위치와 크기는 함께)을 골라 지우거나 이 확장이 저장한 모든 것을 지울 수 있습니다. 태그와 썸네일은 동기화된 모든 PC에서 지워집니다. 지우기 전에 `백업`으로 파일에 담아 두었다가 다시 가져올 수 있습니다. 가져온 태그·썸네일·폴더 꾸미기는 동기화된 모든 PC에 반영됩니다. 설정의 `저장 공간`에서 `정리`를 누르면 이 PC의 크롬에 없는(지운) 북마크의 태그·썸네일·사진과 없는 폴더의 꾸미기를 지웁니다. 누르지 않으면 지우지 않습니다. 폴더 사진은 위 표처럼 폴더가 없어지면 저절로 지웁니다.

## 네트워크 요청

확장이 보내는 요청은 아래 경우뿐이며, 모두 사용자의 브라우저에서 바로 나가고 개발자의 서버를 거치지 않습니다.

- **미리보기(선택):** 사용자가 `미리보기 켜기`를 눌러 사이트 접근 권한을 허락했을 때만 아래 두 가지를 요청합니다. 모든 북마크를 한꺼번에 요청하지 않고, 화면에 보이거나 곧 보일 북마크의 것만 요청합니다. `미리보기 끄기`를 누르면 권한을 돌려주고 요청을 멈춥니다. 기다리던 요청은 보내지 않고, 진행 중인 요청은 끊습니다. `chrome://extensions`에서 사이트 접근을 거둬도 같습니다.
  - **유튜브 썸네일:** 유튜브 영상 북마크의 썸네일을 `i.ytimg.com`에서, 재생목록 북마크의 썸네일 주소를 `www.youtube.com/oembed`에서 받아 그 이미지를 유튜브 이미지 서버(`*.ytimg.com`)에서 받습니다. 이때 해당 영상·재생목록 ID가 유튜브에 전달됩니다. 재생목록 썸네일 주소는 이 PC에 저장해 두고, 찾은 것은 30일, 없던 것은 1일이 지나면 다시 확인합니다. 요청이 실패하면(연결 끊김 등) 저장하지 않고 다음에 다시 요청합니다.
  - **웹 미리보기:** 북마크한 웹 페이지를 쿠키 없이 받아 대표 이미지(`og:image` 등) 주소를 찾고, 그 이미지를 페이지가 가리키는 주소에서 받아 보여 줍니다. 이 주소는 북마크한 사이트와 다른 호스트(이미지 서버 등)일 수 있습니다. 내부망 주소의 북마크와 대표 이미지는 요청하지 않습니다. 결과는 이 PC에 저장해 두고, 이미지를 찾은 페이지는 30일, 찾지 못한 페이지는 7일, 요청이 실패한 페이지(연결 끊김, 시간 초과 등)는 1일이 지나면 다시 확인합니다. 이렇게 기한이 지난 결과는 갤러리를 열 때 지웁니다.
- **직접 지정한 이미지 주소:** 사용자가 북마크나 폴더에 넣은 이미지 주소의 이미지를 불러옵니다.

이미지 요청에는 리퍼러를 보내지 않습니다.

북마크를 열면 그 주소가 브라우저 탭에서 열립니다. `유튜브로 이어 보기`를 누르면 그때 보이는 유튜브 영상 북마크의 영상 ID(50개까지)를 담은 유튜브 주소가 새 탭에서 열립니다.

## 문의

gustjq2580@gmail.com

---

# Privacy Policy — Bookmark Console

Effective: 2026-12-22

Bookmark Console ("the extension") shows your Chrome bookmarks as thumbnail tiles. The developer runs no server, and the extension does not send or sell your data to the developer or any third party. It contains no analytics, advertising or tracking code. Bookmark Console uses the data it handles in line with the Chrome Web Store User Data Policy, including its Limited Use requirements.

## Data handled and where it is kept

| Data | Where | Notes |
| --- | --- | --- |
| Bookmarks (titles, URLs, folders) | Chrome bookmarks | Shown in the gallery; changed only when you rename, create folders, move or delete. Synced by Chrome's own bookmark sync. When you bookmark the page you are viewing from the right-click menu (`Bookmark Console` → `Add bookmark…`, or `Bookmark this page…` on the toolbar button) or with the shortcut for it, only the address and title of that tab are read to make the bookmark. No other tab is read. |
| Tags, thumbnails you set (image URLs, or text you type and the color you choose), folder colors (a short hash of the folder's place and the color name), folder thumbnails (text you type or an image URL, by that short hash), each folder's own shape (that short hash and the shape name) | `chrome.storage.sync` | Synced by Chrome through your Google account. |
| Cached web preview and YouTube playlist thumbnail URLs, this computer's bookmark ids of the folders you gave a color, a thumbnail or a shape, and the folder pages you bookmark that way go in (the one chosen last in the small window and the bookmark it was chosen for, by this computer's bookmark ids, and when it was chosen), and the version number after an update until the gallery has told you of it | `chrome.storage.local` | This computer only. |
| Thumbnail photos you choose (for bookmarks and folders), page screens you capture | The extension's IndexedDB | This computer only, not synced; a reduced copy is stored. A folder's photo is kept by the folder's id on this computer and removed once the folder is gone. A page is captured only when you ask from its right-click menu, and only if it is bookmarked. |
| Display settings (sort order, tag order, view, each folder's view, theme, backdrop, language, shortcuts), the folder window's place and size, the folders last chosen in `Move to folder` or in the small window of a page you bookmark (up to five, by this computer's bookmark ids), and a mark so the shortcut tip shows only once | The extension page's localStorage | This computer only. |
| Backup files (the tags, thumbnails you set, folder styles, photos and display settings you choose; folder photos and each folder's view by that short hash) | A JSON file you export | Made only when you export one from `Backup` in the settings, and saved through the browser's downloads. The extension sends it nowhere, and imports only from a file you choose. Your bookmarks themselves are not in it. |

`Reset` in the settings deletes the tags, the thumbnails or the display settings (all but the language, the folder window's place and size among them) you choose, or everything the extension keeps. Tags and thumbnails are deleted on every synced computer. Before that, `Backup` can save them to a file to import later; imported tags, thumbnails and folder styles reach every synced computer. `Clean up` under `Storage` in the settings deletes the tags, thumbnails and photos of bookmarks, and the styles of folders, that this computer's Chrome no longer has; they are not deleted until you press it. A folder's photo is removed by itself once the folder is gone, as the table says.

## Network requests

The extension makes only these requests, all sent straight from your browser and never through a server of the developer:

- **Previews (optional):** only after you press "Turn on previews" and grant access to websites, the extension makes the two kinds of requests below, and only for the bookmarks on screen or about to scroll into view, not for all of them at once. Turning previews off returns the permission and stops the requests: those waiting are not sent, and those under way are cut off. Removing the site access in `chrome://extensions` does the same.
  - **YouTube thumbnails:** thumbnails of YouTube video bookmarks from `i.ytimg.com`, and the thumbnail address of playlist bookmarks from `www.youtube.com/oembed`, the image then from YouTube's image servers (`*.ytimg.com`). YouTube receives the video or playlist ID. A playlist's thumbnail address is kept on this computer and checked again after 30 days, or after 1 day when the playlist had none. A failed request (offline, for example) is not kept, and is made again next time.
  - **Web previews:** your bookmarked web pages are fetched without cookies to find the image they name (`og:image` and the like), and that image is loaded from the address the page gives and shown. That address may be on a different host from the bookmarked site (an image server, for example). Bookmarks and images at addresses on the local network are not requested. Results are kept on this computer, and a page is checked again 30 days after its image was found, 7 days after none was found, or 1 day after a failed request (offline, timed out and the like). Results past that time are deleted when the gallery opens.
- **Image URLs you set:** the image at an address you enter for a bookmark or a folder is loaded.

Image requests are sent without a referrer.

Opening a bookmark opens its address in a browser tab. `Watch on YouTube` opens, in a new tab, a YouTube address that holds the video IDs of the YouTube bookmarks shown at that moment (up to 50).

## Contact

gustjq2580@gmail.com
