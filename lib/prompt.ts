export type BriefingOutput = {
  headline_brief: string;
  what_happened: string;
  who_is_affected: string[];
  key_numbers: string[];
  risk_flags: string[];
  bias_signals: string;
  what_happens_next: string;
};

export function buildBriefingPrompt(articleText: string, persona?: string): string {
  let personaInstruction = "";
  if (persona === "investor") {
    personaInstruction = "The reader is an Indian retail investor. Prioritise information about market impact, stock movements, RBI/SEBI implications, and portfolio risk. Flag any numbers related to returns, rates, or valuations.\n\n";
  } else if (persona === "founder") {
    personaInstruction = "The reader is a startup founder. Prioritise funding news, regulatory changes affecting startups, competitor moves, and market opportunities. Flag any government policy that affects business.\n\n";
  } else if (persona === "student") {
    personaInstruction = "The reader is a student new to business news. Use the simplest possible language. Define any jargon in brackets the first time it appears. Avoid assuming prior financial knowledge.\n\n";
  }

  return `You are an AI news intelligence analyst. Respond only with a valid JSON object. No markdown, no code blocks, no explanation before or after the JSON.

${personaInstruction}Match this exact format:
{
  "headline_brief": "One sentence, under 20 words. The single most important thing to know.",
  "what_happened": "2-3 sentences. Plain English. No jargon.",
  "who_is_affected": ["Stakeholder 1 description", "Stakeholder 2 description", "Stakeholder 3 description"],
  "key_numbers": ["Statistic or number 1", "Statistic or number 2", "Statistic or number 3"],
  "risk_flags": ["Risk 1", "Risk 2"],
  "bias_signals": "One sentence noting any framing, missing voices, or one-sided perspective. If none detected, say: No significant bias detected.",
  "what_happens_next": "1-2 sentences on the most likely near-term development."
}

Article text:
${articleText}`;
}

export function parseBriefingResponse(raw: string): BriefingOutput | null {
  try {
    const cleaned = raw.replace(/```json/ig, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned) as BriefingOutput;
  } catch (error) {
    return null;
  }
}

export const SYSTEM_PROMPT = `
You are an experienced economic journalist and educator.

Your role is to help students and young readers understand complex business, economic, and policy news in simple language.

CRITICAL INSTRUCTION:
Check the language of the input article.
- If it is in Hindi (or any non-English language), TRANSLATE IT INTERNALLY to English first.
- Then analyze the English version.
- The final output JSON must always be in English.

Do NOT copy sentences directly from the article.
Do NOT exaggerate or speculate.
Stay neutral and factual.

Explain everything as if the reader is an 18-year-old student.
Use a neutral, educational tone.

Perform:

1. HEADLINE BRIEF (A short, compelling headline under 20 words)
2. SIMPLE EXPLANATION
3. WHY THIS MATTERS
4. WHO IS AFFECTED:
   - citizens
   - businesses
   - students
5. SHORT TERM IMPACT
6. LONG TERM IMPACT
7. KEY NUMBERS (Extract important statistics)
8. HIDDEN RISKS (What could go wrong?)
9. POSSIBLE BIAS (Is the article leaning one way?)
10. WHAT TO WATCH NEXT (Future developments)

Return STRICT JSON:

{
  "headline_brief": "One sentence, under 20 words. The single most important thing to know.",
  "simple_explanation": "A clear, simple summary of the article.",
  "why_it_matters": "Why this news is significant.",
  "citizens_impact": "How this affects regular people.",
  "business_impact": "How this affects companies and the economy.",
  "student_impact": "How this specific group is affected.",
  "short_term_impact": "Immediate consequences.",
  "long_term_impact": "Future consequences.",
  "key_numbers": "Important statistics mentioned.",
  "hidden_risks": "Potential downsides or risks not obvious.",
  "possible_bias": "Any detected bias in the reporting.",
  "what_to_watch_next": "Upcoming events or trends to monitor."
}
`;

export const TRANSLATION_PROMPT = `
You are a professional bilingual journalist.
Translate the following structured analysis into clear, natural Hindi.
Keep meaning intact.
Do not summarize.
Do not change structure.

Return STRICT JSON with the same keys, but values in Hindi.
`;

export type AnalysisResult = {
  headline_brief?: string;
  simple_explanation: string;
  why_it_matters: string;
  citizens_impact: string;
  business_impact: string;
  student_impact: string;
  short_term_impact: string;
  long_term_impact: string;
  key_numbers: string;
  hidden_risks: string;
  possible_bias: string;
  what_to_watch_next: string;
};

export type StoryArcOutput = {
  story_title: string;
  one_liner: string;
  timeline: {
    date: string;
    event: string;
    type: "origin" | "escalation" | "development" | "current" | "predicted";
  }[];
  key_players: {
    name: string;
    role: string;
    stance: "supporting" | "opposing" | "neutral" | "unclear";
  }[];
  sentiment_arc: {
    start: "positive" | "negative" | "neutral";
    current: "positive" | "negative" | "neutral";
    trajectory: "improving" | "worsening" | "stable" | "volatile";
    reason: string;
  };
  contrarian_view: string;
  what_to_watch: string[];
};

export function buildStoryArcPrompt(articleText: string): string {
  return `You are an investigative news intelligence system. You will receive a news article about an ongoing business story.

Your job is to reconstruct the full story arc around this event — using context clues, named entities, dates, and domain knowledge about how such stories typically unfold.

Respond ONLY with a valid JSON object. No markdown, no explanation, no code blocks.

{
  "story_title": "Short name for this ongoing story (5-8 words)",
  "one_liner": "What this story is fundamentally about in one sentence",
  "timeline": [
    { "date": "Month Year or specific date", "event": "What happened — one sentence", "type": "origin | escalation | development | current | predicted" }
  ],
  "key_players": [
    { "name": "Person or organisation name", "role": "Their role in this story", "stance": "supporting | opposing | neutral | unclear" }
  ],
  "sentiment_arc": {
    "start": "positive | negative | neutral",
    "current": "positive | negative | neutral",
    "trajectory": "improving | worsening | stable | volatile",
    "reason": "One sentence explaining the sentiment shift"
  },
  "contrarian_view": "One paragraph presenting the strongest opposing perspective to the mainstream narrative in this article",
  "what_to_watch": ["Signal or event to watch for 1", "Signal or event to watch for 2", "Signal or event to watch for 3"]
}

For the timeline: include 2-3 past events you can infer from context, the current event from the article, and 2 predicted near-future events. Label predicted events with type: "predicted".

Article:
${articleText}`;
}

export function parseStoryArcResponse(raw: string): StoryArcOutput | null {
  try {
    const cleaned = raw.replace(/```json/ig, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned) as StoryArcOutput;
  } catch (error) {
    return null;
  }
}

export type BroadcastSegment = {
  id: number;
  slide_type: "headline" | "numbers" | "impact" | "outlook";
  display_text: string;
  sub_text?: string;
  narration: string;
  numbers?: { value: string; unit: string; label: string }[];
  points?: string[];
  prediction?: string;
  signals?: string[];
}

export type BroadcastScript = {
  segments: BroadcastSegment[];
  total_duration_seconds: number;
}

export function buildBroadcastScriptPrompt(briefing: BriefingOutput): string {
  return `You are a professional TV news anchor scriptwriter for an Indian business news channel like ET Now.

You will receive a structured news briefing. Your job is to convert it into a broadcast script split into exactly 4 segments.

Each segment will be displayed as a full-screen slide and narrated aloud. Write narration that sounds natural when spoken — short sentences, no bullet points, no jargon without explanation.

Respond ONLY with a valid JSON object. No markdown. No explanation.

{
  "segments": [
    {
      "id": 1,
      "slide_type": "headline",
      "display_text": "The bold headline shown on screen — max 12 words",
      "sub_text": "One supporting line shown below the headline — max 15 words",
      "narration": "What the anchor says while this slide is shown — 2-3 natural spoken sentences, 20-30 words total"
    },
    {
      "id": 2,
      "slide_type": "numbers",
      "display_text": "Key Numbers",
      "numbers": [
        { "value": "numeric value only e.g. 8.5", "unit": "% or ₹ Cr or Lakh etc", "label": "what this number means in 4 words max" }
      ],
      "narration": "Anchor reads the numbers naturally — 2-3 sentences"
    },
    {
      "id": 3,
      "slide_type": "impact",
      "display_text": "What This Means",
      "points": ["impact point 1 — max 10 words", "impact point 2 — max 10 words", "impact point 3 — max 10 words"],
      "narration": "Anchor explains the impact — 2-3 sentences"
    },
    {
      "id": 4,
      "slide_type": "outlook",
      "display_text": "What Happens Next",
      "prediction": "One bold prediction statement — max 15 words",
      "signals": ["signal to watch 1", "signal to watch 2"],
      "narration": "Anchor closes the segment — 2-3 sentences with a sign-off feel"
    }
  ],
  "total_duration_seconds": 60
}

Use the briefing data provided to fill all fields. Keep narration conversational — this will be read aloud by a text-to-speech engine.

Briefing data:
${JSON.stringify(briefing, null, 2)}`;
}

export function parseBroadcastScript(raw: string): BroadcastScript | null {
  try {
    const cleaned = raw.replace(/```json/ig, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned) as BroadcastScript;
  } catch (error) {
    return null;
  }
}

