import { createClient } from '@supabase/supabase-js';
import { getOptionalSupabaseAdminEnv } from './env.js';

let cachedAdminClient = null;

export function getSupabaseAdmin() {
  if (cachedAdminClient) return cachedAdminClient;

  const env = getOptionalSupabaseAdminEnv();
  if (!env) return null;

  cachedAdminClient = createClient(env.url, env.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedAdminClient;
}