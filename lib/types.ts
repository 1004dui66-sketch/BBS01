export type Post = {
  id: number;
  author_id: string;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
};
