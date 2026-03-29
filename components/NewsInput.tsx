"use client";

import { useState } from "react";
import { SendHorizontal, Link, FileText, Sparkles } from "lucide-react";
import PipelineStatus from "./PipelineStatus";

interface NewsInputProps {
    onAnalyze: (value: string, type: "text" | "url") => Promise<void> | void;
    isLoading: boolean;
}

export default function NewsInput({ onAnalyze, isLoading }: NewsInputProps) {
    const [inputType, setInputType] = useState<"text" | "url">("text");
    const [text, setText] = useState("");
    const [url, setUrl] = useState("");

    const [stage, setStage] = useState<"idle" | "fetching" | "extracting" | "analyzing" | "ready">("idle");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const executeAnalysis = async (val: string, type: "text" | "url") => {
            setStage("fetching");
            setTimeout(() => setStage((s) => s === "fetching" ? "extracting" : s), 1000);
            setTimeout(() => setStage((s) => (s === "fetching" || s === "extracting") ? "analyzing" : s), 2500);
            
            await onAnalyze(val, type);
            
            setStage("ready");
            setTimeout(() => setStage("idle"), 3000);
        };

        if (inputType === "text" && text.trim().length > 50) {
            executeAnalysis(text, "text");
        } else if (inputType === "url" && url.trim().length > 5) {
            executeAnalysis(url, "url");
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto space-y-8">
            {/* Tabs */}
            <div className="flex bg-white/5 p-1.5 rounded-2xl w-fit mx-auto backdrop-blur-md border border-white/10">
                <button
                    onClick={() => setInputType("text")}
                    className={`px-8 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${inputType === "text"
                            ? "bg-blue-600/90 text-white shadow-lg shadow-blue-500/20"
                            : "text-gray-400 hover:text-white hover:bg-white/5"
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <FileText size={18} />
                        Paste Text
                    </div>
                </button>
                <button
                    onClick={() => setInputType("url")}
                    className={`px-8 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${inputType === "url"
                            ? "bg-blue-600/90 text-white shadow-lg shadow-blue-500/20"
                            : "text-gray-400 hover:text-white hover:bg-white/5"
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Link size={18} />
                        Paste URL
                    </div>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="relative group perspective-1000">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-20 group-hover:opacity-40 blur duration-500 transition-opacity"></div>
                    <div className="relative">
                        {inputType === "text" ? (
                            <>
                                <textarea
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    placeholder="Paste your news article here... (min 50 chars)"
                                    className="w-full h-72 p-8 rounded-3xl glass-input resize-none text-lg leading-relaxed focus:ring-2 focus:ring-blue-500/50 outline-none"
                                    disabled={isLoading}
                                />
                                <div className="absolute bottom-6 right-6 text-xs font-bold text-gray-500 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
                                    {text.length} chars
                                </div>
                            </>
                        ) : (
                            <input
                                type="url"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="https://example.com/article"
                                className="w-full p-8 rounded-3xl glass-input text-lg focus:ring-2 focus:ring-blue-500/50 outline-none"
                                disabled={isLoading}
                            />
                        )}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={
                        isLoading ||
                        (inputType === "text" && text.length < 50) ||
                        (inputType === "url" && url.length < 5)
                    }
                    className="w-full flex items-center justify-center gap-3 py-5 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-lg shadow-xl shadow-blue-600/20 hover:shadow-blue-600/40 hover:scale-[1.02] focus:ring-4 focus:ring-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:shadow-none transition-all duration-300"
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <Sparkles className="animate-spin" size={20} /> Analyzing...
                        </span>
                    ) : (
                        <>
                            Analytics Impact <SendHorizontal size={22} className="group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>
                <PipelineStatus stage={stage} />
            </form>
        </div>
    );
}
