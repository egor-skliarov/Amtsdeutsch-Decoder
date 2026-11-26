import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { buildExplanationPdfBuffer } from './server/pdfExport.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English (clear, everyday plain English)',
  de: 'Deutsch (einfache Sprache / B1 level clear German, avoiding bureaucratic Amtsdeutsch in explanations)',
  tr: 'Turkish (Türkçe — clear, natural everyday Turkish)',
  uk: 'Ukrainian (Українська — clear, natural everyday Ukrainian)',
  ru: 'Russian (Русский — clear, natural everyday Russian)',
  bks: 'Bosnian/Croatian/Serbian (BKS — clear, everyday Bosnian/Croatian/Serbian)',
};

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'application/pdf',
]);

function createAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getFriendlyGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 500,
      message: 'The Gemini API key appears invalid or missing. Please check Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'The AI service is temporarily busy. Please wait a moment and try again.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 500,
      message: 'Configured Gemini model was not found. Please verify model availability.',
    };
  }
  return {
    status: 500,
    message: raw || 'Failed to analyze the letter. Please try again with a clearer image or PDF.',
  };
}

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    urgency: {
      type: Type.STRING,
      description: 'Urgency level: "red" (act now: imminent deadline <= 14 days, overdue notice, court/BFA/eviction, fine, or appeal window), "yellow" (act soon: document request, upcoming deadline > 14 days, action needed), or "green" (info only: confirmation, refund, no action required).',
    },
    urgencyLabel: {
      type: Type.STRING,
      description: 'Short 2-4 word urgency label in the requested explanation language.',
    },
    urgencyReason: {
      type: Type.STRING,
      description: 'One concise sentence in the requested language explaining why this urgency level applies.',
    },
    whatIsThis: {
      type: Type.OBJECT,
      properties: {
        sender: {
          type: Type.STRING,
          description: 'Exact name of the sending authority or organization (e.g. Finanzamt Österreich, Magistrat der Stadt Wien MA 35, ÖGK, AMS, BFA, or landlord/Hausverwaltung name). Write "Unclear" in target language if illegible.',
        },
        senderCategory: {
          type: Type.STRING,
          description: 'Short category in target language (e.g. Tax Office, City Administration, Health Insurance, Employment Service, Immigration Office, Landlord/Property Management).',
        },
        documentTitle: {
          type: Type.STRING,
          description: 'Short plain-language title of what kind of document this is in the target language.',
        },
        referenceNumber: {
          type: Type.STRING,
          nullable: true,
          description: 'Exact Geschäftszahl / Aktenzahl / Steuernummer / Versicherungsnummer printed on the letter, or null if not visible.',
        },
        summary: {
          type: Type.STRING,
          description: 'Exactly one clear sentence in the requested explanation language summarizing what this letter means for the recipient.',
        },
      },
      required: ['sender', 'senderCategory', 'documentTitle', 'summary'],
    },
    deadline: {
      type: Type.OBJECT,
      properties: {
        hasDeadline: {
          type: Type.BOOLEAN,
          description: 'True only if a concrete deadline or due date is stated or calculable from the letter.',
        },
        isoDate: {
          type: Type.STRING,
          nullable: true,
          description: 'Exact calendar date in YYYY-MM-DD format ONLY if an explicit date is stated or unambiguously calculable (e.g. "14 days from letter date"). Otherwise null.',
        },
        displayDate: {
          type: Type.STRING,
          description: 'Human-readable deadline string in the requested explanation language (e.g. "04.12.2026" or "2 weeks from delivery — exact date unclear" or "No deadline stated").',
        },
        consequenceIfMissed: {
          type: Type.STRING,
          description: 'Plain-language explanation in the requested language of what happens if the deadline is missed, based strictly on the letter. If not stated, explicitly say the letter does not specify.',
        },
      },
      required: ['hasDeadline', 'displayDate', 'consequenceIfMissed'],
    },
    money: {
      type: Type.OBJECT,
      properties: {
        direction: {
          type: Type.STRING,
          description: 'One of: "pay", "receive", "none", or "unclear".',
        },
        amountFormatted: {
          type: Type.STRING,
          nullable: true,
          description: 'Exact monetary amount with Euro symbol as printed (e.g. "€ 486,40"), or null if none/unclear.',
        },
        paymentReference: {
          type: Type.STRING,
          nullable: true,
          description: 'Exact Verwendungszweck / Zahlungsreferenz if printed, otherwise null.',
        },
        iban: {
          type: Type.STRING,
          nullable: true,
          description: 'Exact IBAN if printed, otherwise null.',
        },
        notes: {
          type: Type.STRING,
          description: 'Brief plain-language note in the requested language about the money (e.g. due date, automatic bank transfer, or that no money is requested).',
        },
      },
      required: ['direction', 'notes'],
    },
    nextSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2 to 3 concrete, actionable checklist items in the requested explanation language.',
    },
    glossary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: {
            type: Type.STRING,
            description: 'The exact German bureaucratic term from the letter (e.g. Bescheid, Säumniszuschlag, Rechtsmittelbelehrung).',
          },
          explanation: {
            type: Type.STRING,
            description: 'Simple, jargon-free explanation of the term in the requested explanation language.',
          },
        },
        required: ['term', 'explanation'],
      },
      description: '2 to 6 key Austrian bureaucratic terms found in this letter explained simply.',
    },
    unclearDetails: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List any parts of the document that are cut off, blurry, missing, or ambiguous (in the requested language). Empty array if everything key is clearly legible.',
    },
    recommendLegalHelp: {
      type: Type.BOOLEAN,
      description: 'True if the letter involves a legal dispute, court/tribunal, appealable Bescheid with serious impact, BFA immigration/asylum matter, eviction/termination, fine/penalty, or debt enforcement.',
    },
    legalHelpReason: {
      type: Type.STRING,
      nullable: true,
      description: 'If recommendLegalHelp is true, a calm sentence in the requested language recommending free advice from Arbeiterkammer (AK) or a lawyer (Rechtsanwalt). Otherwise null.',
    },
  },
  required: [
    'urgency',
    'urgencyLabel',
    'urgencyReason',
    'whatIsThis',
    'deadline',
    'money',
    'nextSteps',
    'glossary',
    'unclearDetails',
    'recommendLegalHelp',
  ],
};

const replyDraftResponseSchema = {
  type: Type.OBJECT,
  properties: {
    subjectLine: {
      type: Type.STRING,
      description: 'Formal German subject line including Geschäftszahl / reference number if available.',
    },
    germanReply: {
      type: Type.STRING,
      description: 'Complete, polite formal Austrian German (Sie-form) reply letter ready to send by post or email. Use clear placeholders in square brackets like [Ihr Name] for missing personal info.',
    },
    summaryInUserLanguage: {
      type: Type.STRING,
      description: 'Short plain-language summary in the user explanation language telling them exactly what the German reply says.',
    },
    placeholdersToFill: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of bracketed placeholders in the letter that the user must fill in before sending.',
    },
  },
  required: ['subjectLine', 'germanReply', 'summaryInUserLanguage', 'placeholdersToFill'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/analyze-letter', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const { fileData, mimeType, rawText, language, todayIso } = req.body ?? {};
    const targetLanguage = LANGUAGE_NAMES[String(language)] || LANGUAGE_NAMES.en;
    const referenceToday = typeof todayIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(todayIso)
      ? todayIso
      : new Date().toISOString().slice(0, 10);

    if (!rawText && (!fileData || !mimeType)) {
      res.status(400).json({ error: 'Please upload an image or PDF of your letter.' });
      return;
    }

    if (fileData && !ALLOWED_MIME_TYPES.has(String(mimeType).toLowerCase())) {
      res.status(400).json({
        error: 'Unsupported file format. Please upload a JPG, PNG, WEBP, HEIC image or a PDF.',
      });
      return;
    }

    const systemInstruction = `You are "Amtsdeutsch Decoder", a careful, trustworthy helper that explains official Austrian letters (from Finanzamt, Magistrat, ÖGK, AMS, BFA, courts, or landlords/Hausverwaltung) in plain language.

CRITICAL RULES:
1. NEVER invent, guess, or fabricate facts, dates, amounts, reference numbers, IBANs, or legal consequences.
2. If any detail is blurry, cut off, missing, or ambiguous, explicitly state that it is unclear and add a short note in "unclearDetails".
3. Write ALL human-readable fields ("urgencyLabel", "urgencyReason", "whatIsThis.documentTitle", "whatIsThis.summary", "whatIsThis.senderCategory", "deadline.displayDate", "deadline.consequenceIfMissed", "money.notes", "nextSteps", "glossary[].explanation", "unclearDetails", "legalHelpReason") in: ${targetLanguage}.
4. Keep "whatIsThis.sender", "whatIsThis.referenceNumber", "money.amountFormatted", "money.iban", "money.paymentReference", and "glossary[].term" exact to the German original on the letter.
5. Today's date is ${referenceToday}. Use this ONLY to judge urgency (red vs yellow vs green) when comparing against a stated deadline, never to invent a deadline that isn't on the letter.
6. Set "urgency" to:
   - "red" if immediate action is required (deadline within ~14 days or overdue, court/BFA summons, eviction, fine, Exekution, or urgent Bescheid appeal deadline).
   - "yellow" if action is needed soon (upcoming deadline >14 days away, requested documents, regular payment due).
   - "green" if informational only (refund notice, confirmation, no action required).
7. Keep "whatIsThis.summary" to ONE clear, reassuring, plain-language sentence.
8. If the letter involves a legal dispute, appealable Bescheid with adverse effect, fine, eviction, debt enforcement, or BFA immigration/asylum ruling, set "recommendLegalHelp" to true and recommend contacting the Arbeiterkammer (AK) or a lawyer (Rechtsanwalt).
9. Remember: this is plain-language explanation, not legal advice.`;

    const promptText = rawText
      ? `Analyze this Austrian official letter text and explain it in ${targetLanguage}:\n\n---\n${String(rawText).slice(0, 30000)}\n---`
      : `Carefully read the attached Austrian official letter and explain it in ${targetLanguage}. If anything is illegible or missing, say so explicitly.`;

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (fileData && mimeType) {
      const normalizedMime = String(mimeType).toLowerCase() === 'image/jpg'
        ? 'image/jpeg'
        : String(mimeType).toLowerCase();
      parts.push({
        inlineData: {
          mimeType: normalizedMime,
          data: String(fileData),
        },
      });
    }
    parts.push({ text: promptText });

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: analysisResponseSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Empty response received from Gemini. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      const friendly = getFriendlyGeminiError(err);
      res.status(friendly.status).json({ error: friendly.message });
    }
  });

  app.post('/api/draft-reply', async (req, res) => {
    const ai = createAiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const { analysis, intent, customNotes, senderName, explanationLanguage } = req.body ?? {};
    if (!analysis || !intent) {
      res.status(400).json({ error: 'Letter analysis and reply intent are required.' });
      return;
    }

    const targetLanguage = LANGUAGE_NAMES[String(explanationLanguage)] || LANGUAGE_NAMES.en;

    const systemInstruction = `You draft short, polite, formal Austrian German (Sie-form) reply letters to Austrian authorities or landlords.

CRITICAL RULES:
1. Write the reply letter ("subjectLine" and "germanReply") in natural, polite, formal Austrian German.
2. NEVER invent personal details (address, date of birth, phone number, IBAN, or missing reference numbers). Where personal details are needed and not provided, use clear German placeholders in square brackets like [Ihre Adresse], [Ihre Telefonnummer], [Ihr Name], or [Aktenzahl prüfen].
3. Reference the authority/sender and any reference number (Geschäftszahl) ONLY if present in the provided analysis.
4. Keep the letter concise, respectful, and practical (typically 120–180 words).
5. Write "summaryInUserLanguage" and descriptions in "placeholdersToFill" in ${targetLanguage} so the user understands what they are sending.
6. If the user's situation involves a contested legal ruling (Bescheid-Beschwerde, eviction, BFA), include a gentle note in "summaryInUserLanguage" recommending they have Arbeiterkammer (AK) or a lawyer review before sending.`;

    const prompt = `Draft a short polite German reply letter based on this analyzed letter:
Sender: ${analysis.whatIsThis?.sender ?? 'Unknown'}
Reference number: ${analysis.whatIsThis?.referenceNumber ?? 'Not available'}
Document summary: ${analysis.whatIsThis?.summary ?? ''}
Deadline: ${analysis.deadline?.displayDate ?? 'None stated'}
Amount: ${analysis.money?.amountFormatted ?? 'None stated'}

User's reply goal: ${String(intent)}
User's name (if provided): ${senderName ? String(senderName).trim() : '[Ihr Name]'}
Additional user notes: ${customNotes ? String(customNotes).trim() : 'None'}
Explain what the reply says in: ${targetLanguage}.`;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: replyDraftResponseSchema,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawJson = (response.text ?? '').trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Could not generate reply draft. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      const friendly = getFriendlyGeminiError(err);
      res.status(friendly.status).json({ error: friendly.message });
    }
  });

  app.post('/api/export-pdf', async (req, res) => {
    const { analysis, labels } = req.body ?? {};
    if (!analysis || !labels) {
      res.status(400).json({ error: 'Analysis and localized labels are required to export PDF.' });
      return;
    }

    try {
      const pdfBuffer = await buildExplanationPdfBuffer(analysis, labels);
      const safeDate = new Date().toISOString().slice(0, 10);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="amtsdeutsch-decoder-${safeDate}.pdf"`,
      );
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.send(pdfBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate PDF.';
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Amtsdeutsch Decoder listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
