# validation-report.md

## 1. 문서 개요

| 항목 | 내용 |
|---|---|
| 목적 | Migration 적용 후 DB·RLS·스키마 검증 결과 기록 |
| 기준 문서 | `docs/test-plan.md`, `docs/rdb-design.md`, `docs/migration-plan.md` |
| 검증 환경 | Supabase Cloud (`kschttkyjjjwaceqgqai`) |
| 검증 방법 | Supabase MCP (`list_tables`, `list_migrations`, `execute_sql`, `get_advisors`) |
| 검증 일시 | 2026-05-26 |
| UI 구현 상태 | **구현 완료** (`app/components/BoardTestApp.tsx`) — 수동 테스트 Pending |

---

## 2. 검증 요약

| 구분 | 항목 수 | Pass | Pending | Fail |
|---|---|---|---|---|
| Migration / 스키마 | 12 | 12 | 0 | 0 |
| RLS 정책 (구조) | 7 | 7 | 0 | 0 |
| `test-plan.md` UI 테스트 | 10 | 0 | 10 | 0 |
| Test UI 실행 | 1 | 1 | 0 | 0 |
| Security Advisor | 5 WARN | — | 후속 검토 | 0 |

**DB migration 단계: 통과**  
**Test UI: 구현·빌드 통과** (`npm run build`)  
**E2E/UI 단계: 브라우저에서 `npm run dev` 후 수동 검증 Pending**

---

## 3. Migration 검증

### 3.1 로컬 파일 vs 원격 적용

| 로컬 파일 | 원격 migration name | 상태 |
|---|---|---|
| `20260526000001_create_profiles.sql` | `create_profiles` | Pass |
| `20260526000002_create_posts.sql` | `create_posts` | Pass |
| `20260526000003_posts_indexes.sql` | `posts_indexes` | Pass |
| `20260526000004_posts_rls_policies.sql` | `posts_rls_policies` | Pass |
| `20260526000005_handle_new_user.sql` | `handle_new_user` | Pass |

### 3.2 원격 migration 목록 (MCP)

| version | name |
|---|---|
| 20260526122155 | create_profiles |
| 20260526122159 | create_posts |
| 20260526122203 | posts_indexes |
| 20260526122204 | posts_rls_policies |
| 20260526122214 | handle_new_user |

---

## 4. 스키마 검증 (`docs/rdb-design.md` 대비)

### 4.1 테이블 존재 및 RLS

| 테이블 | 존재 | RLS | 행 수 |
|---|---|---|---|
| `profiles` | Yes | **ON** | 0 |
| `posts` | Yes | **ON** | 0 |

### 4.2 컬럼

**profiles**

| Column | 설계 타입 | 실측 | NOT NULL | Pass |
|---|---|---|---|---|
| id | uuid | uuid | Yes | Yes |
| email | text | text | Yes | Yes |
| display_name | text | text | No | Yes |
| created_at | timestamptz | timestamptz | Yes (default now) | Yes |

**posts**

| Column | 설계 타입 | 실측 | NOT NULL | Pass |
|---|---|---|---|---|
| id | bigint | bigint (IDENTITY) | Yes | Yes |
| author_id | uuid | uuid | Yes | Yes |
| title | text | text | Yes | Yes |
| content | text | text | Yes | Yes |
| created_at | timestamptz | timestamptz | Yes | Yes |
| updated_at | timestamptz | timestamptz | Yes | Yes |

### 4.3 FK / PK

| 제약 | 설계 | 실측 | Pass |
|---|---|---|---|
| `profiles.id` PK | Yes | `profiles_pkey` | Yes |
| `profiles.id` → `auth.users` | Yes | `profiles_id_fkey` | Yes |
| `posts.id` PK | Yes | `posts_pkey` | Yes |
| `posts.author_id` → `profiles` | Yes | `posts_author_id_fkey` | Yes |

### 4.4 인덱스

| Index | 설계 | 실측 | Pass |
|---|---|---|---|
| `posts(created_at DESC)` | Yes | `posts_created_at_desc_idx` | Yes |
| `posts(author_id)` | Yes | `posts_author_id_idx` | Yes |

### 4.5 Trigger

| Trigger | 대상 | 목적 | 실측 | Pass |
|---|---|---|---|---|
| `on_auth_user_created` | `auth.users` | 가입 시 `profiles` 생성 | 존재 | Yes |
| `posts_set_updated_at` | `public.posts` | 수정 시 `updated_at` 갱신 | 존재 | Yes |

---

## 5. RLS 정책 검증 (구조)

### 5.1 `profiles`

| Policy | CMD | 조건 | 설계 일치 | Pass |
|---|---|---|---|---|
| `profiles_select_own` | SELECT | `auth.uid() = id` | 본인 조회 | Yes |
| `profiles_insert_own` | INSERT | `auth.uid() = id` | 본인 삽입 | Yes |
| `profiles_update_own` | UPDATE | `auth.uid() = id` | 본인 수정 | Yes |
| DELETE | — | 정책 없음 (기본 거부) | 제한 | Yes |

### 5.2 `posts`

| Policy | CMD | 조건 | 설계 일치 | Pass |
|---|---|---|---|---|
| `posts_select_public` | SELECT | `true` | 누구나 조회 | Yes |
| `posts_insert_authenticated` | INSERT | `auth.uid() IS NOT NULL AND author_id = auth.uid()` | 로그인 작성 | Yes |
| `posts_update_own` | UPDATE | `auth.uid() = author_id` | 작성자만 | Yes |
| `posts_delete_own` | DELETE | `auth.uid() = author_id` | 작성자만 | Yes |

### 5.3 `AGENTS.md` 필수 RLS 규칙

| 규칙 | 구현 | Pass |
|---|---|---|
| posts 누구나 조회 | `posts_select_public` | Yes |
| posts 로그인만 작성 | `posts_insert_authenticated` | Yes |
| posts 작성자만 수정 | `posts_update_own` | Yes |
| posts 작성자만 삭제 | `posts_delete_own` | Yes |

---

## 6. `docs/test-plan.md` 테스트 매핑

검증 단계: **DB 구조 = MCP Pass** / **런타임 동작 = UI Pending**

### 6.1 성공해야 하는 테스트

| Test ID | 시나리오 | DB 준비 | 결과 | Evidence | 비고 |
|---|---|---|---|---|---|
| AUTH-001 | 회원가입 | trigger + profiles | **Pending** | — | Test UI 필요 |
| AUTH-002 | 로그인 | Auth 기본 제공 | **Pending** | — | Test UI 필요 |
| AUTH-003 | 로그아웃 | — | **Pending** | — | Test UI 필요 |
| POST-001 | 게시글 목록 조회 | `posts_select_public` | **Pending** | — | anon 클라이언트 UI 테스트 |
| POST-002 | 게시글 작성 | INSERT 정책 | **Pending** | — | authenticated UI 테스트 |
| POST-003 | 본인 글 수정 | UPDATE 정책 | **Pending** | — | userA UI 테스트 |
| POST-004 | 본인 글 삭제 | DELETE 정책 | **Pending** | — | userA UI 테스트 |

### 6.2 실패해야 정상인 테스트 (RLS)

| Test ID | 시나리오 | 정책 근거 | 결과 | Evidence | 비고 |
|---|---|---|---|---|---|
| RLS-001 | 비회원 글 작성 | INSERT `auth.uid() IS NOT NULL` | **Pending** | — | anon INSERT 시도 |
| RLS-002 | 남의 글 수정 | UPDATE `auth.uid() = author_id` | **Pending** | — | userB → userA 글 |
| RLS-003 | 남의 글 삭제 | DELETE `auth.uid() = author_id` | **Pending** | — | userB → userA 글 |

### 6.3 데이터 무결성

| Test ID | 시나리오 | DB Rule | 스키마 검증 | 런타임 | 비고 |
|---|---|---|---|---|---|
| DATA-001 | 제목 없이 생성 | `title` NOT NULL | **Pass** | Pending | UI 또는 INSERT 시도 |
| DATA-002 | 내용 없이 생성 | `content` NOT NULL | **Pass** | Pending | 동일 |
| DATA-003 | 잘못된 `author_id` | FK `posts_author_id_fkey` | **Pass** | Pending | 동일 |

---

## 7. 실행 전·후 체크리스트 (`rdb-design.md`)

### 7.1 실행 전 (migration 적용 시)

| Check Item | 결과 |
|---|---|
| RLS 활성화 확인 | Pass (`profiles`, `posts` 모두 ON) |
| FK 연결 확인 | Pass |
| NOT NULL 확인 | Pass |
| destructive SQL 없음 | Pass (DROP/TRUNCATE 미사용) |
| service_role 노출 없음 | Pass (migration/검증에 미사용) |

### 7.2 실행 후 (DB 구조)

| Verification Item | Expected | 결과 |
|---|---|---|
| `profiles` 테이블 | Success | Pass |
| `posts` 테이블 | Success | Pass |
| 게시글 조회 (정책) | `SELECT true` | Pass (구조) |
| 본인 글 수정 (정책) | `auth.uid() = author_id` | Pass (구조) |
| 남의 글 수정 차단 | 정책 불일치 시 거부 | Pending (UI) |

---

## 8. Security Advisor (참고)

| Level | 대상 | 내용 | 조치 |
|---|---|---|---|
| WARN | `set_posts_updated_at` | `search_path` 미고정 | 후속 migration에서 `SET search_path = public` 권장 |
| WARN | `handle_new_user` | `anon`/`authenticated`가 RPC로 EXECUTE 가능 | `REVOKE EXECUTE` 검토 (trigger 전용이면 RPC 차단) |
| WARN | `rls_auto_enable` | 플랫폼 함수 | 범위 외, 미수정 |

> 초보자 실습 MVP 기준으로 **동작에는 필수 아님**. UI 완료 후 hardening 단계에서 처리 가능.

---

## 9. 안전 규칙 준수

| 규칙 | 검증 결과 |
|---|---|
| `service_role` 클라이언트 미사용 | Pass |
| RLS 비활성 운영 없음 | Pass |
| `profiles`, `posts`만 사용 | Pass |
| owner-only update/delete | Pass (정책 확인) |
| Storage / Realtime 미사용 | Pass (범위 외) |

---

## 10. 결론 및 다음 단계

| 단계 | 상태 |
|---|---|
| DB migration | **완료·통과** |
| 스키마 / RLS 구조 | **설계 문서와 일치** |
| `test-plan.md` 전체 E2E | **Pending** (Test UI 없음) |

### 다음 작업

1. `npm run dev` 실행 후 http://localhost:3000 에서 Test UI 수동 검증
2. 테스트 계정: `userA@example.com`, `userB@example.com` (Supabase Auth에서 회원가입)
3. §6·§11 테스트 표 **Pending → Pass/Fail** 갱신 및 화면 캡처 Evidence 추가
4. (선택) Security Advisor WARN 해소 migration
5. Vercel 배포 후 배포 URL 기록

### Test UI 실행 방법

```bash
npm run dev
```

| 환경 변수 | 용도 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` 또는 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 클라이언트 키 (anon/publishable만 사용, **service_role 금지**) |

---

## 11. UI 검증 시 기록 템플릿

UI 구현 후 아래 표를 채웁니다.

| Test ID | Result | Evidence | Failure Cause | Fix |
|---|---|---|---|---|
| AUTH-001 | | | | |
| AUTH-002 | | | | |
| AUTH-003 | | | | |
| POST-001 | | | | |
| POST-002 | | | | |
| POST-003 | | | | |
| POST-004 | | | | |
| RLS-001 | | | | |
| RLS-002 | | | | |
| RLS-003 | | | | |
| DATA-001 | | | | |
| DATA-002 | | | | |
| DATA-003 | | | | |
