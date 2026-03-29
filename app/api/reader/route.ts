import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Could not fetch article' }, { status: 400 });
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Could not fetch article' }, { status: 400 });
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove unwanted elements
    $('nav, header, footer, script, style, ads').remove();

    // Try to find the title
    const title = $('title').text().trim() || $('h1').first().text().trim();

    // Extract content based on selectors in specified order
    const selectors = ['article', 'main', '.article-body', '.post-content', 'body'];
    let extractedText = '';

    for (const selector of selectors) {
      const element = $(selector);
      if (element.length > 0) {
        // Find text and clean up whitespace
        extractedText = element.text()
          .replace(/\s+/g, ' ')
          .trim();
        
        if (extractedText.length > 0) {
          break;
        }
      }
    }

    if (extractedText.length < 100) {
      return NextResponse.json({ error: 'Article text too short or blocked' }, { status: 400 });
    }

    return NextResponse.json({ text: extractedText, title });
  } catch (error) {
    return NextResponse.json({ error: 'Could not fetch article' }, { status: 400 });
  }
}
