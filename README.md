# Hyunseo Lee — Portfolio V8

## 1. 로컬 실행 (Windows PowerShell)
V1/V2와 별도 폴더에 압축을 풀고 VS Code에서 `package.json`이 있는 폴더를 엽니다.

```powershell
npm.cmd run dev
```

http://localhost:4321 접속. Node.js 22 이상 필요, 별도 npm install 불필요. 기존 실행 창이 있다면 Ctrl+C로 종료하세요. 토큰이 없으면 로컬 샘플 연구 두 건과 프로필을 사용합니다. Notes는 비어 있습니다.

## 2. Notion 관리 공간
- [Portfolio Manager](https://app.notion.com/p/4373ce3f99af8121af2bec07fcfde249)
- [Research](https://app.notion.com/p/4373ce3f99af81c3b165c53748913a4d): `Name`, `Category`, `Status`, `Year`, `Summary`, `GitHub`, `Presentation`, `Publication`, `Paper`, `Thumbnail`, `Featured`, `Publish`, `Order`
- [Notes](https://app.notion.com/p/4373ce3f99af81ca8d1affea820fc61d): `Name`, `Category`, `Tags`, `Date`, `Summary`, `Publish`
- [Profile](https://app.notion.com/p/4373ce3f99af81f1a19bc4729769bb80): `Name`, `Headline`, `Affiliation`, `Summary`, `Interests`, `GitHub`, `CV`, `Publish`

Research 상세 설명 및 Notes 본문은 노션 페이지 안에 일반 블록으로 작성합니다. Research의 Featured는 Home에 보여줄 연구, Order는 낮은 숫자부터 정렬, Publish는 공개 여부입니다. Paper와 CV에는 공개 가능한 PDF, Thumbnail에는 이미지 한 장을 넣습니다. Publication에는 학술대회명/논문 제목/실제 진행 상태를 기록하세요. Profile은 Publish를 체크한 행 하나만 허용하며 Interests는 `·`로 구분합니다. 템플릿은 DB의 New 메뉴에서 선택합니다. 새 글 템플릿은 Publish 꺼짐 상태입니다.

## 3. Notion API 연결
1. https://www.notion.so/my-integrations 에서 내부 integration을 만들고 Read content 권한을 부여합니다.
2. Portfolio Manager 페이지의 `···` > Connections(연결)에서 해당 integration을 추가합니다. 3개 데이터베이스에 접근 가능한지 확인합니다.
3. 토큰을 복사해 로컬 테스트용 `.env`를 만듭니다. `.env.example`을 복사해 이름을 `.env`로 바꾸고 `NOTION_TOKEN=발급한_토큰`을 입력하세요. 토큰은 대화, 공개 코드, 스크린샷에 공유하지 않습니다. `.env`는 Git에서 제외됩니다.
4. `npm.cmd run dev`로 실제 데이터를 확인합니다. Data source ID 3개는 이미 `src/build.mjs`에 설정되어 있습니다. 필요하면 `NOTION_NOTES_ID`, `NOTION_RESEARCH_ID`, `NOTION_PROFILE_ID`로 덮어쓸 수 있습니다.

## 4. GitHub Pages 배포
1. GitHub에 `Dino1121/dino1121.github.io` 이름의 public 저장소를 생성합니다. 이미 있다면 덮어쓰지 말고 기존 내용을 확인합니다.
2. 이 프로젝트의 소스를 main 브랜치에 올립니다. `.github/workflows/deploy.yml`도 포함합니다. `.env`, `dist`는 제외합니다.
3. Repository Settings > Secrets and variables > Actions > New repository secret에서 이름 `NOTION_TOKEN`, 값은 발급한 토큰을 지정합니다.
4. Settings > Pages > Build and deployment > Source에서 GitHub Actions를 선택합니다.
5. Actions > Publish portfolio > Run workflow를 실행합니다. 성공하면 https://dino1121.github.io/ 에 게시됩니다. 이후 매시 13분, 43분에 예약 실행합니다(실제 시작 지연 가능). 노션 수정 후 수동 Run workflow도 가능합니다.

## 5. 유의사항
- 실제 API 연결은 토큰을 발급하고 페이지 접근 권한을 부여한 이후 테스트 가능합니다. 배포 워크플로는 토큰이 없으면 실패하도록 설정되어 있습니다.
- Publish 체크한 페이지의 본문 전체 및 첨부파일이 공개됩니다. 공개 취소 후 다음 배포에서 사라지지만 이미 다운로드된 파일/캐시는 회수할 수 없습니다. 공개하지 않을 정보는 별도 페이지에 작성하세요.
- PDF와 이미지 첨부는 빌드 시 복사합니다. 개별 파일 최대 20 MB; 지원 형식 JPEG/PNG/WebP/GIF/AVIF/PDF. 지원되지 않는 블록은 빌드 로그에서 확인합니다. 수식은 MathJax CDN을 사용합니다.
- 화면 전환은 지원 브라우저의 View Transition API로 구현하며, 미지원 또는 모션 감소 설정에서는 즉시 전환합니다. 상단 Hero도 테마에 따라 배경과 텍스트가 변경됩니다. V8은 Hero 전체를 Canvas 2D 기반의 입체적인 입자 공간으로 구성합니다. 테마별 입자의 색과 명암을 별도로 설정하고, 스크롤로 화면 밖에 나가거나 탭이 숨겨지면 애니메이션을 중지합니다. 모션 감소 설정에서는 정지 화면을 표시합니다.
- 이미지 썸네일이 없는 연구는 텍스트 목록으로 표시합니다. 논문 원문 및 채택 상태는 확인 후 직접 업데이트하세요.

## 6. 테스트
`npm.cmd test` 및 `npm.cmd run build`.

### V8.1
라이트 모드만 변경: 어두운 점 대신 은회색/민트색 입자, 부드러운 글로우와 옅은 공간 조명, 입자 밀도 감소. 다크 모드와 그 외 기능은 V8과 동일합니다.

## V8.2 — Home 구성
- V8.1의 Hero, Infinite Space, 테마 전환, Research/Notes/About 및 Notion 연동을 유지합니다.
- Home에는 Profile의 소속·소개, 관심사, Featured를 체크한 연구 중 기존 정렬 기준 앞 2개, 각 메뉴 안내만 표시합니다.
- 전체 Notes와 Research는 각각 전용 페이지에서 확인합니다.
