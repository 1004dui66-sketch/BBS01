# migration-plan.md

## 1. 문서 개요

| 항목 | 내용 |
|---|---|
| 목적 | 현재 Supabase DB 상태와 설계 문서 간 차이를 정리하고, 승인 후 적용할 migration 범위를 정의 |
| 기준 문서 | `docs/prd.md`, `docs/test-plan.md`, `docs/rdb-design.md`, `AGENTS.md` |
| 대상 프로젝트 | `kschttkyjjjwaceqgqai` |
| API URL | `https://kschttkyjjjwaceqgqai.supabase.co` |
| 조회 일시 | MCP 연결 확인 완료 |
| SQL 실행 상태 | **적용 완료** (2026-05-26, MCP `apply_migration`) |

---

## 2. 문서 요약 (설계 기준)

### 2.1 제품 목표

| 항목 | 내용 |
|---|---|
| 서비스 | Supabase 미니 게시판 |
| 목표 | 초보자가 **Auth + CRUD + RLS** 흐름을 한 프로젝트에서 학습 |
| 핵심 가치 | 최소 기능으로 빠르게 CRUD 및 권한 제어 실습 |
| 플랫폼 | Supabase Free Plan, Next.js App Router, TypeScript, Vercel |

### 2.2 MVP 범위

| 포함 | 제외 |
|---|---|
| 회원가입 / 로그인 / 로그아웃 | 댓글, 좋아요 |
| 게시글 목록·작성·수정·삭제 | 관리자 기능 |
| RLS 기반 권한 제어 | Storage, Realtime, OAuth |

### 2.3 필수 테이블

| 테이블 | 역할 | 주요 컬럼 |
|---|---|---|
| `profiles` | 사용자 프로필 (`auth.users` 연동) | `id`, `email`, `display_name`, `created_at` |
| `posts` | 게시글 | `id`, `author_id`, `title`, `content`, `created_at`, `updated_at` |

### 2.4 필수 RLS 정책

| 테이블 | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | 본인 (`auth.uid() = id`) | 본인 | 본인 | 제한 (정책 미부여 또는 본인만) |
| `posts` | 누구나 | 로그인 + `author_id = auth.uid()` | 작성자만 | 작성자만 |

### 2.5 필수 CRUD 흐름

| Flow | 사용자 | 동작 | DB/RLS 기대 |
|---|---|---|---|
| FLOW-001 | Anonymous → Authenticated | 회원가입·로그인 | `auth.users` + `profiles` 생성 |
| FLOW-002 | Authenticated | 게시글 작성 | `posts` INSERT, `author_id = auth.uid()` |
| FLOW-003 | Author | 본인 글 수정 | `posts` UPDATE, `auth.uid() = author_id` |
| FLOW-004 | Author | 본인 글 삭제 | `posts` DELETE, `auth.uid() = author_id` |
| FLOW-005 | Anonymous | 게시글 목록 조회 | `posts` SELECT 허용 |

### 2.6 필수 테스트 케이스

| 구분 | Test ID | 시나리오 | 기대 결과 |
|---|---|---|---|
| 성공 | AUTH-001~003 | 회원가입, 로그인, 로그아웃 | Success |
| 성공 | POST-001~004 | 목록, 작성, 본인 수정·삭제 | Success |
| 실패(정상) | RLS-001 | 비회원 글 작성 | Fail |
| 실패(정상) | RLS-002~003 | 남의 글 수정·삭제 | Fail |
| 무결성 | DATA-001~003 | title/content NULL, 잘못된 FK | Fail |

---

## 3. Supabase MCP 현재 상태 (실측)

### 3.1 연결 정보

| 항목 | 값 |
|---|---|
| MCP 연결 | **성공** |
| `project_ref` | `kschttkyjjjwaceqgqai` |
| Project URL | `https://kschttkyjjjwaceqgqai.supabase.co` |

### 3.2 `public` 스키마 테이블

| 테이블 | 존재 | 컬럼 | PK | FK |
|---|---|---|---|---|
| `profiles` | **없음** | — | — | — |
| `posts` | **없음** | — | — | — |

> MCP `list_tables` (verbose): `public` 스키마 테이블 **0개**

### 3.3 RLS 상태

| 테이블 | RLS 활성화 | 비고 |
|---|---|---|
| `profiles` | N/A | 테이블 없음 |
| `posts` | N/A | 테이블 없음 |

### 3.4 Policy 목록

| 테이블 | Policy 수 | 비고 |
|---|---|---|
| `public` 전체 | **0** | `pg_policies` 조회 결과 없음 |

### 3.5 Index 목록

| 테이블 | Index 수 | 비고 |
|---|---|---|
| `public` 전체 | **0** | `pg_indexes` 조회 결과 없음 |

### 3.6 Migration 목록

| 항목 | 값 |
|---|---|
| 적용된 migration | **0건** (`list_migrations` 빈 배열) |
| 로컬 `supabase/migrations/` | 아직 SQL 파일 없음 |

### 3.7 기타 (참고, 이번 migration 범위 외)

| 항목 | 상태 | 조치 |
|---|---|---|
| `public.rls_auto_enable()` | Supabase 기본/플랫폼 함수로 존재 (보안 advisor WARN) | **수정/삭제하지 않음** (destructive·범위 외) |
| Storage bucket | 미확인 (MVP 제외) | 이번 실습에서 사용 안 함 |

---

## 4. Gap 분석 (설계 vs 현재)

| ID | 항목 | 설계 (`rdb-design.md`) | 현재 DB | Gap |
|---|---|---|---|---|
| G-01 | `profiles` 테이블 | 필수 | 없음 | **생성 필요** |
| G-02 | `posts` 테이블 | 필수 | 없음 | **생성 필요** |
| G-03 | `profiles.id` → `auth.users` FK | 필수 | 없음 | **생성 필요** |
| G-04 | `posts.author_id` → `profiles` FK | 필수 | 없음 | **생성 필요** |
| G-05 | NOT NULL (`email`, `title`, `content`) | 필수 | 없음 | **생성 필요** |
| G-06 | `posts` 인덱스 | `created_at DESC`, `author_id` | 없음 | **생성 필요** |
| G-07 | RLS 활성화 | `profiles`, `posts` ON | 없음 | **생성 필요** |
| G-08 | RLS policies | §12·§13 | 없음 | **생성 필요** |
| G-09 | 회원가입 시 `profiles` 행 | 앱 또는 trigger | 없음 | **trigger 권장** (초보자용 단순화) |

**충돌(conflict): 없음** — 빈 프로젝트이므로 기존 스키마와 충돌하는 객체가 없습니다.

---

## 5. 제안 Migration 계획

승인 후 `supabase/migrations/`에 아래 순서로 **비파괴적(non-destructive)** SQL만 적용합니다.

| 순서 | 파일명 (안) | 목적 | 포함 작업 | 금지 작업 |
|---|---|---|---|---|
| M-001 | `20260526000001_create_profiles.sql` | 프로필 테이블 | `CREATE TABLE profiles`, FK → `auth.users`, RLS ON, profiles 정책 | DROP, TRUNCATE |
| M-002 | `20260526000002_create_posts.sql` | 게시글 테이블 | `CREATE TABLE posts`, FK → `profiles`, NOT NULL, RLS ON | DROP, TRUNCATE |
| M-003 | `20260526000003_posts_indexes.sql` | 조회 성능 | `posts(created_at DESC)`, `posts(author_id)` 인덱스 | DROP INDEX (기존 없음) |
| M-004 | `20260526000004_posts_rls_policies.sql` | 게시글 권한 | SELECT(공개), INSERT(로그인), UPDATE/DELETE(작성자) | RLS 비활성화 |
| M-005 | `20260526000005_handle_new_user.sql` | 가입 연동 | `auth.users` INSERT 시 `profiles` 자동 생성 trigger + function (`SECURITY DEFINER`, `search_path` 고정) | service_role 클라이언트 노출 없음 |

> M-001에 `profiles` RLS 정책을 함께 넣고, M-004는 `posts` 전용으로 분리해도 됩니다. (승인 시 한 파일로 합칠 수 있음)

### 5.1 M-001 `profiles` 상세

```sql
-- 개념 요약 (승인 후 실제 migration 파일에 작성)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- SELECT / INSERT / UPDATE: auth.uid() = id
-- DELETE: 정책 없음 (기본 거부) 또는 본인만 허용 (설계 "제한" — 본인만 DELETE 허용으로 단순화 가능)
```

### 5.2 M-002 `posts` 상세

```sql
CREATE TABLE public.posts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
```

### 5.3 M-004 `posts` RLS 정책 상세

| Policy | CMD | 조건 (`USING` / `WITH CHECK`) |
|---|---|---|
| `posts_select_public` | SELECT | `true` |
| `posts_insert_authenticated` | INSERT | `auth.uid() IS NOT NULL AND author_id = auth.uid()` |
| `posts_update_own` | UPDATE | `auth.uid() = author_id` |
| `posts_delete_own` | DELETE | `auth.uid() = author_id` |

### 5.4 M-001 `profiles` RLS 정책 상세

| Policy | CMD | 조건 |
|---|---|---|
| `profiles_select_own` | SELECT | `auth.uid() = id` |
| `profiles_insert_own` | INSERT | `auth.uid() = id` |
| `profiles_update_own` | UPDATE | `auth.uid() = id` |

### 5.5 `updated_at` 자동 갱신 (선택, 권장)

| 항목 | 내용 |
|---|---|
| 목적 | FLOW-003 수정 시 `updated_at` 반영 |
| 방식 | `BEFORE UPDATE` trigger on `posts` |
| 범위 | M-002 또는 M-005에 포함 |

---

## 6. 안전 규칙 준수 체크

| 규칙 | 계획 반영 |
|---|---|
| `service_role` key 클라이언트 노출 금지 | migration/앱 모두 anon + authenticated만 사용 |
| RLS 우회 금지 | 모든 앱 CRUD는 RLS 정책 통과 |
| destructive SQL 금지 | `DROP TABLE`, `TRUNCATE`, `DELETE` 데이터 일괄 삭제 없음 |
| 테이블 제한 | `profiles`, `posts`만 생성 |
| owner-only update/delete | `posts` UPDATE/DELETE에 `auth.uid() = author_id` |

---

## 7. 승인 후 실행 절차

1. 사용자가 본 문서 **승인** (댓글: `승인` 또는 수정 요청)
2. `supabase/migrations/*.sql` 파일 작성 (M-001 ~ M-005)
3. Supabase MCP `apply_migration`으로 순차 적용 (**사용자 승인 후에만**)
4. MCP로 재조회: 테이블, RLS, policies, indexes
5. `docs/validation-report.md` 작성 (test-plan 기준)
6. 이후 Next.js UI 구현

---

## 8. 사용자 승인 요청

아래 중 하나로 회신해 주세요.

| 선택 | 의미 |
|---|---|
| **승인** | 위 M-001 ~ M-005 순서대로 migration SQL 작성 및 MCP 적용 진행 |
| **수정 요청** | 파일 분리/합치기, `profiles` DELETE 정책, trigger 방식 등 변경 |

**현재 상태: migration 5건 적용 완료. 다음 단계: `docs/validation-report.md` 및 UI 구현**
