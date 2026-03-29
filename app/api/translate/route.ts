import { generateGroqResponse, extractJSON } from "@/lib/groq";
import { NextResponse } from "next/server";

export const runtime = "edge";

const LANGUAGE_CONFIG: Record<string, { name: string; nativeName: string; examples: string }> = {
    hindi: {
        name: "Hindi",
        nativeName: "हिंदी",
        examples: `   - "Federal Reserve" → "अमेरिका का केंद्रीय बैंक"
   - "GDP" → "देश की कुल आर्थिक उत्पादन (GDP)"
   - "IPO" → "शेयर बाज़ार में पहली बार लिस्टिंग (IPO)"
   - "Bull market" → "तेज़ी का बाज़ार"
   - "Inflation" → "महंगाई"
   - "Fiscal deficit" → "राजकोषीय घाटा"`,
    },
    tamil: {
        name: "Tamil",
        nativeName: "தமிழ்",
        examples: `   - "Federal Reserve" → "அமெரிக்காவின் மத்திய வங்கி"
   - "GDP" → "நாட்டின் மொத்த பொருளாதார உற்பத்தி (GDP)"
   - "IPO" → "பங்குச் சந்தையில் முதல் முறையாக பட்டியலிடுதல் (IPO)"
   - "Bull market" → "ஏற்றச் சந்தை"
   - "Inflation" → "விலைவாசி உயர்வு"
   - "Fiscal deficit" → "நிதிப் பற்றாக்குறை"`,
    },
    telugu: {
        name: "Telugu",
        nativeName: "తెలుగు",
        examples: `   - "Federal Reserve" → "అమెరికా కేంద్ర బ్యాంకు"
   - "GDP" → "దేశ మొత్తం ఆర్థిక ఉత్పత్తి (GDP)"
   - "IPO" → "స్టాక్ మార్కెట్‌లో తొలిసారి లిస్టింగ్ (IPO)"
   - "Bull market" → "బుల్ మార్కెట్ (ధరలు పెరుగుతున్న మార్కెట్)"
   - "Inflation" → "ధరల పెరుగుదల"
   - "Fiscal deficit" → "ఆర్థిక లోటు"`,
    },
    bengali: {
        name: "Bengali",
        nativeName: "বাংলা",
        examples: `   - "Federal Reserve" → "আমেরিকার কেন্দ্রীয় ব্যাংক"
   - "GDP" → "দেশের মোট অর্থনৈতিক উৎপাদন (GDP)"
   - "IPO" → "শেয়ার বাজারে প্রথমবার তালিকাভুক্তি (IPO)"
   - "Bull market" → "তেজি বাজার"
   - "Inflation" → "মূল্যবৃদ্ধি"
   - "Fiscal deficit" → "রাজস্ব ঘাটতি"`,
    },
};

function buildTranslationPrompt(language: string) {
    const config = LANGUAGE_CONFIG[language] || LANGUAGE_CONFIG.hindi;

    return `You are a professional bilingual business news translator for Indian readers who may not have finance backgrounds.

Your job is to translate English news sections into ${config.name} (${config.nativeName}). Follow these rules strictly:
1. Do NOT do a literal word-by-word translation.
2. Use simple, conversational ${config.name} that a Class 10 student can understand.
3. Replace foreign financial terms with ${config.name} equivalents where possible:
${config.examples}
4. Add one line of local context if relevant — for example, if the news affects petrol prices, food costs, or jobs in India, say so in simple terms.
5. Keep the translated text roughly the same length as the original.
6. Respond ONLY with valid JSON. No English text outside the JSON. No explanation.`;
}

export async function POST(req: Request) {
    try {
        const { text, section, language = "hindi" } = await req.json();

        if (!text) {
            return NextResponse.json({ error: "Text is required" }, { status: 400 });
        }

        const langKey = language.toLowerCase();
        const config = LANGUAGE_CONFIG[langKey];

        if (!config) {
            return NextResponse.json({ error: `Unsupported language: ${language}` }, { status: 400 });
        }

        const systemPrompt = buildTranslationPrompt(langKey);
        const prompt = `Section to translate:\n${text}\n\nReturn JSON: { "translated": "translated text in ${config.name} here" }`;

        const content = await generateGroqResponse(prompt, systemPrompt);
        const jsonResponse = JSON.parse(extractJSON(content));
        
        // Normalize response — accept either "translated" or "hindi" (backward compat) or the language name
        const translatedText = jsonResponse.translated || jsonResponse.hindi || jsonResponse[langKey] || jsonResponse[config.name.toLowerCase()];

        return NextResponse.json({ translated: translatedText });

    } catch (error) {
        console.error("Translation API Error:", error);
        return NextResponse.json({ error: "Translation failed" }, { status: 500 });
    }
}
