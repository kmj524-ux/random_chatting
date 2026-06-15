# 한울타리 — 개발자 랜덤 채팅 서비스

Figma 디자인 기반의 실시간 랜덤 채팅 웹 서비스입니다.

## 프로젝트 구조

```
.
├── backend/                    # FastAPI + WebSocket + Prisma
│   ├── app/
│   │   ├── main.py             # 앱 진입점
│   │   ├── config.py           # 환경 설정
│   │   ├── database.py         # Prisma 연결
│   │   ├── routers/            # REST API
│   │   │   ├── users.py
│   │   │   ├── rooms.py
│   │   │   ├── reports.py
│   │   │   └── blocks.py
│   │   ├── websocket/
│   │   │   ├── manager.py      # 연결 관리
│   │   │   └── handler.py      # 매칭/채팅 로직
│   │   ├── services/
│   │   │   ├── matching.py     # 랜덤 매칭 큐
│   │   │   ├── nickname.py     # 익명 닉네임 생성
│   │   │   └── profanity.py    # 욕설 필터
│   │   └── schemas/
│   │       └── models.py       # Pydantic 스키마
│   ├── prisma/
│   │   └── schema.prisma       # DB 스키마
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/                   # React + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/         # Header, Footer, Layout
│   │   │   ├── common/         # Button, Avatar, Modal
│   │   │   └── chat/           # ReportBlockModal
│   │   ├── pages/
│   │   │   ├── HomePage.tsx    # 홈 (매칭 CTA)
│   │   │   └── ChatPage.tsx    # 채팅 화면
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── websocket.ts
│   │   └── types/
│   ├── Dockerfile
│   └── nginx.conf
├── docs/
│   └── ERD.md                  # DB ERD
└── docker-compose.yml
```

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | React 19, TypeScript, Tailwind CSS, Vite |
| Backend | FastAPI, WebSocket |
| Database | PostgreSQL |
| ORM | Prisma (prisma-client-py) |

## 주요 기능

- 랜덤 1:1 매칭 (WebSocket 큐)
- 실시간 채팅 (송수신, 입퇴장 알림)
- 온라인 사용자 수 표시
- 익명 닉네임 자동 생성
- 신고 / 차단
- 욕설 필터링 (마스킹)
- 반응형 UI (PC / 태블릿 / 모바일)

## 로컬 실행 방법

### 1. PostgreSQL 실행

```bash
docker compose up postgres -d
```

### 2. Backend 실행

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

pip install -r requirements.txt
cp .env.example .env

# Prisma 클라이언트 생성 및 DB 마이그레이션
pip install prisma
python -m prisma generate
python -m prisma db push

# 서버 시작
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend 실행

```bash
cd frontend
npm install
npm run dev
```

브라우저에서 http://localhost:5173 접속

### Docker Compose (전체 실행)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## WebSocket 프로토콜

**연결:** `ws://localhost:8000/ws/{session_id}`

### 클라이언트 → 서버

| type | 설명 | payload |
|------|------|---------|
| `find_match` | 랜덤 매칭 시작 | - |
| `cancel_match` | 매칭 취소 | - |
| `message` | 메시지 전송 | `{ roomId, content }` |
| `leave_room` | 채팅방 퇴장 | `{ roomId }` |
| `ping` | 연결 유지 | - |

### 서버 → 클라이언트

| type | 설명 |
|------|------|
| `connected` | 연결 성공 + 사용자 정보 |
| `online_count` | 온라인 사용자 수 |
| `matching` | 매칭 대기/취소 |
| `matched` | 매칭 성공 + roomId, partner |
| `message` | 새 메시지 |
| `system` | 입장 알림 |
| `partner_left` | 상대 퇴장 |
| `left_room` | 퇴장 확인 |

## 배포 방법

### Railway / Render (Backend)

1. PostgreSQL 애드온 추가
2. `DATABASE_URL` 환경 변수 설정
3. Build: `pip install -r requirements.txt && prisma generate`
4. Start: `prisma db push && uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Vercel / Netlify (Frontend)

1. Build command: `npm run build`
2. Output: `dist`
3. 환경 변수:
   - `VITE_API_URL=https://your-api.railway.app`
   - `VITE_WS_URL=wss://your-api.railway.app`

### Docker (VPS)

```bash
docker compose -f docker-compose.yml up -d --build
```

Nginx 리버스 프록시 + SSL(Let's Encrypt) 권장.

## Figma 디자인

- 디자인 파일: [프론트엔드-완성본](https://www.figma.com/design/4Y45IrVWGelukQ4g9h3DVj/)
- 주요 화면: 홈, 채팅, 채팅 나가기 모달
- 디자인 토큰: Primary `#0066FF`, Chat Bubble `#D4EFFF`, Label `#171719`

## 라이선스

2026 AnA 소프트웨어 나눔 축제 진행용 프로젝트
