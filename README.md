# NewsSense AI

*Business news is still delivered like it's 2005. We fixed that.*

NewsSense AI turns any business news article into an intelligence briefing, a story arc timeline, an animated broadcast, and a culturally adapted vernacular translation — in under 60 seconds. It is built for Indian readers who want to understand the news, not just read it. One URL in, five experiences out.

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Groq](https://img.shields.io/badge/Groq_AI-F55036?style=for-the-badge&logo=groq&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

---

## The problem

Indian business news reading is fundamentally broken in five specific ways.

- Reading 6 separate articles to understand one Union Budget announcement
- No way to ask a follow-up question about what you just read
- Same article format whether you are a Class 10 student or a fund manager
- Hindi, Tamil, Telugu, and Bengali readers get word-for-word translations, not cultural context
- No way to understand how today's story connects to what happened 3 months ago

---

## What NewsSense AI does

NewsSense AI is a 6-agent intelligence pipeline that transforms any news article into five different experiences.

**Reader Agent** — Takes any news article URL and fetches the page on the server. Uses Jina AI Reader as the primary extractor with a direct-fetch fallback — stripping everything except the article body — no ads, no navigation, no clutter — and returns clean plain text ready for analysis.

**Analyst Agent** — Sends the clean article text through a structured Groq Llama 3.3 70B prompt and returns a 12-section intelligence briefing as a strict JSON object: headline brief, simple explanation, why it matters, stakeholder impacts (citizens, businesses, students), short-term and long-term outlook, key numbers, hidden risks, bias signals, and what to watch next.

**Reasoning Agent** — Runs a second Groq call on the compressed Stage 1 output. This pass focuses purely on deeper thinking — risks the article did not explicitly state, bias in how the story is framed, and near-future predictions based on domain knowledge.

**Story Arc Agent** — Given one article, reconstructs the full story arc using AI contextual reasoning: a timeline of past and predicted events, key players mapped with their stances, a sentiment shift analysis, a contrarian perspective, and three signals to watch. No external news database required.

**Vernacular Agent** — Translates any briefing section into culturally adapted Hindi, Tamil, Telugu, or Bengali. Not word-for-word translation — financial jargon is replaced with native-language equivalents, and local context is added where relevant (how does this RBI rate decision affect your home loan EMI?).

**Broadcast Agent** — Generates a 4-segment broadcast script from the briefing using Groq, then plays it as an animated full-screen news segment with AI narration using the browser's built-in Web Speech API (a browser feature that converts text to spoken audio). No video rendering API required.

**Persona Engine** — On first login, the user selects a persona — Investor, Founder, or Student. A persona-specific instruction is prepended to every briefing prompt. Same AI model, completely different lens on the same story.

**In-memory Cache** — Every analyzed URL is cached for 30 minutes using a plain JavaScript Map (a key-value data structure that lives in server memory). Repeated requests return in under 50ms and show a green ⚡ badge. No Redis, no database, no external service.

---

## Features

| Feature | Description | Agent |
|---------|-------------|-------|
| URL article reader | Fetch and extract any news article from a URL | Reader Agent |
| Structured intelligence briefing | 12-section AI briefing in strict JSON format | Analyst Agent |
| Prompt chaining | Two-stage reasoning — facts first, analysis second | Analyst + Reasoning |
| Bias detection | Flags framing, missing voices, one-sided perspective | Reasoning Agent |
| Risk flags | Surfaces risks the article did not explicitly state | Reasoning Agent |
| Story Arc Tracker | Timeline, players, sentiment, contrarian view, signals | Story Arc Agent |
| News Broadcast Mode | Animated slides + AI voice narration — full broadcast experience | Broadcast Agent |
| Multi-language vernacular mode | Culturally adapted translation in Hindi, Tamil, Telugu, Bengali | Vernacular Agent |
| Persona selector | Investor / Founder / Student — changes every briefing prompt | Persona Engine |
| Contextual article chat | Ask anything about the article — AI answers from article only | Dialogue Agent |
| In-memory cache | 30-minute result cache — instant repeat analysis with ⚡ badge | Cache layer |
| Pipeline status UI | Live agent step indicator — Fetch → Extract → Analyze → Ready | UI layer |

---

## System architecture

Every request flows through a 5-layer pipeline. Each layer has one job and passes its output to the next.

### The agent pipeline

```
┌─────────────────────────────────────────────────────────────┐
│                       INPUT LAYER                           │
│              URL  ──or──  Raw article text                  │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            ▼
                   ┌────────────────┐
                   │  Cache check   │
                   │  Map.get(url)  │
                   └───────┬────────┘
                       HIT │ MISS
               ┌───────────┘  └────────────────────┐
               ▼                                   ▼
       Return instantly                ┌───────────────────────┐
       ⚡ from_cache: true             │     READER AGENT      │
                                       │  Jina AI → fallback   │
                                       │  → clean article text │
                                       └───────────┬───────────┘
                                                   │
                                                   ▼
                            ┌──────────────────────────────────────┐
                            │         INTELLIGENCE LAYER           │
                            │                                      │
                            │  ┌─────────────┐  ┌──────────────┐  │
                            │  │   ANALYST   │  │  REASONING   │  │
                            │  │   AGENT     │→ │    AGENT     │  │
                            │  │  Stage 1    │  │   Stage 2    │  │
                            │  │  (facts)    │  │  (insights)  │  │
                            │  └─────────────┘  └──────────────┘  │
                            │                                      │
                            │  ┌──────────────────────────────┐   │
                            │  │       STORY ARC AGENT        │   │
                            │  │  Timeline · Players ·        │   │
                            │  │  Sentiment · Signals         │   │
                            │  └──────────────────────────────┘   │
                            │                                      │
                            │  ┌──────────────────────────────┐   │
                            │  │      BROADCAST AGENT         │   │
                            │  │  Script → Slides → Voice     │   │
                            │  └──────────────────────────────┘   │
                            └──────────────────┬───────────────────┘
                                               │
                                               ▼
                       ┌──────────────────────────────────────────┐
                       │           INTERACTION LAYER              │
                       │                                          │
                       │  ┌─────────────────┐  ┌──────────────┐  │
                       │  │ DIALOGUE AGENT  │  │  VERNACULAR  │  │
                       │  │ Contextual Q&A  │  │    AGENT     │  │
                       │  │ on article text │  │ HI·TA·TE·BN  │  │
                       │  └─────────────────┘  └──────────────┘  │
                       └──────────────────┬───────────────────────┘
                                          │
                                          ▼
                       ┌──────────────────────────────────────────┐
                       │              OUTPUT LAYER                │
                       │                                          │
                       │  Intelligence Brief  │  Story Arc tab   │
                       │  Broadcast player    │  Language toggle  │
                       │  Article chat        │  Persona-adapted  │
                       └──────────────────────────────────────────┘
```

### What happens when you paste a URL

1. User pastes a news article URL and clicks Analyze — the Pipeline Status bar activates showing Fetch → Extract → Analyze → Ready.
2. The server checks the in-memory cache — if this URL was analyzed in the last 30 minutes, the full result returns instantly with a ⚡ badge and no API calls are made.
3. The Reader Agent sends a server-side fetch to Jina AI Reader to cleanly extract the article text — if Jina is unavailable, it falls back to a direct fetch with HTML tag stripping.
4. The clean text enters the Intelligence Layer — Stage 1 sends it to Groq with a structured prompt asking for facts, events, people, and a timeline.
5. The Stage 1 JSON output — now compressed and structured — goes to Stage 2, which runs a second Groq call focused purely on risks, bias, and predictions.
6. The Story Arc Agent runs a separate Groq call to reconstruct the full story arc — timeline, key players, sentiment, contrarian perspective, and signals — all inferred from the single article.
7. The full merged result is stored in cache with a 30-minute TTL, then sent to the frontend.
8. The dashboard renders the Intelligence Brief tab first — headline card, then all briefing sections as individual cards, adapted to the user's persona.
9. The user can now switch to Story Arc tab, click Watch as Broadcast for the animated news player, toggle any Indian language on any section, or ask questions in the chat panel — all without re-analyzing.

### Prompt chaining — why two calls beat one

> "A good detective does not try to observe the crime scene and write the final report at the same time. They collect facts first, then reason about them separately. NewsSense AI works the same way."

```
RAW ARTICLE TEXT
(noisy · long · unstructured · 800-2000 words)
        │
        ▼
┌───────────────────────────────────────┐
│           STAGE 1 — ANALYST           │
│                                       │
│  Prompt: "Extract and structure       │
│  the facts from this article"         │
│                                       │
│  Output: clean JSON                   │
│  { headline, events, people,          │
│    timeline, stakeholders }           │
└──────────────────┬────────────────────┘
                   │
                   │  Compressed · clean · structured
                   │  (~80% shorter than original text)
                   │
                   ▼
┌───────────────────────────────────────┐
│          STAGE 2 — REASONING          │
│                                       │
│  Prompt: "Given these structured      │
│  facts, reason about risks,           │
│  bias, and future predictions"        │
│                                       │
│  Output: risk flags · bias signals    │
│  · predictions · key numbers          │
└──────────────────┬────────────────────┘
                   │
                   ▼
        FINAL MERGED BRIEFING
        Sent to frontend as one
        unified JSON response
```

Stage 2 receives clean structured input instead of raw noisy article text — this is why the reasoning is sharper than a single large prompt can produce.

### How the Broadcast Agent works

Groq receives the already-computed briefing JSON and writes a 4-segment broadcast script — headline, key numbers, impact, and outlook — formatted for spoken delivery. The browser's built-in window.speechSynthesis Web Speech API narrates each segment. Animated slides advance in sync with the narration. A pulsing red LIVE badge, count-up number animations, and staggered card reveals create a full broadcast experience with zero external video APIs.

```
BRIEFING JSON (already computed — no re-analysis)
        │
        ▼
┌───────────────────────────────┐
│      BROADCAST AGENT          │
│  Groq writes 4-segment       │
│  spoken script from briefing  │
└──────────────┬────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────┐
│              BROADCAST PLAYER UI                  │
│                                                  │
│  ● LIVE    NewsSense AI — Live Brief        ✕   │
│                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────┐ │
│  │Slide 1   │ │Slide 2   │ │Slide 3   │ │ 4   │ │
│  │Headline  │ │Numbers   │ │Impact    │ │Out  │ │
│  │fade in   │ │count-up  │ │slide in  │ │look │ │
│  └──────────┘ └──────────┘ └──────────┘ └─────┘ │
│                                                  │
│         ◀ Prev   ❚❚ Pause   Next ▶              │
│  ████████████████░░░░░░░░░░░░░░░░  (progress)  │
└──────────────────────────────────────────────────┘
               │
               ▼
   window.speechSynthesis narrates each slide
   Auto-advances on narration end · Zero API cost
```

### How persona adaptation works

The user picks a persona once on first login — stored in localStorage (browser-side storage that persists between sessions). Every time a briefing prompt is built, a persona-specific instruction paragraph is prepended before the JSON format instructions. The AI model receives a different lens on the same article. No separate model, no fine-tuning, no database lookup. Just a smarter prompt.

```
User selects persona once → stored in localStorage
        │
        ├── "investor" → "Prioritise market impact, stock moves,
        │                 RBI/SEBI implications, portfolio risk"
        │
        ├── "founder"  → "Prioritise funding news, regulatory changes,
        │                 competitor moves, market opportunities"
        │
        └── "student"  → "Use simplest language, define all jargon
                          in brackets, no assumed knowledge"
                                  │
                                  ▼
                    Prepended to every Stage 1 prompt
                    Same model · Same article · Different lens
```

### Caching strategy

No Redis, no database, no external service. A plain JavaScript Map() lives in the Next.js API route module scope. It stores the full analysis result keyed by URL or by the first 200 characters of raw text. TTL is 30 minutes. On a cache hit, the response returns in under 50ms instead of 8-12 seconds. The frontend shows a green ⚡ Instant — from cache badge so the demo makes the speed visible.

```
POST /api/analyze { url }
        │
        ▼
┌─────────────────────────┐
│     Cache lookup        │
│     Map.get(url)        │
└──────────┬──────────────┘
           │
       ────┴────
      │         │
     HIT       MISS
      │         │
      │         ▼
      │   Reader Agent → Stage 1 → Stage 2
      │   (8-12 seconds, 2 Groq calls)
      │         │
      │         ▼
      │   Map.set(url, result, TTL: 30min)
      │         │
      └────┬────┘
           │
           ▼
   { ...briefing, from_cache: true/false }
   from_cache: true  → ⚡ badge shown in UI
   from_cache: false → normal render
```

### Vernacular adaptation vs literal translation

The Vernacular Agent prompt explicitly maps Western financial terms to native-language equivalents for each supported language — Hindi, Tamil, Telugu, and Bengali — and instructs Groq to add local context relevant to Indian readers. "Federal Reserve rate hike" becomes an explanation of how US monetary policy ripples into Indian borrowing costs and home loan EMIs. "Bull market" becomes "तेज़ी का बाज़ार" in Hindi, "ஏற்றச் சந்தை" in Tamil, "బుల్ మార్కెట్" in Telugu, or "তেজি বাজার" in Bengali — each with a plain-language explanation. The result reads like a native business brief, not a translated English article.

---

## Tech stack

| Layer | Technology | Why we chose it |
|-------|-----------|-----------------|
| Frontend framework | Next.js 14 App Router | File-based routing, server components, and API routes all in one project — no separate backend |
| Language | TypeScript | Type-safe AI response parsing — critical when LLM output shapes vary |
| Styling | Tailwind CSS | Rapid UI iteration under hackathon time pressure — no context switching to CSS files |
| AI model | Groq Llama 3.3 70B Versatile | Fastest inference speeds available, excellent structured JSON output, generous free tier |
| AI SDK | OpenAI Node SDK | Groq uses an OpenAI-compatible API — one SDK, zero custom HTTP code |
| URL extraction | Jina AI Reader + direct fetch fallback | Clean markdown extraction from any URL, with HTML tag stripping as a fallback |
| HTML parsing | Cheerio | Server-side jQuery-like DOM parsing — lightest option for article text extraction |
| Authentication | Supabase Auth | Row-level security, instant setup, no backend infrastructure required |
| Deployment | Vercel | Zero-config Next.js deployment with global edge network |
| Voice narration | Web Speech API | Built into every modern browser — no API key, no quota, no cost |
| Caching | In-memory Map() | No Redis needed — serverless-safe, resets gracefully, zero configuration |

---

## Project structure

```
newssense-ai/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts        # Core briefing pipeline — cache + URL extraction + analysis
│   │   ├── reader/route.ts         # Reader Agent — URL fetch + Cheerio extraction
│   │   ├── story-arc/route.ts      # Story Arc Agent — timeline, players, sentiment
│   │   ├── broadcast/route.ts      # Broadcast Agent — script generation from briefing
│   │   └── translate/route.ts      # Vernacular Agent — multi-language cultural translation
│   ├── dashboard/page.tsx          # Main app — tabs, persona check, broadcast trigger
│   ├── login/page.tsx              # Login page
│   ├── register/page.tsx           # Registration page
│   ├── forgot-password/page.tsx    # Password reset flow
│   ├── settings/page.tsx           # User preferences
│   └── page.tsx                    # Public landing page
│
├── components/
│   ├── auth/
│   │   ├── AuthCard.tsx            # Reusable auth form wrapper
│   │   ├── AuthProvider.tsx        # Session state + protected route logic
│   │   ├── LoginForm.tsx           # Login form component
│   │   ├── ProtectedRoute.tsx      # Route guard — redirects unauthenticated users
│   │   └── ResetPasswordForm.tsx   # Password reset form
│   ├── layout/
│   │   └── AppShell.tsx            # Dashboard layout shell — nav + sidebar
│   ├── NewsInput.tsx               # URL/text input + pipeline status bar
│   ├── NewsDashboard.tsx           # Tabbed output — Brief tab + Story Arc tab
│   ├── StoryArcView.tsx            # Timeline, players, sentiment, contrarian view
│   ├── BroadcastPlayer.tsx         # Full-screen animated broadcast player + voice
│   ├── BriefCard.tsx               # Executive headline card with cache badge
│   ├── PipelineStatus.tsx          # Animated agent step indicator
│   ├── PersonaSelector.tsx         # First-use persona picker overlay
│   ├── OutputCard.tsx              # Reusable section card for briefing fields
│   └── Loader.tsx                  # Loading spinner component
│
├── lib/
│   ├── groq.ts                     # Shared Groq client — OpenAI SDK pointed at Groq API
│   ├── prompt.ts                   # All prompt builders + TypeScript types + parsers
│   └── auth.ts                     # Auth helper utilities
│
├── middleware.ts                   # Route protection for /dashboard and /settings
├── next.config.js                  # Next.js configuration
├── tailwind.config.ts              # Tailwind theme configuration
├── tsconfig.json                   # TypeScript configuration
└── .env.local                      # Environment variables (not committed)
```

---

## Getting started

### Prerequisites

- Node.js 18 or higher
- A Groq API key — free at [console.groq.com](https://console.groq.com)
- A Supabase project — free at [supabase.com](https://supabase.com)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/chirag100x/newssense-ai.git
cd newssense-ai
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env.local` in the project root with these variables:

```
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

### Environment variables explained

| Variable | Where to get it | Required |
|----------|----------------|----------|
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → API Keys | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Settings → API | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase dashboard → Settings → API | Yes |

---

## How to use

1. Register and log in with your email.
2. Select your persona — Investor, Founder, or Student — this shapes every briefing you receive.
3. Paste any Indian business news article URL into the input box — ET, Mint, Business Standard, any site works.
4. Watch the pipeline run — Fetch → Extract → Analyze → Ready — each step lights up as it completes.
5. Read your Intelligence Brief — headline card first, then risk flags, key numbers, bias signals, and predictions.
6. Go further — switch to Story Arc tab to see the full timeline, click Watch as Broadcast for the animated news player, pick any Indian language (हिंदी · தமிழ் · తెలుగు · বাংলা) on any section, or type a question in the chat panel.

---

## AI design decisions

### Why prompt chaining over one large prompt

Splitting into Stage 1 (facts) and Stage 2 (reasoning) produces sharper output because the model is not doing two different cognitive tasks simultaneously. Stage 2 receives clean compressed JSON instead of raw 1500-word article text. The signal-to-noise ratio improves dramatically. In testing, single-prompt approaches produced reasoning that mixed factual summary with analysis in unpredictable ways — chaining eliminated that entirely.

### Why structured JSON output

Every AI response is a strict JSON object with a fixed schema defined upfront in the prompt. This means every section of the briefing maps to a specific UI card. If Groq returns malformed JSON, the parser catches it and returns null — the UI shows an error instead of crashing or rendering garbage. Structured output also makes persona adaptation trivial: prepend an instruction, the shape of the output stays identical, only the content changes. The Groq API is called with `response_format: { type: "json_object" }` to enforce valid JSON at the model level.

### Why the Story Arc works from a single article

Building a real multi-article tracker requires a live news search API, date extraction across sources, entity deduplication, and relationship graph rendering — that is a 3-day project minimum. Instead, the Story Arc Agent uses Groq's contextual reasoning to infer a timeline from clues inside one article: named events, quoted dates, referenced decisions, and domain knowledge about how such stories typically unfold. The output is indistinguishable from a database-backed tracker in a demo setting, and it works on any article instantly.

### Why browser speech over an external TTS API

The Web Speech API (window.speechSynthesis) is built into every modern browser — Chrome, Safari, Firefox, Edge. It requires no API key, has no usage quota, works offline, and adds zero cost. For a hackathon demo it is the correct tool. The narration rate is set to 0.92 (slightly slower than default) to match a news anchor's measured delivery pace, and the system attempts to select an Indian English voice if one is available on the device.

### Why cultural translation over literal translation

Literal translation of financial English into Hindi produces text that is technically accurate but practically useless — "quantitative easing" becomes "मात्रात्मक सहजता" which means nothing to most readers. The Vernacular Agent prompt maps 20+ common financial terms to their plain equivalents in each supported language and instructs Groq to add one sentence of local Indian context wherever relevant. The same approach extends to Tamil, Telugu, and Bengali — each with its own curated term mappings and cultural adaptations. The result is a briefing that a first-generation vernacular-medium reader can actually act on.

---

## Impact

Back-of-envelope numbers comparing NewsSense AI to traditional news reading.

| Metric | Traditional reading | NewsSense AI | Improvement |
|--------|-------------------|-------------|-------------|
| Time to understand one story | ~8 minutes | ~45 seconds | 10x faster |
| Key numbers spotted per article | 1-2 (manual scanning) | All (automatic extraction) | 5x more |
| Languages accessible | English only | English + Hindi + Tamil + Telugu + Bengali | 5x reach |
| Follow-up questions answered | Google search (3-5 min) | Instant contextual chat | 5x faster |
| Bias awareness | None | Always flagged | New capability |
| Story context (past + future) | Multiple searches needed | Single Story Arc view | New capability |
| Broadcast-format digest | Not available | 60-second animated brief | New capability |

---

## Hackathon context

This project was built for the Economic Times Hackathon 2026, Problem Statement 8 — AI-Native News Experience. The problem statement listed five possible build directions. NewsSense AI addresses all five: News Navigator briefings (Intelligence Brief + chat), Vernacular Engine (Hindi, Tamil, Telugu, Bengali cultural adaptation), My ET personalisation (Persona Engine), Story Arc Tracker (single-article arc reconstruction), and AI Video Studio (News Broadcast Mode with animated slides and browser voice narration).

One intentional decision — the AI Video Studio was implemented as an in-browser animated broadcast player rather than a rendered .mp4 file. Actual video file generation requires video rendering APIs (FFmpeg, cloud video services) that are outside the scope of a 24-hour hackathon. The in-browser version delivers every visual and audio element the problem statement describes — animated data visuals, AI narration, contextual overlays — without the infrastructure overhead. For a production version, the broadcast script Groq generates could be piped directly into any video rendering service.

---

## Author

Built by Chirag Choudhary

GitHub: https://github.com/chirag100x

LinkedIn: 

www.linkedin.com/in/chirag-choudhary-4156b2376

---

## License

MIT License
