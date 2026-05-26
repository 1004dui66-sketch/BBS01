import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Supabase 미니 게시판 — Test UI",
  description: "Auth + CRUD + RLS 학습용 테스트 화면",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
