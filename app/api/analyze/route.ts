import { generateGroqResponse, extractJSON } from "@/lib/groq";
import { SYSTEM_PROMPT, TRANSLATION_PROMPT, AnalysisResult, buildBriefingPrompt } from "@/lib/prompt";
import { NextResponse } from "next/server";

export const runtime = "edge";

const analysisCache = new Map<string, { result: unknown; timestamp: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

/** Try Jina first, then fall back to direct fetch with basic extraction */
async function extractArticleFromUrl(url: string): Promise<string> {
    // Attempt 1: Jina AI Reader
    try {
        const jinaUrl = `https://r.jina.ai/${url}`;
        const res = await fetch(jinaUrl, {
            headers: {
                "Accept": "text/plain",
                "X-Return-Format": "markdown",
                "X-Retain-Images": "none"
            }
        });

        if (res.ok) {
            let extracted = await res.text();
            const markdownSplitPos = extracted.indexOf("Markdown Content:");
            if (markdownSplitPos !== -1) {
                extracted = extracted.substring(markdownSplitPos + "Markdown Content:".length);
            }
            const text = extracted.trim();
            if (text.length > 100) return text;
        }
        console.warn("Jina returned status:", res.status, "— trying direct fetch fallback");
    } catch (err) {
        console.warn("Jina fetch failed, trying direct fallback:", err);
    }

    // Attempt 2: Direct fetch + basic text extraction
    const directRes = await fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        }
    });

    if (!directRes.ok) {
        throw new Error(`Both Jina and direct fetch failed. Direct status: ${directRes.status}`);
    }

    const html = await directRes.text();

    // Strip HTML tags, scripts, styles to get raw text
    let text = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<nav[\s\S]*?<\/nav>/gi, '')
        .replace(/<footer[\s\S]*?<\/footer>/gi, '')
        .replace(/<header[\s\S]*?<\/header>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();

    if (text.length < 100) {
        throw new Error("Could not extract meaningful text from the URL");
    }

    return text;
}

export async function POST(req: Request) {
    try {
        const { article: userArticle, url, question, context, translate, analysis, persona } = await req.json();

        // ==========================
        // LEVEL 5: TRANSLATION MODE
        // ==========================
        if (translate && analysis) {
            const prompt = `${TRANSLATION_PROMPT}\n\n${JSON.stringify(analysis)}`;
            const translatedContent = await generateGroqResponse(prompt);
            return NextResponse.json(JSON.parse(extractJSON(translatedContent)));
        }

        // ==========================
        // LEVEL 4: CHAT MODE
        // ==========================
        if (question && context) {
            const systemPrompt = `You are a helpful AI assistant explaining an article. Use the provided article context to answer the user's question. Keep answers short, neutral, and easy to understand. Return JSON: { "answer": "your answer here" }`;
            const prompt = `Context:\n${context}\n\nUser Question:\n${question}`;
            const raw = await generateGroqResponse(prompt, systemPrompt);
            try {
                const parsed = JSON.parse(extractJSON(raw));
                return NextResponse.json({ answer: parsed.answer || raw });
            } catch {
                return NextResponse.json({ answer: raw });
            }
        }

        // ==========================
        // LEVEL 2: URL MODE
        // ==========================
        let articleText = userArticle;
        let extractedFromUrl = false;

        if (url) {
            try {
                articleText = await extractArticleFromUrl(url);
                extractedFromUrl = true;
            } catch (err) {
                console.error("URL extraction failed:", err);
                return NextResponse.json(
                    { error: "Failed to extract article from URL. The site might be blocking access. Please copy and paste the text manually." },
                    { status: 400 }
                );
            }
        }

        // ==========================
        // VALIDATION
        // ==========================
        if (!articleText || articleText.length < 50) {
            return NextResponse.json(
                { error: "Article text is too short or missing." },
                { status: 400 }
            );
        }

        if (articleText.length > 15000) {
            articleText = articleText.substring(0, 15000);
        }

        // ==========================
        // CACHE CHECK
        // ==========================
        const cacheKey = url ? url : articleText.substring(0, 200);
        if (analysisCache.has(cacheKey)) {
            const cachedEntry = analysisCache.get(cacheKey)!;
            if (Date.now() - cachedEntry.timestamp < CACHE_TTL_MS) {
                return NextResponse.json({ ...(cachedEntry.result as object), from_cache: true });
            }
        }

        // ==========================
        // LEVEL 3: BETTER REASONING
        // ==========================
        const prompt = persona
            ? buildBriefingPrompt(articleText, persona)
            : `Article:\n${articleText}`;
        
        const content = await generateGroqResponse(prompt, SYSTEM_PROMPT);
        const result: AnalysisResult = JSON.parse(extractJSON(content));
        
        const groqResult = {
            ...result,
            extractedArticle: extractedFromUrl ? articleText : undefined
        };

        analysisCache.set(cacheKey, { result: groqResult, timestamp: Date.now() });

        return NextResponse.json({
            ...groqResult,
            from_cache: false
        });

    } catch (error: any) {
        console.error("Analysis failed:", error);
        
        const errorMessage = error.message || "";
        if (errorMessage.includes("429") || errorMessage.includes("rate_limit") || errorMessage.includes("Too Many Requests")) {
            return NextResponse.json(
                { error: "Groq API rate limit reached. Please wait 30-60 seconds and try again." },
                { status: 429 }
            );
        }

        return NextResponse.json(
            { error: "Failed to analyze article. The content may be too complex, or the AI service format changed." },
            { status: 500 }
        );
    }
}
