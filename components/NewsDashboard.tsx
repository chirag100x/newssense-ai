"use client";

import { useState } from "react";
import NewsInput from "@/components/NewsInput";
import Loader from "@/components/Loader";
import OutputCard from "@/components/OutputCard";
import BriefCard from "@/components/BriefCard";
import StoryArcView from "@/components/StoryArcView";
import BroadcastPlayer from "@/components/BroadcastPlayer";
import { AnalysisResult, StoryArcOutput, BroadcastScript } from "@/lib/prompt";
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

    // Translation State 
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
    const [translations, setTranslations] = useState<Record<string, string>>({});
    const [translatingSections, setTranslatingSections] = useState<Record<string, boolean>>({});

    const LANGUAGES = [
        { id: "hindi", label: "हिंदी", name: "Hindi", color: "text-orange-400" },
        { id: "tamil", label: "தமிழ்", name: "Tamil", color: "text-emerald-400" },
        { id: "telugu", label: "తెలుగు", name: "Telugu", color: "text-yellow-400" },
        { id: "bengali", label: "বাংলা", name: "Bengali", color: "text-pink-400" },
    ];

    // Chat State
    const [chatInput, setChatInput] = useState("");
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);

    // Story Arc State
    const [activeTab, setActiveTab] = useState<"brief" | "arc">("brief");
    const [storyArcData, setStoryArcData] = useState<StoryArcOutput | null>(null);
    const [isStoryArcLoading, setIsStoryArcLoading] = useState(false);
    const [storyArcError, setStoryArcError] = useState<string | null>(null);

    // Reader Mode State
    const [showReaderMode, setShowReaderMode] = useState(false);

    // Broadcast State
    const [broadcastScript, setBroadcastScript] = useState<BroadcastScript | null>(null);
    const [showBroadcast, setShowBroadcast] = useState(false);
    const [loadingBroadcast, setLoadingBroadcast] = useState(false);

    // Context from Text input
    const [currentArticle, setCurrentArticle] = useState<string>("");

    const handleAnalyze = async (value: string, type: "text" | "url") => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        setSelectedLanguage(null);
        setTranslations({});
        setChatMessages([]); // Reset chat on new analysis
        setShowReaderMode(type === "url"); // Auto-show reader mode if URL

        // Reset Story Arc
        setActiveTab("brief");
        setStoryArcData(null);
        setStoryArcError(null);

        // Reset Broadcast
        setBroadcastScript(null);
        setShowBroadcast(false);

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

    const handleSelectLanguage = (langId: string) => {
        if (selectedLanguage === langId) {
            // Toggle off — go back to English
            setSelectedLanguage(null);
            return;
        }

        setSelectedLanguage(langId);
        setTranslations({}); // Clear old translations when switching

        if (result) {
            const sections = [
                { key: "headline_brief", text: result.headline_brief },
                { key: "simple_explanation", text: result.simple_explanation },
                { key: "why_it_matters", text: result.why_it_matters },
                { key: "key_numbers", text: result.key_numbers },
                { key: "citizens_impact", text: result.citizens_impact },
                { key: "business_impact", text: result.business_impact },
                { key: "student_impact", text: result.student_impact },
                { key: "short_term_impact", text: result.short_term_impact },
                { key: "long_term_impact", text: result.long_term_impact },
                { key: "hidden_risks", text: result.hidden_risks },
                { key: "possible_bias", text: result.possible_bias },
                { key: "what_to_watch_next", text: result.what_to_watch_next },
            ];

            sections.forEach(async ({ key, text }) => {
                if (!text || translatingSections[key]) return;
                
                setTranslatingSections(prev => ({ ...prev, [key]: true }));
                try {
                    const response = await fetch("/api/translate", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ section: key, text, language: langId }),
                    });
                    const data = await response.json();
                    if (data.translated) {
                        setTranslations((prev) => ({ ...prev, [key]: data.translated }));
                    }
                } catch (err) {
                    console.error("Translation fail", err);
                } finally {
                    setTranslatingSections((prev) => ({ ...prev, [key]: false }));
                }
            });
        }
    };

    const renderContent = (key: string, originalContent?: string | null | string[]) => {
        if (!originalContent) return null;
        if (Array.isArray(originalContent)) {
             originalContent = originalContent.join(", ");
        }
        if (!selectedLanguage) return originalContent;
        if (translatingSections[key]) {
            return (
                <span className="flex items-center gap-2 text-blue-300">
                    <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    <span className="animate-pulse text-sm">Translating to {LANGUAGES.find(l => l.id === selectedLanguage)?.name || 'selected language'}...</span>
                </span>
            );
        }
        return translations[key] || originalContent; // fallback to original if API failed
    };

    const handleAnalyzeWrapper = (value: string, type: "text" | "url") => {
        // If text, store it. If URL, we get it back from API.
        if (type === "text") setCurrentArticle(value);
        handleAnalyze(value, type);
    };

    const handleGenerateStoryArc = async () => {
        setIsStoryArcLoading(true);
        setStoryArcError(null);
        
        try {
            const contextText = result?.extractedArticle || currentArticle;
            const response = await fetch("/api/story-arc", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: contextText }),
            });
            
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Failed to generate story arc");
            }
            setStoryArcData(data);
        } catch (err: any) {
            setStoryArcError(err.message);
        } finally {
             setIsStoryArcLoading(false);
        }
    };

    const handleWatchBroadcast = async () => {
        if (broadcastScript) {
            setShowBroadcast(true);
            return;
        }
        if (!result) return;

        setLoadingBroadcast(true);
        try {
            const response = await fetch("/api/broadcast", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ briefing: result }),
            });
            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || "Error generating broadcast");
            }
            const parsedScript = await response.json();
            setBroadcastScript(parsedScript);
            setShowBroadcast(true);
        } catch (err) {
            console.error("Failed to fetch broadcast", err);
            alert("Could not load broadcast: " + err);
        } finally {
            setLoadingBroadcast(false);
        }
    };

    // Correct handleChatSubmit
    const handleChatSubmitReal = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;

        const userMsg = chatInput;
        setChatInput("");
        setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
        setIsChatLoading(true);

        const currentResult = result;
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
            {showBroadcast && broadcastScript && (
                <BroadcastPlayer script={broadcastScript} onClose={() => setShowBroadcast(false)} />
            )}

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
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">

                        {/* Tab Bar */}
                        <div className="flex items-center justify-center border-b border-white/10 mb-8 pb-4 relative">
                            <div className="flex gap-8 mx-auto absolute left-1/2 -translate-x-1/2">
                                <button
                                    onClick={() => setActiveTab("brief")}
                                    className={`pb-4 px-2 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 -mb-[17px] ${
                                        activeTab === "brief" ? "border-blue-500 text-blue-400" : "border-transparent text-gray-500 hover:text-gray-300"
                                    }`}
                                >
                                    Intelligence Brief
                                </button>
                                <button
                                    onClick={() => setActiveTab("arc")}
                                    className={`pb-4 px-2 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 -mb-[17px] ${
                                        activeTab === "arc" ? "border-purple-500 text-purple-400" : "border-transparent text-gray-500 hover:text-gray-300"
                                    }`}
                                >
                                    Story Arc
                                </button>
                            </div>
                            
                            <div className="ml-auto hidden md:block">
                                <button
                                    onClick={handleWatchBroadcast}
                                    disabled={loadingBroadcast}
                                    className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm px-4 py-2 rounded-lg font-medium shadow-lg shadow-red-600/20 transition-all flex items-center justify-center min-w-[160px]"
                                >
                                    {loadingBroadcast ? (
                                         <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                         "🎬 Watch as Broadcast"
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Mobile Broadcast Button */}
                        <div className="md:hidden flex justify-center mb-6">
                             <button
                                onClick={handleWatchBroadcast}
                                disabled={loadingBroadcast}
                                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm px-4 py-2 rounded-lg font-medium shadow-lg shadow-red-600/20 transition-all flex items-center justify-center w-full max-w-xs"
                             >
                                {loadingBroadcast ? (
                                     <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                     "🎬 Watch as Broadcast"
                                )}
                             </button>
                        </div>

                        {activeTab === "brief" && (
                            <div className="space-y-16">

                        {/* Language Selector */}
                        <div className="flex justify-end">
                            <div className="flex items-center gap-1 px-2 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md">
                                <button
                                    onClick={() => setSelectedLanguage(null)}
                                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                                        !selectedLanguage
                                            ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                                            : "text-gray-400 hover:text-white hover:bg-white/5"
                                    }`}
                                >
                                    EN
                                </button>
                                {LANGUAGES.map((lang) => (
                                    <button
                                        key={lang.id}
                                        onClick={() => handleSelectLanguage(lang.id)}
                                        title={`Read in ${lang.name}`}
                                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                                            selectedLanguage === lang.id
                                                ? `bg-white/10 ${lang.color} font-bold ring-1 ring-white/20 shadow-inner`
                                                : "text-gray-400 hover:text-white hover:bg-white/5"
                                        }`}
                                    >
                                        {lang.label}
                                    </button>
                                ))}
                            </div>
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
                        {/* Analysis Grid - Bento Style */}
                        {(() => {
                            const currentDisplayResult = result;
                            return (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                                    <div className="md:col-span-2 lg:col-span-3">
                                        <BriefCard headline={renderContent('headline_brief', currentDisplayResult.headline_brief as string)} from_cache={(currentDisplayResult as any).from_cache} />
                                    </div>

                                    {/* Header */}
                                    <div className="md:col-span-2 lg:col-span-3 space-y-2 mb-4">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest ml-1 glow-text">Core Intelligence</h4>
                                    </div>

                                    <div className="md:col-span-2 lg:col-span-3">
                                        <OutputCard
                                            title="Executive Summary"
                                            content={renderContent('simple_explanation', currentDisplayResult.simple_explanation)}
                                            variant="highlight"
                                            icon={<BrainCircuit className="text-blue-400" />}
                                        />
                                    </div>

                                    <div className="md:col-span-1 lg:col-span-2">
                                        <OutputCard
                                            title="Strategic Importance"
                                            content={renderContent('why_it_matters', currentDisplayResult.why_it_matters)}
                                            variant="alert"
                                            icon={<Globe className="text-orange-400" />}
                                        />
                                    </div>

                                    <OutputCard
                                        title="Key Figures"
                                        content={renderContent('key_numbers', currentDisplayResult.key_numbers)}
                                        icon={<TrendingUp className="text-emerald-400" />}
                                    />

                                    {/* Section: Impacts */}
                                    <div className="md:col-span-2 lg:col-span-3 space-y-2 pt-8 mb-4">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest ml-1 glow-text">Stakeholder Impact</h4>
                                    </div>

                                    <OutputCard
                                        title="Citizens"
                                        content={renderContent('citizens_impact', currentDisplayResult.citizens_impact)}
                                        icon={<Users className="text-green-400" />}
                                    />
                                    <OutputCard
                                        title="Businesses"
                                        content={renderContent('business_impact', currentDisplayResult.business_impact)}
                                        icon={<Building2 className="text-indigo-400" />}
                                    />
                                    <OutputCard
                                        title="Students"
                                        content={renderContent('student_impact', currentDisplayResult.student_impact)}
                                        icon={<GraduationCap className="text-yellow-400" />}
                                    />

                                    <div className="md:col-span-2 lg:col-span-3 grid md:grid-cols-2 gap-6">
                                        <OutputCard
                                            title="Short-Term Outlook"
                                            content={renderContent('short_term_impact', currentDisplayResult.short_term_impact)}
                                            icon={<Clock className="text-teal-400" />}
                                        />
                                        <OutputCard
                                            title="Long-Term Horizon"
                                            content={renderContent('long_term_impact', currentDisplayResult.long_term_impact)}
                                            icon={<Hourglass className="text-pink-400" />}
                                        />
                                    </div>

                                    {/* Section: Deep Dive */}
                                    <div className="md:col-span-2 lg:col-span-3 space-y-2 pt-8 mb-4">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest ml-1 glow-text">Risk Assessment</h4>
                                    </div>

                                    <OutputCard
                                        title="Hidden Risks"
                                        content={renderContent('hidden_risks', currentDisplayResult.hidden_risks)}
                                        variant="alert"
                                        icon={<AlertTriangle className="text-red-400" />}
                                    />

                                    <OutputCard
                                        title="Bias Detection"
                                        content={renderContent('possible_bias', currentDisplayResult.possible_bias)}
                                        icon={<Scale className="text-purple-400" />}
                                    />

                                    <OutputCard
                                        title="Future Watchlist"
                                        content={renderContent('what_to_watch_next', currentDisplayResult.what_to_watch_next)}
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

                        {activeTab === "arc" && (
                            <div className="max-w-4xl mx-auto">
                                {!storyArcData && !isStoryArcLoading && (
                                    <div className="text-center py-20 bg-white/5 border border-white/10 rounded-3xl">
                                        <Bot size={48} className="text-purple-400 mx-auto mb-6 opacity-50" />
                                        <h3 className="text-2xl font-bold text-white mb-3">Reconstruct the Full Story</h3>
                                        <p className="text-gray-400 max-w-lg mx-auto mb-8 leading-relaxed">
                                            Let AI analyze the context to automatically build a timeline, map key players, and predict what happens next.
                                        </p>
                                        <button
                                            onClick={handleGenerateStoryArc}
                                            className="px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl shadow-lg shadow-purple-600/20 transition-all active:scale-95"
                                        >
                                            Generate Story Arc
                                        </button>
                                        {storyArcError && <p className="text-red-400 mt-4 text-sm">{storyArcError}</p>}
                                    </div>
                                )}
                                
                                {isStoryArcLoading && (
                                    <div className="text-center py-24">
                                        <div className="w-12 h-12 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                        <p className="text-purple-300 font-medium animate-pulse">Mapping story context...</p>
                                    </div>
                                )}

                                {storyArcData && (
                                    <div className="bg-white rounded-3xl p-2 md:p-8">
                                        <StoryArcView data={storyArcData} />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}
