# KssReferenceWeb — GitHub Pages 체험판

운영 주소: https://ParkDongR.github.io/ParkDongRyeol2/

ASP.NET Core 로컬 프로젝트의 공개 제품 UI를 GitHub Pages에서 볼 수 있게 변환한 정적 체험판입니다.

- 홈, 19개 제품 분류, 81개 소분류, 680개 시리즈와 표본 273개 품번
- 제품 검색, 규격표와 표 내부 검색, 이미지 확대
- 견적/샘플 선택 목록: 해당 브라우저에만 저장, 수량 변경/삭제/CSV 저장
- 문의 초안 텍스트 다운로드: 실제 발송/접수 없음
- 제품 CSV 다운로드, PC/모바일 대응

GitHub Pages는 C# 서버를 실행하지 않습니다. 실제 회원가입·로그인·서버 접수·관리자는 제공하지 않으며, 해당 메뉴에서 이를 안내합니다. 원본 ASP.NET Core 프로젝트의 서버 기능은 이 배포에 포함되지 않습니다. 로컬 AppData, 회원/비밀번호/접수 내역, 개발 환경 설정은 업로드하지 않습니다.

## 수정할 파일

- `data/catalog.json`: 제품 데이터·이미지 경로
- `js/site.js`: 화면과 동작
- `css/site.css`: 디자인
- `index.html`: 문서와 공통 아이콘
- `assets/`, `images/`, `fonts/`: 이미지·글꼴

Pages 설정: main 브랜치의 / (root) 게시, `.nojekyll` 사용. 문서/이미지 경로는 저장소 하위 경로에 맞춘 상대 경로입니다. 페이지별 주소는 `index.html?action=products1` 같은 정적 URL을 사용합니다.

회사 소개 일부는 대체 콘텐츠이고, 제품 데이터는 공개 참고 페이지 조사 표본입니다. 공식 모든 전기 거래·접수 서비스가 아닙니다. Mulish 글꼴 라이선스는 `fonts/OFL.txt`에 있습니다.
