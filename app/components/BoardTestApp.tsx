"use client";

import type { Session, User } from "@supabase/supabase-js";
import { useCallback, useEffect, useMemo, useState } from "react";

import { formatSupabaseError } from "@/lib/format-error";
import {
  createPost,
  deletePost,
  listPosts,
  updatePost,
} from "@/lib/posts";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Post } from "@/lib/types";

type AuthForm = {
  email: string;
  password: string;
  displayName: string;
};

type PostForm = {
  title: string;
  content: string;
};

const initialAuthForm = (): AuthForm => ({
  email: "",
  password: "",
  displayName: "",
});

const initialPostForm = (): PostForm => ({
  title: "",
  content: "",
});

export const BoardTestApp = () => {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [authForm, setAuthForm] = useState<AuthForm>(initialAuthForm);
  const [postForm, setPostForm] = useState<PostForm>(initialPostForm);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("준비됨");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  const setOk = (message: string) => {
    setIsError(false);
    setStatus(message);
  };

  const setFail = (message: string) => {
    setIsError(true);
    setStatus(message);
  };

  const refreshPosts = useCallback(async () => {
    const nextPosts = await listPosts(supabase);
    setPosts(nextPosts);
  }, [supabase]);

  const loadSession = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      setFail(formatSupabaseError(error));
      return;
    }

    setSession(data.session);
    setUser(data.session?.user ?? null);
  }, [supabase]);

  useEffect(() => {
    void (async () => {
      try {
        await loadSession();
        await refreshPosts();
        setOk("초기화 완료");
      } catch (error) {
        setFail(formatSupabaseError(error));
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [loadSession, refreshPosts, supabase.auth]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);

    try {
      await action();
    } catch (error) {
      setFail(formatSupabaseError(error));
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = () =>
    run(async () => {
      const { error } = await supabase.auth.signUp({
        email: authForm.email,
        password: authForm.password,
        options: {
          data: { display_name: authForm.displayName || null },
        },
      });

      if (error) {
        throw error;
      }

      await loadSession();
      setOk("AUTH-001: 회원가입 요청 완료 (이메일 확인 설정 시 메일 확인 필요)");
    });

  const handleSignIn = () =>
    run(async () => {
      const { error } = await supabase.auth.signInWithPassword({
        email: authForm.email,
        password: authForm.password,
      });

      if (error) {
        throw error;
      }

      await loadSession();
      await refreshPosts();
      setOk("AUTH-002: 로그인 성공");
    });

  const handleSignOut = () =>
    run(async () => {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setSession(null);
      setUser(null);
      await refreshPosts();
      setOk("AUTH-003: 로그아웃 성공");
    });

  const handleRefreshPosts = () =>
    run(async () => {
      await refreshPosts();
      setOk("POST-001: 게시글 목록 조회 성공");
    });

  const handleCreatePost = () =>
    run(async () => {
      if (!user) {
        setFail("RLS-001: 로그인이 필요합니다 (비회원 작성 불가)");
        return;
      }

      await createPost(supabase, {
        title: postForm.title,
        content: postForm.content,
        authorId: user.id,
      });

      setPostForm(initialPostForm());
      await refreshPosts();
      setOk("POST-002: 게시글 작성 성공");
    });

  const handleStartEdit = (post: Post) => {
    setEditingPostId(post.id);
    setPostForm({ title: post.title, content: post.content });
  };

  const handleCancelEdit = () => {
    setEditingPostId(null);
    setPostForm(initialPostForm());
  };

  const handleUpdatePost = () =>
    run(async () => {
      if (editingPostId === null) {
        return;
      }

      await updatePost(supabase, {
        id: editingPostId,
        title: postForm.title,
        content: postForm.content,
      });

      setEditingPostId(null);
      setPostForm(initialPostForm());
      await refreshPosts();
      setOk("POST-003: 게시글 수정 성공");
    });

  const handleDeletePost = (postId: number) =>
    run(async () => {
      await deletePost(supabase, postId);
      await refreshPosts();
      setOk("POST-004: 게시글 삭제 성공");
    });

  const isOwner = (post: Post): boolean => user?.id === post.author_id;

  return (
    <>
      <h1>Supabase 미니 게시판 — Test UI</h1>
      <p className="muted">
        테스트 계정: userA@example.com / userB@example.com (test-plan.md)
      </p>

      <div className={`status${isError ? " error" : ""}`} role="status">
        {status}
      </div>

      <section>
        <h2>1. Auth</h2>
        <p className="muted">
          세션: {session ? "로그인됨" : "비회원"} | user id: {user?.id ?? "—"}
        </p>
        <label htmlFor="email">이메일</label>
        <input
          id="email"
          type="email"
          value={authForm.email}
          onChange={(event) =>
            setAuthForm((prev) => ({ ...prev, email: event.target.value }))
          }
          placeholder="userA@example.com"
        />
        <label htmlFor="password">비밀번호</label>
        <input
          id="password"
          type="password"
          value={authForm.password}
          onChange={(event) =>
            setAuthForm((prev) => ({ ...prev, password: event.target.value }))
          }
        />
        <label htmlFor="displayName">닉네임 (회원가입)</label>
        <input
          id="displayName"
          value={authForm.displayName}
          onChange={(event) =>
            setAuthForm((prev) => ({
              ...prev,
              displayName: event.target.value,
            }))
          }
        />
        <div className="row">
          <button type="button" disabled={busy} onClick={() => void handleSignUp()}>
            회원가입 (AUTH-001)
          </button>
          <button type="button" disabled={busy} onClick={() => void handleSignIn()}>
            로그인 (AUTH-002)
          </button>
          <button
            type="button"
            className="secondary"
            disabled={busy || !session}
            onClick={() => void handleSignOut()}
          >
            로그아웃 (AUTH-003)
          </button>
        </div>
      </section>

      <section>
        <h2>2. 게시글 작성 / 수정</h2>
        <label htmlFor="title">제목</label>
        <input
          id="title"
          value={postForm.title}
          onChange={(event) =>
            setPostForm((prev) => ({ ...prev, title: event.target.value }))
          }
        />
        <label htmlFor="content">내용</label>
        <textarea
          id="content"
          rows={4}
          value={postForm.content}
          onChange={(event) =>
            setPostForm((prev) => ({ ...prev, content: event.target.value }))
          }
        />
        <div className="row">
          {editingPostId === null ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCreatePost()}
            >
              작성 (POST-002 / RLS-001)
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleUpdatePost()}
              >
                수정 저장 (POST-003 / RLS-002)
              </button>
              <button
                type="button"
                className="secondary"
                disabled={busy}
                onClick={handleCancelEdit}
              >
                수정 취소
              </button>
            </>
          )}
        </div>
      </section>

      <section>
        <h2>3. 게시글 목록 (POST-001)</h2>
        <div className="row">
          <button type="button" disabled={busy} onClick={() => void handleRefreshPosts()}>
            목록 새로고침
          </button>
        </div>
        {posts.length === 0 ? (
          <p className="muted">게시글이 없습니다.</p>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="post-card">
              <h3>
                {post.title}{" "}
                {isOwner(post) ? <span className="badge">내 글</span> : null}
              </h3>
              <p>{post.content}</p>
              <p className="muted">
                id: {post.id} | author: {post.author_id.slice(0, 8)}… | updated:{" "}
                {new Date(post.updated_at).toLocaleString("ko-KR")}
              </p>
              <div className="row">
                <button
                  type="button"
                  className="secondary"
                  disabled={busy || !isOwner(post)}
                  onClick={() => handleStartEdit(post)}
                >
                  수정
                </button>
                <button
                  type="button"
                  className="danger"
                  disabled={busy || !isOwner(post)}
                  onClick={() => void handleDeletePost(post.id)}
                >
                  삭제 (POST-004 / RLS-003)
                </button>
              </div>
              {!isOwner(post) && user ? (
                <p className="muted">
                  RLS-002/003: 다른 사용자 글은 수정·삭제 버튼이 비활성입니다. API로
                  시도 시에도 거부됩니다.
                </p>
              ) : null}
            </article>
          ))
        )}
      </section>
    </>
  );
};
