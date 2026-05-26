import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getPublicSupabaseConfig } from "@/lib/env";

export const createBrowserSupabaseClient = (): SupabaseClient => {
  const { url, anonKey } = getPublicSupabaseConfig();

  return createClient(url, anonKey);
};
