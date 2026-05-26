type PublicSupabaseConfig = {
  url: string;
  anonKey: string;
};

const readPublicSupabaseConfig = (): PublicSupabaseConfig => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();

  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL is missing. Copy .env.example to .env.local and fill in your project values.",
    );
  }

  if (!anonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) is missing. See .env.example.",
    );
  }

  if (anonKey.includes("service_role")) {
    throw new Error(
      "service_role key must not be used in the browser. Use anon or publishable key only.",
    );
  }

  return { url, anonKey };
};

export const getPublicSupabaseConfig = (): PublicSupabaseConfig =>
  readPublicSupabaseConfig();
