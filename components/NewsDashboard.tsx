"use client";

import { useState } from "react";
import NewsInput from "@/components/NewsInput";
import Loader from "@/components/Loader";
import OutputCard from "@/components/OutputCard";
import BriefCard from "@/components/BriefCard";
import { AnalysisResult } from "@/lib/prompt";
import {
    BrainCircuit,
    Globe,
    GraduationCap,
    Building2,
    Users,
    Clock,
    Hourglass,
    TrendingUp,
    AlertTriangle,
    Eye,
    Scale,
    Send,
    Bot,
    User,
    FileText,
    Sparkles,
} from "lucide-react";

type APIResponse = AnalysisResult & { extractedArticle?: string };

interface ChatMessage {
    role: "user" | "assistant";
    content: string;
}

export default function NewsDashboard() {
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<APIResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Level 5: Language State
    const [language, setLanguage] = useState<"en" | "hi">("en");
    const [hindiResult, setHindiResult] = useState<APIResponse | null>(null);
    const [isTranslating, setIsTranslating] = useState(false);

    // Chat State
    const [chatInput, setChatInput] = useState("");
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);

    // Reader Mode State
    const [showReaderMode, setShowReaderMode] = useState(false);

    // Context from Text input
    const [currentArticle, setCurrentArticle] = useState<string>("");

    const handleAnalyze = async (value: string, type: "text" | "url") => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        setHindiResult(null); // Reset Hindi result
        setLanguage("en"); // Reset to English
        setChatMessages([]); // Reset chat on new analysis
        setShowReaderMode(type === "url"); // Auto-show reader mode if URL

        try {
            const body = type === "url" ? { url: value } : { article: value };

            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Something went wrong");
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleTranslate = async () => {
        if (language === "hi") {
            setLanguage("en");
            return;
        }

        if (hindiResult) {
            setLanguage("hi");
            return;
        }

        setIsTranslating(true);
        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ translate: true, analysis: result }),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Translation failed");

            // Keep extractArticle from original result
            setHindiResult({ ...data, extractedArticle: result?.extractedArticle });
            setLanguage("hi");

        } catch (err: any) {
            setError("Translation failed. Please try again.");
        } finally {
            setIsTranslating(false);
        }
    };

    const handleAnalyzeWrapper = (value: string, type: "text" | "url") => {
        // If text, store it. If URL, we get it back from API.
        if (type === "text") setCurrentArticle(value);
        handleAnalyze(value, type);
    };

    // Correct handleChatSubmit
    const handleChatSubmitReal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        const userMsg = chatInput;
        setChatInput("");
        setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
        setIsChatLoading(true);

        const currentResult = language === "hi" ? hindiResult : result;
        const context = currentResult?.extractedArticle || currentArticle;

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: userMsg,
                    context: context
                }),
            });
            const data = await response.json();
            setChatMessages((prev) => [...prev, { role: "assistant", content: data.answer }]);
        } catch (err) {
            setChatMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I couldn't process that." }]);
        } finally {
            setIsChatLoading(false);
        }
    };

    return (
        <main className="min-h-screen relative overflow-hidden">
            {/* Ambient Background Effects */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none"></div>

            <div className="px-4 py-20 md:px-8 max-w-6xl mx-auto font-sans relative z-10">

                {/* Hero Section */}
                <header className="text-center mb-20 space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-blue-200 text-xs font-bold tracking-widest uppercase mb-4 backdrop-blur-md hover:bg-white/10 transition-colors cursor-default">
                        <Sparkles size={12} className="text-blue-400" />
                        Next-Gen News Intelligence
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-blue-100 to-blue-300 drop-shadow-2xl pb-2">
                        News<span className="text-blue-500">Sense</span> AI
                    </h1>
                    <p className="text-lg md:text-2xl text-blue-100/60 max-w-2xl mx-auto leading-relaxed font-light">
                        Decide what matters. We transform complex global events into <span className="text-white font-medium">clear, actionable intelligence</span>.
                    </p>
                </header>

                <section className="mb-24">
                    <NewsInput onAnalyze={handleAnalyzeWrapper} isLoading={isLoading} />
                </section>

                {isLoading && <Loader />}

                {error && (
                    <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-200 text-center max-w-2xl mx-auto animate-in fade-in duration-300 backdrop-blur-md">
                        {error}
                    </div>
                )}

                {result && (
                    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000">

                        {/* Level 5: Language Toggle */}
                        <div className="flex justify-end">
                            <button
                                onClick={handleTranslate}
                                disabled={isTranslating}
                                className="px-5 py-2 rounded-full border border-white/10 bg-white/5 text-sm font-medium text-blue-200 hover:bg-white/10 transition-all flex items-center gap-2"
                            >
                                {isTranslating ? (
                                    <span className="animate-pulse">Translating...</span>
                                ) : (
                                    <>
                                        <span className={language === "en" ? "text-white font-bold" : "text-gray-400"}>EN</span>
                                        <span className="text-gray-600">|</span>
                                        <span className={language === "hi" ? "text-orange-400 font-bold" : "text-gray-400"}>हिंदी</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Level 2: Reader Mode Toggle */}
                        {result.extractedArticle && (
                            <div className="flex justify-center">
                                <button
                                    onClick={() => setShowReaderMode(!showReaderMode)}
                                    className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-full text-sm text-blue-200 hover:text-white hover:bg-white/10 transition-all flex items-center gap-2 backdrop-blur-md"
                                >
                                    <FileText size={16} />
                                    {showReaderMode ? "Hide Article Source" : "View Original Source"}
                                </button>
                            </div>
                        )}

                        {/* Reader Mode View */}
                        {showReaderMode && result.extractedArticle && (
                            <div className="glass-panel p-10 rounded-3xl max-h-[600px] overflow-y-auto prose prose-invert prose-blue max-w-none animate-in fade-in zoom-in-95 duration-500">
                                <h3 className="text-xl font-bold mb-6 text-white border-b border-white/10 pb-4">Source Documentation</h3>
                                <p className="text-gray-300 whitespace-pre-wrap leading-relaxed font-light">{result.extractedArticle}</p>
                            </div>
                        )}

                        {/* Analysis Grid - Bento Style */}
                        {/* Define currentDisplayResult based on language */}
                        {(() => {
                            const currentDisplayResult = language === "hi" && hindiResult ? hindiResult : result;
                            return (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                                    <div className="md:col-span-2 lg:col-span-3">
                                        <BriefCard headline={currentDisplayResult.headline_brief as string} from_cache={(currentDisplayResult as any).from_cache} />
                                    </div>

                                    {/* Header */}
                                    <div className="md:col-span-2 lg:col-span-3 space-y-2 mb-4">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest ml-1 glow-text">Core Intelligence</h4>
                                    </div>

                                    <div className="md:col-span-2 lg:col-span-3">
                                        <OutputCard
                                            title="Executive Summary"
                                            content={currentDisplayResult.simple_explanation}
                                            variant="highlight"
                                            icon={<BrainCircuit className="text-blue-400" />}
                                        />
                                    </div>

                                    <div className="md:col-span-1 lg:col-span-2">
                                        <OutputCard
                                            title="Strategic Importance"
                                            content={currentDisplayResult.why_it_matters}
                                            variant="alert"
                                            icon={<Globe className="text-orange-400" />}
                                        />
                                    </div>

                                    <OutputCard
                                        title="Key Figures"
                                        content={currentDisplayResult.key_numbers}
                                        icon={<TrendingUp className="text-emerald-400" />}
                                    />

                                    {/* Section: Impacts */}
                                    <div className="md:col-span-2 lg:col-span-3 space-y-2 pt-8 mb-4">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest ml-1 glow-text">Stakeholder Impact</h4>
                                    </div>

                                    <OutputCard
                                        title="Citizens"
                                        content={currentDisplayResult.citizens_impact}
                                        icon={<Users className="text-green-400" />}
                                    />
                                    <OutputCard
                                        title="Businesses"
                                        content={currentDisplayResult.business_impact}
                                        icon={<Building2 className="text-indigo-400" />}
                                    />
                                    <OutputCard
                                        title="Students"
                                        content={currentDisplayResult.student_impact}
                                        icon={<GraduationCap className="text-yellow-400" />}
                                    />

                                    <div className="md:col-span-2 lg:col-span-3 grid md:grid-cols-2 gap-6">
                                        <OutputCard
                                            title="Short-Term Outlook"
                                            content={currentDisplayResult.short_term_impact}
                                            icon={<Clock className="text-teal-400" />}
                                        />
                                        <OutputCard
                                            title="Long-Term Horizon"
                                            content={currentDisplayResult.long_term_impact}
                                            icon={<Hourglass className="text-pink-400" />}
                                        />
                                    </div>

                                    {/* Section: Deep Dive */}
                                    <div className="md:col-span-2 lg:col-span-3 space-y-2 pt-8 mb-4">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest ml-1 glow-text">Risk Assessment</h4>
                                    </div>

                                    <OutputCard
                                        title="Hidden Risks"
                                        content={currentDisplayResult.hidden_risks}
                                        variant="alert"
                                        icon={<AlertTriangle className="text-red-400" />}
                                    />

                                    <OutputCard
                                        title="Bias Detection"
                                        content={currentDisplayResult.possible_bias}
                                        icon={<Scale className="text-purple-400" />}
                                    />

                                    <OutputCard
                                        title="Future Watchlist"
                                        content={currentDisplayResult.what_to_watch_next}
                                        icon={<Eye className="text-cyan-400" />}
                                    />
                                </div>
                            );
                        })()}


                        {/* Level 4: Article AI Companion */}
                        <div className="max-w-4xl mx-auto glass-panel rounded-3xl overflow-hidden mt-20 ring-1 ring-white/10">
                            <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 border-b border-white/5 flex items-center gap-4">
                                <div className="p-2 bg-blue-500 rounded-lg shadow-lg shadow-blue-500/30">
                                    <Bot size={24} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-lg tracking-wide">Analyst Companion</h3>
                                    <p className="text-blue-200/60 text-xs tracking-wider uppercase">Interactive Contextual Mode</p>
                                </div>
                            </div>

                            <div className="p-8 space-y-6 max-h-[500px] overflow-y-auto bg-black/20">
                                {chatMessages.length === 0 && (
                                    <div className="text-center py-16">
                                        <div className="w-16 h-16 bg-white/5 text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                                            <Send size={28} />
                                        </div>
                                        <p className="text-gray-400 font-light">
                                            Ready to answer specific queries about this report.
                                        </p>
                                    </div>
                                )}
                                {chatMessages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                        <div className={`max-w-[85%] p-5 rounded-2xl text-[15px] leading-relaxed shadow-lg ${msg.role === 'user'
                                            ? 'bg-blue-600 text-white rounded-br-sm shadow-blue-600/10'
                                            : 'bg-white/10 text-gray-100 border border-white/10 rounded-bl-sm backdrop-blur-md'
                                            }`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                ))}
                                {isChatLoading && (
                                    <div className="flex justify-start animate-in fade-in duration-300">
                                        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-bl-sm shadow-sm flex gap-2 items-center">
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <form onSubmit={handleChatSubmitReal} className="p-4 bg-white/5 border-t border-white/5 flex gap-3">
                                <input
                                    type="text"
                                    value={chatInput}
                                    onChange={(e) => setChatInput(e.target.value)}
                                    placeholder="Ask a strategic follow-up..."
                                    className="flex-1 p-4 bg-black/20 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all text-white placeholder-gray-500"
                                    disabled={isChatLoading}
                                />
                                <button
                                    type="submit"
                                    disabled={isChatLoading || !chatInput.trim()}
                                    className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-500 disabled:opacity-50 hover:shadow-lg hover:shadow-blue-500/20 transition-all active:scale-95"
                                >
                                    <Send size={24} />
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
