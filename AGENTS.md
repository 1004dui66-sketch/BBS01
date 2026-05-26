# AGENTS.md

## Project Context

이 프로젝트는 초보자용 Supabase 게시판 실습 프로젝트입니다.

기술 스택:

- Next.js App Router
- TypeScript
- Supabase
- Supabase Auth
- PostgreSQL
- Row Level Security
- Vercel

실습 기준:

- Supabase Free Plan
- 최소 기능 MVP
- RLS 학습 중심

---

## Source of Truth Documents

작업 전에 반드시 아래 문서를 읽습니다.

1. docs/prd.md
2. docs/test-plan.md
3. docs/rdb-design.md

---

## Required Workflow

DB 작업 전 반드시 수행:

1. docs/prd.md 읽기
2. docs/test-plan.md 읽기
3. docs/rdb-design.md 읽기
4. Supabase MCP로 현재 DB 상태 확인
5. migration-plan.md 작성
6. 사용자 승인 전 SQL 실행 금지
7. migration SQL 작성
8. RLS 검증 수행
9. CRUD 테스트 수행

---

## Safety Rules

- DROP TABLE 금지
- DELETE/TRUNCATE 무단 실행 금지
- service_role key 클라이언트 노출 금지
- RLS 비활성 상태로 운영 금지
- 현재 DB 상태 확인 없이 migration 작성 금지

---

## Required RLS Rules

| Table | Rule |
|---|---|
| posts | 누구나 조회 가능 |
| posts | 로그인 사용자만 작성 가능 |
| posts | 작성자만 수정 가능 |
| posts | 작성자만 삭제 가능 |

---

## Supabase Free Plan Rules

- 작은 테스트 데이터만 사용
- Storage 사용 안 함
- Realtime 사용 안 함
- 복잡한 관리자 기능 제외

---

## Required Deliverables

- docs/migration-plan.md
- supabase/migrations/*.sql
- 테스트 가능한 게시판 UI
- docs/validation-report.md
- Vercel 배포 URL