import type { SupabaseClient } from "@supabase/supabase-js";

import type { Post } from "@/lib/types";

export const listPosts = async (supabase: SupabaseClient): Promise<Post[]> => {
  const { data, error } = await supabase
    .from("posts")
    .select("id, author_id, title, content, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
};

export const createPost = async (
  supabase: SupabaseClient,
  input: { title: string; content: string; authorId: string },
): Promise<Post> => {
  const { data, error } = await supabase
    .from("posts")
    .insert({
      title: input.title,
      content: input.content,
      author_id: input.authorId,
    })
    .select("id, author_id, title, content, created_at, updated_at")
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const updatePost = async (
  supabase: SupabaseClient,
  input: { id: number; title: string; content: string },
): Promise<Post> => {
  const { data, error } = await supabase
    .from("posts")
    .update({ title: input.title, content: input.content })
    .eq("id", input.id)
    .select("id, author_id, title, content, created_at, updated_at")
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const deletePost = async (
  supabase: SupabaseClient,
  postId: number,
): Promise<void> => {
  const { error } = await supabase.from("posts").delete().eq("id", postId);

  if (error) {
    throw error;
  }
};
