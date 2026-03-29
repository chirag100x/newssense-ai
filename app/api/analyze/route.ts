import { generateGroqResponse } from "@/lib/groq";
import { SYSTEM_PROMPT, TRANSLATION_PROMPT, AnalysisResult, buildBriefingPrompt } from "@/lib/prompt";
import { NextResponse } from "next/server";

export const runtime = "edge";

const analysisCache = new Map<string, { result: unknown; timestamp: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

export async function POST(req: Request) {
    try {
        const { article: userArticle, url, question, context, translate, analysis, persona } = await req.json();

        // ==========================
        // LEVEL 5: TRANSLATION MODE
        // ==========================
        if (translate && analysis) {
            const prompt = `${TRANSLATION_PROMPT}\n\n${JSON.stringify(analysis)}`;
            let translatedContent = await generateGroqResponse(prompt);
            
            translatedContent = translatedContent.replace(/```json/ig, '').replace(/```/g, '').trim();

            return NextResponse.json(JSON.parse(translatedContent));
        }

        // ==========================
        // LEVEL 4: CHAT MODE
        // ==========================
        if (question && context) {
            const systemPrompt = `You are a helpful AI assistant explaining an article. Use the provided article context to answer the user's question. Keep answers short, neutral, and easy to understand.`;
            const prompt = `Context:\n${context}\n\nUser Question:\n${question}`;
            const answer = await generateGroqResponse(prompt, systemPrompt);

            return NextResponse.json({ answer });
        }

        // ==========================
        // LEVEL 2: URL MODE
        // ==========================
        let articleText = userArticle;
        let extractedFromUrl = false;

        if (url) {
            try {
                const jinaUrl = `https://r.jina.ai/${url}`;
                const res = await fetch(jinaUrl, {
                    headers: {
                        "Accept": "text/plain",
                        "X-Return-Format": "markdown",
                        "X-Retain-Images": "none"
                    }
                });
                
                if (!res.ok) throw new Error(`Failed to fetch URL content: ${res.status}`);

                let extracted = await res.text();

                const markdownSplitPos = extracted.indexOf("Markdown Content:");
                if (markdownSplitPos !== -1) {
                     extracted = extracted.substring(markdownSplitPos + "Markdown Content:".length);
                }

                articleText = extracted.trim();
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
        const cleaned = content.replace(/```json/ig, '').replace(/```/g, '').trim();
        const result: AnalysisResult = JSON.parse(cleaned);
        
        const groqResult = {
            ...result,
            extractedArticle: extractedFromUrl ? articleText : undefined
        };

        // Cache the processed result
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
