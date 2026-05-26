-- M-004: posts RLS policies

CREATE POLICY posts_select_public
  ON public.posts
  FOR SELECT
  USING (true);

CREATE POLICY posts_insert_authenticated
  ON public.posts
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

CREATE POLICY posts_update_own
  ON public.posts
  FOR UPDATE
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY posts_delete_own
  ON public.posts
  FOR DELETE
  USING (auth.uid() = author_id);
