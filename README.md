# BBS01 — Supabase 미니 게시판

초보자용 Auth + CRUD + RLS 실습 프로젝트입니다.

## 환경 변수 (`.env.local` 문제 해결)

이 저장소는 **비밀값을 Git에 올리지 않습니다.** 대신 아래 두 파일을 로컬에서만 사용합니다.

| 파일 | 용도 | Git |
|---|---|---|
| `.env.local` | Next.js (`NEXT_PUBLIC_*`만) | 무시됨 |
| `.env.mcp.local` | Cursor Supabase MCP (`SUPABASE_ACCESS_TOKEN`) | 무시됨 |

### 최초 설정

```bash
npm install
npm run setup:env
```

`.env.local` / `.env.mcp.local`을 연 뒤 [Supabase Dashboard](https://supabase.com/dashboard)에서 값을 채웁니다.

- **API URL · anon key:** Project Settings → API  
- **MCP token:** Account → Access Tokens  

### Vercel 배포

Vercel 프로젝트 → **Settings → Environment Variables**에 `.env.local`과 동일한 항목만 추가합니다.

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key (또는 publishable key) |

`SUPABASE_ACCESS_TOKEN`과 `service_role` key는 **Vercel에 넣지 마세요.**

## 로컬 실행

```bash
npm run dev
```

http://localhost:3000

## 문서

- `docs/prd.md` — 요구사항  
- `docs/rdb-design.md` — DB·RLS 설계  
- `docs/test-plan.md` — 테스트 시나리오  
- `docs/validation-report.md` — 검증 결과  
