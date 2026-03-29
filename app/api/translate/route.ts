import { generateGroqResponse } from "@/lib/groq";
import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: Request) {
    try {
        const { text, section } = await req.json();

        if (!text) {
            return NextResponse.json({ error: "Text is required" }, { status: 400 });
        }

        const systemPrompt = `You are a Hindi business news translator for Indian readers who may not have finance backgrounds.

Your job is to translate English news sections into Hindi. Follow these rules strictly:
1. Do NOT do a literal word-by-word translation.
2. Use simple, conversational Hindi that a Class 10 student can understand.
3. Replace foreign financial terms with Indian equivalents where possible:
   - "Federal Reserve" → "अमेरिका का केंद्रीय बैंक"
   - "GDP" → "देश की कुल आर्थिक उत्पादन (GDP)"
   - "IPO" → "शेयर बाज़ार में पहली बार लिस्टिंग (IPO)"
   - "Bull market" → "तेज़ी का बाज़ार"
   - "Inflation" → "महंगाई"
4. Add one line of local context if relevant — for example, if the news affects petrol prices or food costs in India, say so in simple terms.
5. Keep the translated text roughly the same length as the original.
6. Respond ONLY with valid JSON. No English. No explanation.`;

        const prompt = `Section to translate:\n${text}\n\nReturn JSON: { "hindi": "translated text here" }`;

        const content = await generateGroqResponse(prompt, systemPrompt);
        const cleaned = content.replace(/```json/ig, '').replace(/```/g, '').trim();
        const jsonResponse = JSON.parse(cleaned);
        return NextResponse.json(jsonResponse);

    } catch (error) {
        console.error("Translation API Error:", error);
        return NextResponse.json({ error: "Translation failed" }, { status: 500 });
    }
}
