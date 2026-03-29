import { generateGroqResponse, extractJSON } from "@/lib/groq";
import { buildStoryArcPrompt, parseStoryArcResponse } from "@/lib/prompt";
import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: Request) {
    try {
        const { text } = await req.json();

        if (!text) {
            return NextResponse.json({ error: "Text is required" }, { status: 400 });
        }

        const prompt = buildStoryArcPrompt(text);
        const content = await generateGroqResponse(prompt);

        const parsed = parseStoryArcResponse(extractJSON(content));

        if (!parsed) {
             return NextResponse.json({ error: "Could not generate story arc" }, { status: 500 });
        }

        return NextResponse.json(parsed);

    } catch (error) {
        console.error("Story Arc API Error:", error);
        return NextResponse.json({ error: "Could not generate story arc" }, { status: 500 });
    }
}
