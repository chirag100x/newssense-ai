import fetch from "node-fetch";

async function test() {
    console.log("Fetching from Jina...");
    const url = "https://techcrunch.com/"\;
    const res = await fetch(`https://r.jina.ai/${url}`, {
        headers: {
            "Accept": "text/plain",
            "X-Return-Format": "markdown",
            "X-Retain-Images": "none"
        }
    });
    
    console.log("Status:", res.status);
    let extracted = await res.text();
    console.log("Raw Jina:", extracted.substring(0, 100));

    const markdownSplitPos = extracted.indexOf("Markdown Content:");
    if (markdownSplitPos !== -1) {
         extracted = extracted.substring(markdownSplitPos + "Markdown Content:".length);
    }
    console.log("Extracted len:", extracted.length);
}
test().catch(console.error);
