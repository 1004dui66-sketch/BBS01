# docs/test-plan.md

## 1. 문서 개요

| 항목 | 내용 |
|---|---|
| 문서 목적 | Auth, CRUD, RLS 검증 |
| 기준 문서 | docs/prd.md |
| 테스트 환경 | Cloud Supabase |
| E2E 도구 | 사용 안 함 |

---

## 2. 테스트 범위

| Area | 포함 여부 | 설명 |
|---|---|---|
| Auth | 포함 | 회원가입/로그인 |
| Posts | 포함 | 게시글 CRUD |
| RLS | 포함 | 본인 글 권한 |
| Storage | 제외 | 사용 안 함 |
| Realtime | 제외 | 사용 안 함 |

---

## 3. 성공해야 하는 테스트

| Test ID | Area | Scenario | User State | Expected Result | Method | Priority |
|---|---|---|---|---|---|---|
| AUTH-001 | Auth | 회원가입 | Anonymous | Success | Test UI | High |
| AUTH-002 | Auth | 로그인 | Anonymous | Success | Test UI | High |
| AUTH-003 | Auth | 로그아웃 | Authenticated | Success | Test UI | High |
| POST-001 | Posts | 게시글 목록 조회 | Anonymous | Success | Test UI | High |
| POST-002 | Posts | 게시글 작성 | Authenticated | Success | Test UI | High |
| POST-003 | Posts | 본인 글 수정 | Author | Success | Test UI | High |
| POST-004 | Posts | 본인 글 삭제 | Author | Success | Test UI | High |

---

## 4. 실패해야 정상인 테스트

| Test ID | Area | Scenario | User State | Expected Result | Method | Priority |
|---|---|---|---|---|---|---|
| RLS-001 | RLS | 비회원 글 작성 | Anonymous | Fail | Test UI | High |
| RLS-002 | RLS | 남의 글 수정 | User B | Fail | Test UI | High |
| RLS-003 | RLS | 남의 글 삭제 | User B | Fail | Test UI | High |

---

## 5. 데이터 무결성 테스트

| Test ID | Scenario | Expected Result | DB Rule |
|---|---|---|---|
| DATA-001 | 제목 없이 글 생성 | Fail | NOT NULL |
| DATA-002 | 내용 없이 글 생성 | Fail | NOT NULL |
| DATA-003 | 존재하지 않는 author_id 사용 | Fail | FK |

---

## 6. 테스트 계정

| 계정 | 목적 |
|---|---|
| userA@example.com | 본인 글 수정 테스트 |
| userB@example.com | 남의 글 수정 실패 테스트 |

---

## 7. 테스트 결과 기록 방식

| Test ID | Result | Evidence | Failure Cause | Fix |
|---|---|---|---|---|
| 확인 필요 | Pass/Fail | 화면 캡처 | 확인 필요 | 확인 필요 |