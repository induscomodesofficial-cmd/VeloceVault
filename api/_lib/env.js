export class ConfigError extends Error {
  constructor(message, missingKeys = []) {
    super(message);
    this.name = 'ConfigError';
    this.status = 500;
    this.missingKeys = missingKeys;
  }
}

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new ConfigError(
      'Server configuration error: GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in Vercel Project Settings → Environment Variables and redeploy.',
      ['GEMINI_API_KEY']
    );
  }

  // Easy-to-configure currently supported Gemini model identifier
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';

  return { apiKey, model };
}

export function getOptionalSupabaseAdminEnv() {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    return null;
  }
  return { url, serviceRoleKey };
}
