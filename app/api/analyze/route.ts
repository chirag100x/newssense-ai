import { OpenAI } from "openai";
import { SYSTEM_PROMPT, TRANSLATION_PROMPT, AnalysisResult } from "@/lib/prompt";
import { NextResponse } from "next/server";
import * as cheerio from "cheerio";

export const runtime = "edge";

const analysisCache = new Map<string, { result: unknown; timestamp: number }>();
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

export async function POST(req: Request) {
    try {
        const { article: userArticle, url, question, context, translate, analysis } = await req.json();

        const apiKey = process.env.OPENAI_API_KEY || "";
        const isGroq = apiKey.startsWith("gsk_");
        const openai = new OpenAI({
            apiKey: apiKey,
            baseURL: isGroq ? "https://api.groq.com/openai/v1" : undefined,
        });

        // ==========================
        // LEVEL 5: TRANSLATION MODE
        // ==========================
        if (translate && analysis) {
            const translationCompletion = await openai.chat.completions.create({
                model: isGroq ? "llama-3.3-70b-versatile" : "gpt-3.5-turbo-0125",
                messages: [
                    {
                        role: "system",
                        content: TRANSLATION_PROMPT
                    },
                    {
                        role: "user",
                        content: JSON.stringify(analysis)
                    }
                ],
                temperature: 0.1,
                response_format: { type: "json_object" },
            });

            const translatedContent = translationCompletion.choices[0].message.content;
            if (!translatedContent) throw new Error("Translation failed");

            return NextResponse.json(JSON.parse(translatedContent));
        }

        // ==========================
        // LEVEL 4: CHAT MODE
        // ==========================
        if (question && context) {
            const chatCompletion = await openai.chat.completions.create({
                model: isGroq ? "llama-3.3-70b-versatile" : "gpt-3.5-turbo-0125",
                messages: [
                    {
                        role: "system",
                        content: "You are a helpful AI assistant explaining an article. Use the provided article context to answer the user's question. Keep answers short, neutral, and easy to understand."
                    },
                    {
                        role: "user",
                        content: `Context:\n${context}\n\nUser Question:\n${question}`
                    },
                ],
                temperature: 0.2,
            });

            return NextResponse.json({ answer: chatCompletion.choices[0].message.content });
        }

        // ==========================
        // LEVEL 2: URL MODE
        // ==========================
        let articleText = userArticle;
        let extractedFromUrl = false;

        if (url) {
            try {
                const res = await fetch(url, {
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
                    }
                });
                if (!res.ok) throw new Error("Failed to fetch");

                const html = await res.text();
                const $ = cheerio.load(html);

                // Remove non-content elements
                $('script, style, nav, footer, header, aside, form, iframe, .ad, .advertisement, .modal').remove();

                // 1. Try <article> tag
                let extracted = $('article').text().trim();

                // 2. Fallback to main
                if (extracted.length < 100) {
                    extracted = $('main').text().trim();
                }

                // 3. Fallback to body but carefully
                if (extracted.length < 100) {
                    extracted = $('body').text().trim();
                }

                // Clean up whitespace
                articleText = extracted.replace(/\s+/g, ' ').trim();
                extractedFromUrl = true;

            } catch (err) {
                console.error("URL extraction failed:", err);
                return NextResponse.json(
                    { error: "Failed to extract article from URL. Please paste text manually." },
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

        if (articleText.length > 100000) {
            // Basic truncation if too huge
            articleText = articleText.substring(0, 100000);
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
        const completion = await openai.chat.completions.create({
            model: isGroq ? "llama-3.3-70b-versatile" : "gpt-3.5-turbo-0125",
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: `Article:\n${articleText}` },
            ],
            temperature: 0.2,
            response_format: { type: "json_object" },
        });

        const content = completion.choices[0].message.content;

        if (!content) {
            throw new Error("No content received from OpenAI");
        }

        const result: AnalysisResult = JSON.parse(content);
        
        const geminiResult = {
            ...result,
            extractedArticle: extractedFromUrl ? articleText : undefined
        };

        // Cache the processed result
        analysisCache.set(cacheKey, { result: geminiResult, timestamp: Date.now() });

        // Return extracted text so frontend can show Reader Mode
        return NextResponse.json({
            ...geminiResult,
            from_cache: false
        });

    } catch (error) {
        console.error("Analysis failed:", error);
        return NextResponse.json(
            { error: "Failed to analyze article. Please try again." },
            { status: 500 }
        );
    }
}
