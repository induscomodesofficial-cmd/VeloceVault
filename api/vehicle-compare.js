import { ConfigError } from './_lib/env.js';
import { generateGeminiJson } from './_lib/gemini.js';
import {
  checkRateLimit,
  handlePreflightAndMethod,
  logSafeError,
  parseValidatedBody,
  safeJsonParse,
  sanitizeString,
  slugifyVehicle,
} from './_lib/security.js';

const COMPARE_SYSTEM_INSTRUCTION = `You are the Lead Vehicle Dynamics & Benchmarking Analyst at VELOCEVAULT 2.0.
Compare 2 or 3 requested vehicles side-by-side in structured JSON.

STRICT ACCURACY RULES:
1. Never invent factory specifications or fake lap times.
2. Mark estimated market valuations clearly as estimates ("estimate").
3. Provide numeric metrics ONLY when reasonably established; use null if unavailable.
4. Output ONLY valid JSON matching this schema:

{
  "title": "string (e.g., Porsche 911 GT3 RS vs Ferrari 296 GTB)",
  "summary": "string (concise 2-3 sentence engineering comparison)",
  "vehicles": [
    {
      "slug": "string",
      "fullName": "string",
      "manufacturer": "string",
      "productionYears": "string",
      "engine": "string",
      "horsepower": "string",
      "torque": "string",
      "topSpeed": "string",
      "acceleration": "string (0-100 km/h)",
      "weight": "string",
      "transmission": "string",
      "drivetrain": "string",
      "originalPrice": "string",
      "marketValuation": "string",
      "valuationStatus": "estimate" | "verified_historical",
      "characterSummary": "string",
      "metrics": {
        "horsepowerHp": number | null,
        "torqueNm": number | null,
        "topSpeedKmh": number | null,
        "zeroToHundredSec": number | null,
        "weightKg": number | null,
        "estimatedValueUsd": number | null
      }
    }
  ],
  "engineeringVerdict": {
    "trackAndDynamicsWinner": "string",
    "straightLineWinner": "string",
    "collectorAppealWinner": "string",
    "mechanicalHighlights": ["string"]
  },
  "epistemicNote": "string"
}`;

export default async function handler(req, res) {
  const { handled } = handlePreflightAndMethod(req, res, ['POST']);
  if (handled) return;

  const rate = checkRateLimit(req, { windowMs: 60_000, max: 15 });
  if (!rate.allowed) {
    return res.status(429).json({
      error: 'Comparison rate limit reached. Please wait a minute and retry.',
    });
  }

  const parsedBody = await parseValidatedBody(req, 24_576);
  if (!parsedBody.ok) {
    return res.status(parsedBody.status).json({ error: parsedBody.error });
  }

  const rawVehicles = parsedBody.data.vehicles;
  if (!Array.isArray(rawVehicles) || rawVehicles.length < 2 || rawVehicles.length > 3) {
    return res.status(400).json({
      error: 'Please supply between 2 and 3 vehicle names to compare.',
    });
  }

  const vehicleNames = rawVehicles
    .map((v) => sanitizeString(typeof v === 'string' ? v : v?.fullName || v?.name || '', 100))
    .filter((name) => name.length >= 2);

  if (vehicleNames.length < 2) {
    return res.status(400).json({
      error: 'Each selected vehicle must have a valid name (at least 2 characters).',
    });
  }

  try {
    const { text, model } = await generateGeminiJson({
      systemInstruction: COMPARE_SYSTEM_INSTRUCTION,
      prompt: `Perform a structured engineering, performance, and valuation comparison of these ${vehicleNames.length} vehicles:\n${vehicleNames
        .map((name, i) => `${i + 1}. ${name}`)
        .join('\n')}`,
      temperature: 0.2,
    });

    const jsonResult = safeJsonParse(text);
    if (!jsonResult.ok) {
      return res.status(502).json({
        error: 'Comparison engine returned an invalid structure. Please retry.',
      });
    }

    const comparison = jsonResult.data;
    if (Array.isArray(comparison.vehicles)) {
      comparison.vehicles = comparison.vehicles.map((v) => ({
        ...v,
        slug: v.slug ? slugifyVehicle(v.slug) : slugifyVehicle(v.fullName),
      }));
    }

    return res.status(200).json({
      comparison: {
        ...comparison,
        aiModel: model,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    logSafeError('vehicle-compare', err);
    if (err instanceof ConfigError) {
      return res.status(err.status).json({ error: err.message });
    }
    return res.status(500).json({
  error: err?.message || 'Unable to retrieve vehicle dossier right now.',
});
  }
}
