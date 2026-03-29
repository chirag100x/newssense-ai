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
