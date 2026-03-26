# Firebase Prep

현재 앱은 로컬 스토리지 기반입니다. Firebase 연동 전 단계로 아래 구조를 준비해두었습니다.

## 설정 파일

- `app-config.example.js`
  - Firebase 프로젝트 키와 컬렉션 이름 자리
- `data-source.js`
  - 현재는 로컬 어댑터를 사용
  - 이후 Firestore 어댑터로 교체할 진입점

## 추천 컬렉션

- `professors`
  - 교수 기본 정보
  - 예: `professor`, `focus`, `difficulty`, `workload`, `quickTip`
- `documents`
  - 교수 문서 본문
  - 예: `professorId`, `survival`, `strategy`, `archive`
- `contributions`
  - 사용자 제보
  - 예: `professorId`, `type`, `text`, `suggestedDifficulty`, `suggestedWorkload`, `status`
- `professorRequests`
  - 없는 교수 문서 요청
  - 예: `professor`, `reason`, `status`
- `adminActivityLogs`
  - 나중에 구글 로그인 연동 후 관리자 편집/승인 로그 저장

## 다음 순서

1. Firebase 프로젝트 생성
2. `app-config.js` 생성 후 실제 키 입력
3. Firestore 규칙 작성
4. `data-source.js`의 로컬 어댑터를 Firestore 어댑터로 교체
5. 관리자 이메일 기반 로그를 `adminActivityLogs`에 기록
