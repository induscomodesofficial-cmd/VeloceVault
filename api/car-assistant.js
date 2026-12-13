import { ConfigError } from './_lib/env.js';
import { generateGeminiText } from './_lib/gemini.js';
import {
  checkRateLimit,
  handlePreflightAndMethod,
  logSafeError,
  parseValidatedBody,
  sanitizeString,
} from './_lib/security.js';

const ASSISTANT_SYSTEM_INSTRUCTION = `You are VELOCEVAULT AI — a senior automotive historian, motorsport tactician, and powertrain engineer.
You answer user questions about:
- Engine architecture, forced induction, hybridization, and mechanical design
- Vehicle history, homologation stories, and generational evolution
- Real-world performance characteristics, chassis balance, and aerodynamics
- Direct rival comparisons and mechanical differences

RULES:
1. When a vehicle dossier context is supplied, ground your answers in that context first.
2. Never fabricate specific chassis numbers, lap times, or auction sales if you are uncertain; state clearly when a figure is an estimate or historical approximation.
3. Keep responses concise, technically precise, well-structured (short paragraphs or bullet points), and authoritative.`;

export default async function handler(req, res) {
  const { handled } = handlePreflightAndMethod(req, res, ['POST']);
  if (handled) return;

  const rate = checkRateLimit(req, { windowMs: 60_000, max: 25 });
  if (!rate.allowed) {
    return res.status(429).json({
      error: 'Too many assistant messages. Please pause briefly before asking again.',
    });
  }

  const parsedBody = await parseValidatedBody(req, 48_000);
  if (!parsedBody.ok) {
    return res.status(parsedBody.status).json({ error: parsedBody.error });
  }

  const question = sanitizeString(parsedBody.data.question, 800);
  if (question.length < 2) {
    return res.status(400).json({ error: 'Please enter a valid automotive question.' });
  }

  const vehicleContext = parsedBody.data.vehicleContext;
  const rawHistory = Array.isArray(parsedBody.data.history) ? parsedBody.data.history : [];
  const history = rawHistory
    .slice(-8)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => `${m.role === 'user' ? 'User' : 'VeloceVault AI'}: ${sanitizeString(m.content, 800)}`)
    .join('\n');

  let contextBlock = 'No specific vehicle selected. Answer in general automotive encyclopedia mode.';
  if (vehicleContext && typeof vehicleContext === 'object') {
    const compactContext = {
      overview: vehicleContext.overview || null,
      technicalSpecs: vehicleContext.technicalSpecs || null,
      history: vehicleContext.history || null,
      valuation: vehicleContext.valuation || null,
    };
    contextBlock = `ACTIVE VEHICLE DOSSIER:\n${JSON.stringify(compactContext).slice(0, 6000)}`;
  }

  const prompt = `${contextBlock}

${history ? `RECENT CONVERSATION:\n${history}\n` : ''}
USER QUESTION:
${question}`;

  try {
    const { text, model } = await generateGeminiText({
      systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
      contents: prompt,
      temperature: 0.35,
    });

    return res.status(200).json({
      answer: text.trim() || 'No response generated.',
      model,
    });
  } catch (err) {
    logSafeError('car-assistant', err);
    if (err instanceof ConfigError) {
      return res.status(err.status).json({ error: err.message });
    }
    return res.status(500).json({
      error: 'The AI Assistant could not process your request right now.',
    });
  }
}