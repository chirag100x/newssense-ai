import { generateGroqResponse, extractJSON } from "@/lib/groq";
import { buildBroadcastScriptPrompt, parseBroadcastScript } from "@/lib/prompt";
import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(req: Request) {
    try {
        const { briefing } = await req.json();

        if (!briefing) {
            return NextResponse.json({ error: "Briefing data is required" }, { status: 400 });
        }

        const prompt = buildBroadcastScriptPrompt(briefing);
        const content = await generateGroqResponse(prompt);

        const parsed = parseBroadcastScript(extractJSON(content));

        if (!parsed) {
             return NextResponse.json({ error: "Could not generate broadcast script" }, { status: 500 });
        }

        return NextResponse.json(parsed);

    } catch (error) {
        console.error("Broadcast Script API Error:", error);
        return NextResponse.json({ error: "Could not generate broadcast script" }, { status: 500 });
    }
}
