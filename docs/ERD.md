# 한울타리 DB ERD

## 엔티티 관계도

```mermaid
erDiagram
    User ||--o{ ChatRoom : "user1"
    User ||--o{ ChatRoom : "user2"
    User ||--o{ Message : "sends"
    ChatRoom ||--o{ Message : "contains"
    User ||--o{ Report : "reporter"
    User ||--o{ Report : "reported"
    ChatRoom ||--o{ Report : "optional"
    User ||--o{ Block : "blocker"
    User ||--o{ Block : "blocked"

    User {
        uuid id PK
        string session_id UK
        string nickname
        string bio
        int avatar_seed
        datetime created_at
        datetime last_seen_at
    }

    ChatRoom {
        uuid id PK
        uuid user1_id FK
        uuid user2_id FK
        enum status "ACTIVE|ENDED"
        datetime created_at
        datetime ended_at
    }

    Message {
        uuid id PK
        uuid room_id FK
        uuid sender_id FK
        string content
        datetime created_at
    }

    Report {
        uuid id PK
        uuid reporter_id FK
        uuid reported_id FK
        uuid room_id FK "nullable"
        string reason
        datetime created_at
    }

    Block {
        uuid id PK
        uuid blocker_id FK
        uuid blocked_id FK
        datetime created_at
    }
```

## 테이블 설명

| 테이블 | 설명 |
|--------|------|
| `users` | 익명 사용자 (session_id 기반, 닉네임 자동 생성) |
| `chat_rooms` | 1:1 랜덤 매칭 채팅방 |
| `messages` | 채팅 메시지 (욕설 필터링 후 저장) |
| `reports` | 신고 내역 |
| `blocks` | 차단 관계 (매칭 제외) |

## 관계

- **User ↔ ChatRoom**: 한 사용자는 여러 채팅방에 참여 가능 (user1 또는 user2)
- **ChatRoom ↔ Message**: 채팅방당 다수 메시지 (CASCADE 삭제)
- **User ↔ Report**: 신고자/피신고자 관계
- **User ↔ Block**: 차단자/피차단자 (복합 unique)
