# NewsSense AI

A modern, GenAI-powered web application that transforms complex news articles into simple, impact-focused explanations. Built for students, citizens, and anyone who wants to cut through the noise.

## What it does

NewsSense AI takes any news article (pasted text or URL) and instantly provides:
- **Simplified Breakdown**: A clear, neutral summary suitable for an 18-year-old student.
- **Impact Analysis**: Specifically breaks down how the news affects Citizens, Businesses, and Students.
- **Risk & Bias Detection**: Highlights hidden risks and potential biases in the reporting.
- **Article Companion**: A built-in chat assistant to answer specific follow-up questions about the article.

## Features

- 📰 **Reader Mode**: Paste a URL to automatically fetch and clean article text (distraction-free reading).
- 🧠 **Contextual AI**: Uses OpenAI/Groq via Next.js Edge Functions to analyze text.
- 💬 **Interactive Chat**: Ask questions "to the article" for deeper understanding.
- ✨ **Premium UI**: Clean, minimalist interface with smooth animations and responsive design.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **AI Integration**: OpenAI SDK (compatible with Groq/OpenAI models)
- **Scraper**: Cheerio (for clean text extraction)
- **Icons**: Lucide React

## How it works

1. **Input**: User pastes an article URL or text.
2. **extraction**: If a URL is provided, the backend fetches the HTML and uses `cheerio` to strip ads/scripts and extract the core text.
3. **Analysis**: The text is sent to an LLM with a specialized system prompt to extract structured JSON data (impacts, risks, simple explanation).
4. **Display**: The frontend renders this structured data into beautiful, easy-to-read cards.
5. **Chat**: Users can continue the conversation with the AI, which retains the article context for accurate answers.

## Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/newssense-ai.git
   cd newssense-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   OPENAI_API_KEY=your_api_key_here
   ```
   *(Supports both OpenAI and Groq keys)*

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open:**
   Visit [http://localhost:3000](http://localhost:3000)

## Architecture

- **Frontend**: React Server Components + Client Components for interactivity.
- **API**: Next.js Route Handlers (`app/api/analyze/route.ts`) running on Edge Runtime for low latency.
- **Prompt Engineering**: Centralized logic in `lib/prompt.ts` ensures consistent, neutral, and structured outputs.

## Responsible AI

- **Neutral Tone**: The system prompt is strictly instructed to remain neutral and avoid speculation.
- **No Storage**: We do not store user-submitted articles or chat history; everything is ephemeral.
- **Transformation**: The tool analyzes and explains content rather than reproducing it verbatim.

## Future Improvements

- [ ] Multilingual support (explain news in any language)
- [ ] Save/Bookmarking features
- [ ] Credibility scoring for sources
- [ ] User profiles and history

## License

MIT License. Free to use and modify.
