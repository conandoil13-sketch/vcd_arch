# CD Archive Prototype

정적 서버와 GitHub Pages에 바로 올릴 수 있는 멀티페이지 프론트엔드 프로토타입입니다.

## 페이지 구성

- `index.html`: 탐색 중심 메인 페이지
- `professor.html`: 교수 상세 플레이북
- `contribute.html`: 익명 제보 입력 페이지
- `admin.html`: 관리자 테스트/검토 화면

## 스크립트 구성

- `data.js`: 목업 데이터 시드
- `shared.js`: 공통 상태와 유틸리티
- `home.js`, `professor.js`, `contribute.js`, `admin.js`: 페이지별 로직

## 실행

```bash
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000` 으로 확인할 수 있습니다.

## 테스트 포인트

- 메인에서 검색 후 교수 상세로 이동
- 기여 페이지에서 제보 입력
- 관리자 페이지에서 승인/보류/반려 상태 변경

## 다음 단계

- GitHub Pages에 그대로 배포 가능
- Firebase 연동 시 `shared.js`의 로컬 스토리지 로직을 Firestore CRUD로 교체
- 관리자 화면을 인증 기반 페이지로 분리

## Firebase 준비

- `app-config.example.js`: Firebase 설정 예시
- `data-source.js`: 로컬 어댑터 자리, 이후 Firebase 어댑터로 교체 예정
- `FIREBASE_PREP.md`: 추천 컬렉션 구조와 연동 순서
