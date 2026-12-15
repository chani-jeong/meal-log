# MealLog - 식단 기록 & 영양성분 계산

끼니별로 먹은 음식을 기록하고 열량·영양성분을 계산하며, 목표 대비 달성률과 장기별 영양 부담을 보여 주는 웹 서비스입니다.

- 배포 주소 (JCloud): http://s.jedutools.io:21019
- 시연 영상: https://www.youtube.com/watch?v=IHPrSaIMYJc
- 팀: 정찬이(chani-jeong), (한지원)(won-ji1)


## 테스트 계정

평가용 테스트 계정은 LMS 제출물에 기재했습니다.
배포 주소의 회원가입 화면에서 새 계정을 만들어 바로 사용할 수도 있습니다.

## 주요 기능

- 이메일 회원가입·로그인·로그아웃 (Firebase Authentication)
- 로그인하지 않으면 로그인 화면으로 이동
- 날짜·끼니(아침/점심/저녁/간식)별 식사 기록 추가·조회·수정·삭제 (Cloud Firestore)
- 삭제 후 되돌리기
- 같은 끼니의 같은 음식은 섭취량 합치기 (최대 2000g)
- 100g당 영양성분 입력 또는 음식 검색으로 자동 채우기
- 목표(감량·유지·증량)와 목표 칼로리 저장, 달성률 표시
- 장기별 영양 부담 시각화 (바디맵)
- 오프라인·저장 실패 시 안내 메시지

## 기술 스택

React 19, Vite, React Router, Firebase (Authentication, Cloud Firestore), Node.js 테스트 러너, GitHub Actions, JCloud(Ubuntu 24.04 + nginx)

## 설치와 실행

Node.js 24 이상이 필요합니다.

```bash
git clone https://github.com/chani-jeong/meal-log.git
cd meal-log
npm install
```

### Firebase 설정

1. 프로젝트 폴더에 `.env.local` 파일을 만들고 `.env.example`의 항목을 채웁니다.
   값은 Firebase 콘솔 → 프로젝트 설정 → 내 앱 → SDK 설정에서 확인합니다.

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

2. Firebase 콘솔 → Authentication → 로그인 방법에서 **이메일/비밀번호**를 사용 설정합니다.
3. Firebase 콘솔 → Firestore Database → 규칙에 `firestore.rules` 내용을 붙여 넣고 게시합니다.
4. 배포 주소에서 로그인하려면 Authentication → 설정 → 승인된 도메인에 배포 도메인을 추가합니다.

`.env.local`은 `.gitignore`에 포함되어 GitHub에 올라가지 않습니다.

### 개발 서버

```bash
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다.

## 테스트

```bash
npm test
```

계산·검증 로직과 패턴 코드(`src/lib/*.test.js`)를 Node.js 테스트 러너로 검사합니다.
GitHub Actions(`.github/workflows/ci.yml`)가 main에 push하거나 PR을 만들 때마다 설치 → 테스트 → 빌드를 자동으로 실행합니다.

## 빌드와 배포

```bash
npm run build
```

`dist` 폴더가 만들어집니다. JCloud 서버의 nginx 문서 폴더로 복사합니다.

```bash
scp -i <키 페어 파일> -P 11019 -r dist/* ubuntu@s.jedutools.io:/var/www/meal-log/
```

nginx 설정 (새로고침해도 React Router 주소가 404가 되지 않도록 `index.html`로 넘김):

```nginx
server {
    listen 80 default_server;
    server_name _;
    root /var/www/meal-log;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 데이터 구조

```
users/{uid}/meals/{mealId}   date, mealType, name, amount, nutrients, createdAt, updatedAt
users/{uid}/settings/goal    type, targetKcal, updatedAt
```

보안 규칙(`firestore.rules`): 로그인한 본인만 자기 데이터를 읽고 쓸 수 있고, 식사 기록은 저장할 때 날짜 형식·끼니 종류·이름 길이·섭취량(1~2000g)을 검사합니다.

## 폴더 구조

```
src/
  App.jsx               메인 화면
  main.jsx              라우터와 로그인 상태 제공
  pages/                로그인·회원가입 화면
  components/           화면 컴포넌트 (보호 라우트, 바디맵 등)
  contexts/             로그인 상태 (AuthContext)
  hooks/                Firestore 실시간 구독 (useMeals)
  services/             Firebase 초기화, 인증, 식사 기록 저장소
  lib/                  계산·검증 로직, 패턴 코드와 테스트
  data/                 음식 영양성분 예시 데이터
firestore.rules         Firestore 보안 규칙
.github/workflows/      GitHub Actions
```

## 디자인 패턴

| 패턴 | 위치 |
|---|---|
| Singleton | `src/services/firebase.js` |
| Facade | `src/services/authService.js` |
| Observer | `src/contexts/AuthContext.jsx`, `src/hooks/useMeals.js` |
| Proxy | `src/components/ProtectedRoute.jsx` |
| Repository | `src/services/mealRepository.js` |
| Adapter | `src/lib/mealMapper.js` |
| Strategy | `src/lib/goal.js` |
| Command | `src/lib/mealCommands.js` |
| Factory | `src/lib/mealFactory.js` |
