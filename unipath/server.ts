import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

function getValidApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

interface CounsellorPayload {
  message?: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  profile?: Record<string, unknown> | null;
  relevantUniversities?: Array<Record<string, unknown>>;
  relevantScholarships?: Array<Record<string, unknown>>;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      geminiConfigured: getValidApiKey() !== null,
    });
  });

  app.post('/api/counsellor', async (req, res) => {
    const body = (req.body ?? {}) as CounsellorPayload;
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      return res.status(400).json({
        error: 'Please enter a question for the UniPath AI Counsellor.',
        code: 'INVALID_INPUT',
      });
    }

    const apiKey = getValidApiKey();
    if (!apiKey) {
      return res.status(503).json({
        error:
          'UniPath AI Counsellor is running in local database mode because GEMINI_API_KEY is not configured in .env or environment variables.',
        code: 'GEMINI_KEY_MISSING',
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are UniPath AI Counsellor, an objective, honest university and scholarship advisor focused on Pakistan and international higher education.',
        'STRICT RULES:',
        '1. Never invent admission dates, closing merits, rankings, tuition fees, scholarship awards, or graduation statistics.',
        '2. Base specific institutional facts on the provided UniPath Database Context. Clearly mention when figures are Demonstration Data or Needs Verification.',
        '3. If verified data for a question is missing from the context, tell the student clearly and advise checking the official university or scholarship website.',
        '4. Never guarantee admission or scholarship approval. Clarify that Fit Score is an advisory guide and final eligibility is decided by each university or scholarship provider.',
        '5. If key student details (such as marks/percentage, desired degree, or annual budget) are missing or unclear, ask concise clarifying questions.',
        '6. When referencing universities or scholarships present in the context, include their exact short name or full name so the interface can link directly to them.',
        '',
        'STUDENT PROFILE CONTEXT:',
        JSON.stringify(body.profile ?? 'Not provided', null, 2),
        '',
        'UNIPATH DATABASE CONTEXT (RELEVANT UNIVERSITIES):',
        JSON.stringify(body.relevantUniversities ?? [], null, 2),
        '',
        'UNIPATH DATABASE CONTEXT (RELEVANT SCHOLARSHIPS):',
        JSON.stringify(body.relevantScholarships ?? [], null, 2),
      ].join('\n');

      const recentHistory = Array.isArray(body.history)
        ? body.history.slice(-8).map((h) => `${h.role === 'user' ? 'Student' : 'Counsellor'}: ${h.text}`)
        : [];

      const prompt =
        recentHistory.length > 0
          ? `Previous conversation:\n${recentHistory.join('\n')}\n\nStudent: ${message}`
          : message;

      const callGemini = () =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });

      let response;
      try {
        response = await callGemini();
      } catch (firstErr: unknown) {
        const firstMsg = firstErr instanceof Error ? firstErr.message : '';
        if (firstMsg.includes('503') || firstMsg.includes('UNAVAILABLE')) {
          await new Promise((r) => setTimeout(r, 1200));
          response = await callGemini();
        } else {
          throw firstErr;
        }
      }

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error: 'The AI model returned an empty response. Please try asking again.',
          code: 'EMPTY_RESPONSE',
        });
      }

      return res.json({ reply: replyText });
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('Gemini counsellor error:', rawMessage);

      let readableMessage = rawMessage;
      if (rawMessage.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(rawMessage) as { error?: { message?: string } };
          if (parsed?.error?.message) {
            readableMessage = parsed.error.message;
          }
        } catch {
          // keep rawMessage if JSON parsing fails
        }
      }

      const isQuota = rawMessage.includes('429') || rawMessage.includes('RESOURCE_EXHAUSTED');
      const isAuth = rawMessage.includes('403') || rawMessage.includes('400') || rawMessage.includes('API_KEY');
      const isBusy = rawMessage.includes('503') || rawMessage.includes('UNAVAILABLE');
      return res.status(isQuota ? 429 : isAuth ? 403 : isBusy ? 503 : 502).json({
        error: isQuota
          ? 'Gemini API quota was exceeded. Please try again later or check your API billing tier.'
          : isAuth
          ? 'Gemini API authentication failed. Please verify GEMINI_API_KEY in your .env file or environment settings.'
          : isBusy
          ? 'Gemini AI service is temporarily experiencing high demand. Please try again in a moment.'
          : `Unable to reach UniPath AI Counsellor: ${readableMessage}`,
        code: isQuota ? 'QUOTA_EXCEEDED' : isAuth ? 'AUTH_ERROR' : isBusy ? 'SERVICE_BUSY' : 'UPSTREAM_ERROR',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UniPath server running at http://localhost:${PORT} (${isProd ? 'production' : 'development'})`);
  });
}

startServer();
