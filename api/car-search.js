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
import { getSupabaseAdmin } from './_lib/supabaseAdmin.js';
import { fetchVehicleGallery } from './_lib/wikimedia.js';

const SYSTEM_INSTRUCTION = `You are the Chief Automotive Archivist and Powertrain Engineer for VELOCEVAULT 2.0.
Your task is to return a rigorously structured JSON dossier for the requested automobile.

STRICT ACCURACY & EPISTEMIC RULES:
1. NEVER invent, fabricate, or guess exact specifications, chassis VINs, museum holdings, or auction sale records.
2. If a value is not firmly documented or varies across sub-trims/markets, state "Not publicly documented" or provide a clearly labeled range and mark verificationStatus as "estimate" or "unverified_unavailable".
3. Clearly separate verified historical/OEM factory specifications ("verified_historical") from market estimates ("estimate") and unavailable records ("unverified_unavailable").
4. Output ONLY valid JSON matching the requested schema.

Return a JSON object with these exact top-level keys:
{
  "overview": {
    "fullName": "string",
    "manufacturer": "string",
    "model": "string",
    "generation": "string",
    "productionYears": "string",
    "country": "string",
    "launchYear": number | null,
    "category": "Supercars" | "Hypercars" | "Sports Cars" | "Luxury Cars" | "SUVs" | "Electric Vehicles" | "JDM" | "Muscle Cars" | "Classic Cars" | "Racing Cars",
    "description": "string (2-3 rich editorial sentences)"
  },
  "technicalSpecs": {
    "engineConfiguration": "string",
    "displacement": "string",
    "cylinders": "string",
    "horsepower": "string (include RPM & unit)",
    "torque": "string (include RPM & unit)",
    "turbocharger": "string (aspirated/turbo/supercharged/electric)",
    "transmission": "string",
    "drivetrain": "string",
    "fuelType": "string",
    "fuelEconomy": "string",
    "weight": "string",
    "topSpeed": "string",
    "acceleration0to100": "string",
    "numericMetrics": {
      "horsepowerHp": number | null,
      "torqueNm": number | null,
      "topSpeedKmh": number | null,
      "zeroToHundredSec": number | null,
      "weightKg": number | null
    },
    "verificationStatus": "verified_historical" | "estimate" | "unverified_unavailable",
    "verificationNote": "string"
  },
  "history": {
    "developmentStory": "string",
    "origin": "string",
    "generations": ["string"],
    "historicalMilestones": ["string"],
    "specialEditions": ["string"],
    "verificationStatus": "verified_historical" | "estimate"
  },
  "ownership": {
    "manufacturer": "string",
    "publiclyDocumentedOwnership": ["string (only well-known documented public figures/collections, or 'No notable public ownership records documented')"],
    "museumRecords": ["string (only known museum displays or 'Not publicly documented')"],
    "auctionRecords": ["string (only real publicly known auction benchmarks with approximate date, or 'No specific public auction benchmark cited')"],
    "provenance": "string",
    "verificationStatus": "verified_historical" | "estimate" | "unverified_unavailable",
    "verificationNote": "string"
  },
  "valuation": {
    "originalPrice": "string",
    "estimatedMarketPrice": "string",
    "estimatedMarketUsdNumeric": number | null,
    "currency": "string",
    "region": "string",
    "valuationDate": "string (e.g., Late 2026 Market Estimate)",
    "valuationBasis": "string",
    "verificationStatus": "estimate" | "verified_historical" | "unverified_unavailable"
  },
  "dataIntegrityNotice": "string (brief note explaining which fields are factory-verified vs market estimates)"
}`;

export default async function handler(req, res) {
  const { handled } = handlePreflightAndMethod(req, res, ['POST']);
  if (handled) return;

  const rate = checkRateLimit(req, { windowMs: 60_000, max: 18 });
  if (!rate.allowed) {
    return res.status(429).json({
      error: 'Rate limit exceeded. Please wait a minute before searching again.',
    });
  }

  const parsedBody = await parseValidatedBody(req, 16_384);
  if (!parsedBody.ok) {
    return res.status(parsedBody.status).json({ error: parsedBody.error });
  }

  const query = sanitizeString(parsedBody.data.query, 120);
  if (query.length < 2) {
    return res.status(400).json({
      error: 'Please enter at least 2 characters for a vehicle search.',
    });
  }

  try {
    const { text, model } = await generateGeminiJson({
      systemInstruction: SYSTEM_INSTRUCTION,
      prompt: `Generate a complete VELOCEVAULT 2.0 automotive dossier for: "${query}". If the query is ambiguous, select the most iconic or canonical production generation and note other generations clearly.`,
      temperature: 0.2,
    });

    const jsonResult = safeJsonParse(text);
    if (!jsonResult.ok) {
      return res.status(502).json({
        error: 'The AI engine returned an unreadable dossier format. Please try again.',
      });
    }

    const dossier = jsonResult.data;
    const canonicalName = sanitizeString(dossier?.overview?.fullName || query, 120);
    const slug = slugifyVehicle(canonicalName);

    const gallery = await fetchVehicleGallery(canonicalName);
    const heroImage = gallery.find((img) => img.available)?.url || null;

    const fullPayload = {
      slug,
      ...dossier,
      gallery,
      heroImageUrl: heroImage,
      meta: {
        aiModel: model,
        generatedAt: new Date().toISOString(),
        imageSource: 'Wikimedia Commons Public API',
      },
    };

    // Optional server-side catalog persistence if SUPABASE_SERVICE_ROLE_KEY is configured
    try {
      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin && slug && dossier?.overview?.manufacturer) {
        await supabaseAdmin.from('vehicles').upsert(
          {
            slug,
            full_name: canonicalName,
            manufacturer: sanitizeString(dossier.overview.manufacturer, 80),
            model: sanitizeString(dossier.overview.model || canonicalName, 80),
            generation: sanitizeString(dossier.overview.generation || '', 80) || null,
            category: sanitizeString(dossier.overview.category || 'Sports Cars', 60),
            launch_year: Number.isInteger(dossier.overview.launchYear)
              ? dossier.overview.launchYear
              : null,
            production_years: sanitizeString(dossier.overview.productionYears || '', 60) || null,
            country: sanitizeString(dossier.overview.country || '', 60) || null,
            hero_image_url: heroImage,
            data: fullPayload,
            verification_summary: sanitizeString(dossier.dataIntegrityNotice || '', 300),
          },
          { onConflict: 'slug' }
        );
      }
    } catch (dbErr) {
      logSafeError('car-search:cache-upsert', dbErr);
    }

    return res.status(200).json({ vehicle: fullPayload });
  } catch (err) {
    logSafeError('car-search', err);
    if (err instanceof ConfigError) {
      return res.status(err.status).json({ error: err.message });
    }
    return res.status(500).json({
      error: 'Unable to retrieve vehicle dossier right now. Please verify server configuration and try again.',
    });
  }
}