# docs/rdb-design.md

## 1. 문서 개요

| 항목 | 내용 |
|---|---|
| 문서명 | docs/rdb-design.md |
| 목적 | Supabase RDB 설계 |
| 기준 문서 | docs/prd.md, docs/test-plan.md |
| 대상 DB | PostgreSQL |
| 플랫폼 | Supabase |
| 실습 기준 | Supabase Free Plan |

---

## 2. 서비스 개요

| 항목 | 내용 |
|---|---|
| 서비스명 | 미니 게시판 |
| 핵심 목적 | Auth + CRUD + RLS 학습 |
| MVP 범위 | 게시글 CRUD |

---

## 3. 사용자 유형

| 사용자 유형 | 설명 | 주요 권한 |
|---|---|---|
| Anonymous | 비회원 | 게시글 조회 |
| Authenticated | 로그인 사용자 | 글 작성 |
| Author | 작성자 | 본인 글 수정/삭제 |

---

## 4. MVP 기능

| 기능 ID | 기능명 | 관련 테이블 |
|---|---|---|
| MVP-001 | 회원가입 | profiles |
| MVP-002 | 게시글 작성 | posts |
| MVP-003 | 게시글 수정 | posts |
| MVP-004 | 게시글 삭제 | posts |

---

## 5. 업무 규칙

| Rule ID | 업무 규칙 | RLS 영향 |
|---|---|---|
| BR-001 | 로그인 사용자만 글 작성 가능 | INSERT 정책 |
| BR-002 | 작성자만 수정 가능 | UPDATE 정책 |
| BR-003 | 작성자만 삭제 가능 | DELETE 정책 |

---

## 6. 엔티티 목록

| Entity | 설명 | MVP 여부 |
|---|---|---|
| profiles | 사용자 프로필 | 필수 |
| posts | 게시글 | 필수 |

---

## 7. 엔티티 관계

| 관계 | 유형 | FK 위치 | 설명 |
|---|---|---|---|
| profiles - posts | 1:N | posts.author_id | 사용자별 게시글 |

---

## 8. 테이블 설계

### profiles

| Column | Type | Required | Constraint | Description |
|---|---|---|---|---|
| id | uuid | Yes | PK, FK auth.users(id) | 사용자 ID |
| email | text | Yes | NOT NULL | 이메일 |
| display_name | text | No | nullable | 닉네임 |
| created_at | timestamptz | Yes | default now() | 생성일 |

---

### posts

| Column | Type | Required | Constraint | Description |
|---|---|---|---|---|
| id | bigint | Yes | PK | 게시글 ID |
| author_id | uuid | Yes | FK profiles(id) | 작성자 |
| title | text | Yes | NOT NULL | 제목 |
| content | text | Yes | NOT NULL | 내용 |
| created_at | timestamptz | Yes | default now() | 생성일 |
| updated_at | timestamptz | Yes | default now() | 수정일 |

---

## 9. 제약조건 설계

| Table | Constraint Type | Columns | 목적 |
|---|---|---|---|
| profiles | PK/FK | id | auth.users 연결 |
| posts | FK | author_id | 작성자 연결 |
| posts | NOT NULL | title | 제목 필수 |
| posts | NOT NULL | content | 내용 필수 |

---

## 10. 인덱스 설계

| Table | Index Columns | Purpose |
|---|---|---|
| posts | created_at desc | 최신글 조회 |
| posts | author_id | 내 글 조회 |

---

## 11. Supabase Auth 연동

| 항목 | 설계 |
|---|---|
| Auth 기준 | auth.users |
| profiles 연결 | profiles.id = auth.users.id |
| 회원가입 처리 | 앱 로직 또는 trigger |
| 주의사항 | service_role key 클라이언트 사용 금지 |

---

## 12. RLS 정책 설계

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| profiles | 본인 | 본인 | 본인 | 제한 |
| posts | 누구나 | 로그인 사용자 | 작성자 | 작성자 |

---

## 13. 핵심 RLS 조건

| 작업 | 조건 |
|---|---|
| 게시글 생성 | auth.uid() IS NOT NULL |
| 게시글 수정 | auth.uid() = author_id |
| 게시글 삭제 | auth.uid() = author_id |

---

## 14. Migration 작성 원칙

| 단계 | 설명 |
|---|---|
| 1 | Supabase MCP로 현재 상태 조회 |
| 2 | migration-plan.md 작성 |
| 3 | 사용자 승인 후 SQL 작성 |
| 4 | RLS 검증 수행 |

---

## 15. 실행 전 체크리스트

| Check Item |
|---|
| RLS 활성화 확인 |
| FK 연결 확인 |
| NOT NULL 확인 |
| destructive SQL 없음 |
| service_role 노출 없음 |

---

## 16. 실행 후 체크리스트

| Verification Item | Expected Result |
|---|---|
| profiles 생성 | Success |
| posts 생성 | Success |
| 게시글 조회 | Success |
| 본인 글 수정 | Success |
| 남의 글 수정 차단 | Success |