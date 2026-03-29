export type BriefingOutput = {
  headline_brief: string;
  what_happened: string;
  who_is_affected: string[];
  key_numbers: string[];
  risk_flags: string[];
  bias_signals: string;
  what_happens_next: string;
};

export function buildBriefingPrompt(articleText: string): string {
  return `You are an AI news intelligence analyst. Respond only with a valid JSON object. No markdown, no code blocks, no explanation before or after the JSON.

Match this exact format:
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
