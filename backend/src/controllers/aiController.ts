import { Response, NextFunction } from 'express';
import Groq from 'groq-sdk';
import type { AuthRequest } from '../middleware/authenticate';

// ── Response shape returned to the frontend ───────────────────────────────────

export interface AIItemSuggestion {
  title:               string;
  category:            string;
  description:         string;
  conditionSuggestion: string;
  tags:                string[];
  lendingTips:         string;   // NEW — lending-specific advice
  confidence:          number;   // 0–1
  disclaimer?:         string;
}

// ── Keyword / rule-based fallback (no API key needed) ─────────────────────────

const KEYWORD_MAP: Array<{ patterns: RegExp; result: Omit<AIItemSuggestion, 'confidence' | 'lendingTips' | 'disclaimer'> }> = [
  {
    patterns: /drill|power.?tool|screwdriver/i,
    result: {
      title: 'Power Drill', category: 'Tools',
      description: 'A power drill suitable for drilling holes and driving screws. Good for home repairs and DIY projects.',
      conditionSuggestion: 'Good',
      tags: ['drill', 'power tool', 'DIY', 'home repair'],
    },
  },
  {
    patterns: /tent|camp|sleeping.?bag/i,
    result: {
      title: 'Camping Tent', category: 'Outdoor',
      description: 'A portable tent for outdoor camping. Waterproof and easy to set up.',
      conditionSuggestion: 'Good',
      tags: ['camping', 'tent', 'outdoor', 'trekking'],
    },
  },
  {
    patterns: /vacuum|hoover/i,
    result: {
      title: 'Vacuum Cleaner', category: 'Home',
      description: 'A household vacuum cleaner for cleaning floors and carpets.',
      conditionSuggestion: 'Good',
      tags: ['vacuum', 'cleaning', 'home appliance'],
    },
  },
  {
    patterns: /ladder/i,
    result: {
      title: 'Step Ladder', category: 'Tools',
      description: 'A folding step ladder, useful for reaching high places during home maintenance or painting.',
      conditionSuggestion: 'Good',
      tags: ['ladder', 'home maintenance', 'DIY'],
    },
  },
  {
    patterns: /speaker|bluetooth|audio/i,
    result: {
      title: 'Bluetooth Speaker', category: 'Electronics',
      description: 'A portable wireless speaker. Great for parties, gatherings or outdoor use.',
      conditionSuggestion: 'Good',
      tags: ['speaker', 'bluetooth', 'audio', 'party'],
    },
  },
  {
    patterns: /projector/i,
    result: {
      title: 'HD Projector', category: 'Electronics',
      description: 'A projector suitable for movie nights, presentations or events.',
      conditionSuggestion: 'Good',
      tags: ['projector', 'movie', 'presentations'],
    },
  },
  {
    patterns: /bike|bicycle|cycle/i,
    result: {
      title: 'Bicycle', category: 'Sports',
      description: 'A bicycle for short-distance commuting or leisure cycling.',
      conditionSuggestion: 'Good',
      tags: ['bicycle', 'cycle', 'sports', 'commute'],
    },
  },
  {
    patterns: /book|novel|textbook/i,
    result: {
      title: 'Book', category: 'Books',
      description: 'A book available for borrowing. Please check the condition before lending.',
      conditionSuggestion: 'Good',
      tags: ['book', 'reading'],
    },
  },
  {
    patterns: /pot|pan|cookware|pressure.?cook/i,
    result: {
      title: 'Cooking Pot / Cookware', category: 'Home',
      description: 'Kitchen cookware available for borrowing. Useful for cooking large meals or special occasions.',
      conditionSuggestion: 'Good',
      tags: ['cookware', 'kitchen', 'cooking'],
    },
  },
  {
    patterns: /cricket|ball|bat|football|sport/i,
    result: {
      title: 'Sports Equipment', category: 'Sports',
      description: 'Sports equipment available for borrowing. Check condition before use.',
      conditionSuggestion: 'Good',
      tags: ['sports', 'outdoor', 'game'],
    },
  },
  {
    patterns: /guitar|sitar|tabla|keyboard|piano|instrument/i,
    result: {
      title: 'Musical Instrument', category: 'Events',
      description: 'A musical instrument available for short-term borrowing.',
      conditionSuggestion: 'Good',
      tags: ['music', 'instrument', 'events'],
    },
  },
  {
    patterns: /garden|spade|shovel|rake|mow/i,
    result: {
      title: 'Gardening Tool', category: 'Gardening',
      description: 'A gardening tool suitable for home garden maintenance.',
      conditionSuggestion: 'Good',
      tags: ['gardening', 'garden', 'outdoor', 'tools'],
    },
  },
];

const DEFAULT_FALLBACK: Omit<AIItemSuggestion, 'confidence'> = {
  title:               '',
  category:            'Home',
  description:         '',
  conditionSuggestion: 'Good',
  tags:                [],
  lendingTips:         'Please describe the item carefully so borrowers know what to expect.',
  disclaimer:          'We could not identify this item automatically. Please fill in the details manually.',
};

/** Lending tips keyed by category */
const LENDING_TIPS: Record<string, string> = {
  Tools:       'Include any accessories (bits, blades). Mention if the borrower needs prior experience.',
  Home:        'Clean the item before lending. Note any quirks or settings to be aware of.',
  Electronics: 'Include charging cables and adapters. Test the item before handing over.',
  Books:       'Note the edition and condition of pages. Remind borrowers not to write in borrowed books.',
  Sports:      'Check for wear and safety before lending. Recommend appropriate protective gear.',
  Outdoor:     'Inspect for damage after each use. Provide setup instructions if available.',
  Gardening:   'Clean tools after use. Mention if they are sharp and require careful handling.',
  Events:      'Confirm return date before the next booking. Inspect all parts on return.',
};

function keywordFallback(hint: string): AIItemSuggestion {
  const match = KEYWORD_MAP.find(m => m.patterns.test(hint));
  if (match) {
    return {
      ...match.result,
      lendingTips: LENDING_TIPS[match.result.category] ?? DEFAULT_FALLBACK.lendingTips,
      confidence:  0.6,
      disclaimer:  'Suggestion based on image filename/hint. Review all fields before publishing.',
    };
  }
  return { ...DEFAULT_FALLBACK, confidence: 0 };
}

// ── Groq vision analysis ──────────────────────────────────────────────────────

const GROQ_PROMPT = `You are an AI assistant for Neighbourly, a community item-sharing platform.
Analyze the provided image of a household item that a user wants to lend to neighbours.

Return ONLY valid JSON — no markdown fences, no explanation — with this exact structure:
{
  "title": "<concise item name, max 60 characters>",
  "category": "<exactly one of: Tools, Home, Electronics, Books, Sports, Outdoor, Gardening, Events>",
  "description": "<2-3 sentences suitable for a lending listing, max 220 characters>",
  "conditionSuggestion": "<exactly one of: Like New, Good, Fair>",
  "tags": ["<tag1>", "<tag2>", "<tag3>"],
  "lendingTips": "<one practical tip for lending this item safely, max 120 characters>",
  "confidence": <float 0.0–1.0>
}

Strict rules:
- Do NOT invent brand names, model numbers, voltage, capacity, or any specification not clearly visible.
- Do NOT claim condition (new/good/fair) with certainty — suggest only.
- If you cannot identify the item confidently, set confidence below 0.5 and leave title/description as empty strings.
- category MUST be one of the listed values exactly.
- tags: 3–5 lowercase single words useful for search.
- lendingTips: practical safety/care advice relevant to this type of item.`;

async function analyzeWithGroq(imageUrl: string): Promise<AIItemSuggestion> {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const completion = await client.chat.completions.create({
    model: 'meta-llama/llama-4-scout-17b-16e-instruct', // vision-capable model on Groq
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: imageUrl },
          },
          {
            type: 'text',
            text: GROQ_PROMPT,
          },
        ],
      },
    ],
    temperature: 0.2,   // low temperature → more consistent structured output
    max_tokens:  512,
  });

  const raw = completion.choices[0]?.message?.content ?? '';
  // Strip any accidental markdown fences
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/,           '')
    .trim();

  const parsed = JSON.parse(cleaned) as AIItemSuggestion;

  // Ensure lendingTips always has a value
  if (!parsed.lendingTips) {
    parsed.lendingTips = LENDING_TIPS[parsed.category] ?? DEFAULT_FALLBACK.lendingTips;
  }

  return {
    ...parsed,
    disclaimer: 'AI-generated suggestion — review and edit all fields before publishing.',
  };
}

// ── POST /api/ai/analyze-item ─────────────────────────────────────────────────
export async function analyzeItem(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  try {
    const { imageUrl, hint = '' } = req.body as { imageUrl?: string; hint?: string };

    if (!imageUrl) {
      res.status(400).json({ success: false, message: 'imageUrl is required' });
      return;
    }

    const groqKey = process.env.GROQ_API_KEY;

    if (groqKey) {
      try {
        const suggestion = await analyzeWithGroq(imageUrl);
        res.status(200).json({ success: true, suggestion, source: 'groq' });
        return;
      } catch (groqErr) {
        // Log server-side only — never expose API error details to the client
        console.warn('[AI] Groq analysis failed, using keyword fallback:', (groqErr as Error).message);
        // Fall through to keyword fallback
      }
    } else {
      console.info('[AI] GROQ_API_KEY not set — using keyword fallback');
    }

    // Keyword fallback: combine the image URL path + any user-supplied hint
    const hintText = `${imageUrl} ${hint}`;
    const suggestion = keywordFallback(hintText);
    res.status(200).json({ success: true, suggestion, source: 'keyword-fallback' });
  } catch (err) {
    next(err);
  }
}
