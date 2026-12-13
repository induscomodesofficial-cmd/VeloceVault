const rateStore = new Map();
const MAX_STORE_ENTRIES = 2000;

export function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export function handlePreflightAndMethod(req, res, allowedMethods = ['POST']) {
  setSecurityHeaders(res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return { handled: true };
  }

  if (!allowedMethods.includes(req.method)) {
    res.status(405).json({
      error: `Method ${req.method} not allowed. Use ${allowedMethods.join(', ')}.`,
    });
    return { handled: true };
  }

  return { handled: false };
}

export function checkRateLimit(req, { windowMs = 60_000, max = 20 } = {}) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : null) ||
    req.socket?.remoteAddress ||
    'unknown';

  const now = Date.now();
  const windowStart = now - windowMs;

  if (rateStore.size > MAX_STORE_ENTRIES) {
    for (const [key, timestamps] of rateStore.entries()) {
      const valid = timestamps.filter((t) => t > windowStart);
      if (valid.length === 0) {
        rateStore.delete(key);
      } else {
        rateStore.set(key, valid);
      }
    }
  }

  const hits = (rateStore.get(ip) || []).filter((t) => t > windowStart);
  if (hits.length >= max) {
    return { allowed: false, remaining: 0 };
  }

  hits.push(now);
  rateStore.set(ip, hits);
  return { allowed: true, remaining: Math.max(0, max - hits.length) };
}

export async function parseValidatedBody(req, maxBytes = 32_768) {
  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: `Request payload exceeds ${Math.round(maxBytes / 1024)}KB limit.`,
    };
  }

  let body = req.body;
  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: `Request payload exceeds ${Math.round(maxBytes / 1024)}KB limit.`,
      };
    }
    try {
      body = JSON.parse(body);
    } catch {
      return { ok: false, status: 400, error: 'Invalid JSON request body.' };
    }
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
  }

  const serializedSize = Buffer.byteLength(JSON.stringify(body), 'utf8');
  if (serializedSize > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: `Request payload exceeds ${Math.round(maxBytes / 1024)}KB limit.`,
    };
  }

  return { ok: true, data: body };
}

export function sanitizeString(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function safeJsonParse(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Empty model response.' };
  }

  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    return { ok: true, data: JSON.parse(cleaned) };
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return { ok: true, data: JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    return { ok: false, error: 'Model returned malformed JSON.' };
  }
}

export function logSafeError(scope, err) {
  const safeMessage = String(err?.message || 'Unknown error').replace(
    /(AIza[0-9A-Za-z-_]{20,}|eyJ[0-9A-Za-z-_]+\.[0-9A-Za-z-_]+\.[0-9A-Za-z-_]+)/g,
    '[REDACTED]'
  );
  console.error(`[VeloceVault:${scope}]`, safeMessage);
}

export function slugifyVehicle(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}