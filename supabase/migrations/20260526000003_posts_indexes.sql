-- M-003: posts indexes

CREATE INDEX posts_created_at_desc_idx ON public.posts (created_at DESC);

CREATE INDEX posts_author_id_idx ON public.posts (author_id);
