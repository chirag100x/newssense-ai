"use client";

import React, { useState, useEffect, useRef } from "react";
import { BroadcastScript } from "@/lib/prompt";
import { X, Play, Pause, SkipBack, SkipForward, RotateCcw } from "lucide-react";

type Props = {
  script: BroadcastScript;
  onClose: () => void;
};

function AnimatedNumber({ targetValue }: { targetValue: string }) {
    const [current, setCurrent] = useState(0);
    const numericTarget = parseFloat(targetValue);
    
    useEffect(() => {
        if (isNaN(numericTarget)) return;
        
        const duration = 1000;
        const steps = 30;
        const stepTime = duration / steps;
        const increment = numericTarget / steps;
        
        let timer: any;
        let currentVal = 0;
        
        timer = setInterval(() => {
            currentVal += increment;
            if (currentVal >= numericTarget) {
                setCurrent(numericTarget);
                clearInterval(timer);
            } else {
                setCurrent(currentVal);
            }
        }, stepTime);
        
        return () => clearInterval(timer);
    }, [numericTarget]);
    
    if (isNaN(numericTarget)) return <span>{targetValue}</span>;
    
    const isInt = Number.isInteger(numericTarget) && !targetValue.includes('.');
    return <span>{isInt ? Math.floor(current) : current.toFixed(1)}</span>;
}

export default function BroadcastPlayer({ script, onClose }: Props) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const [progressWidth, setProgressWidth] = useState("0%");

    // Disable body scroll when open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const segments = script.segments;
    const currentSegment = segments[currentIndex];
    
    const isLastSegment = currentIndex === segments.length - 1;

    const advanceSegment = () => {
        if (currentIndex < segments.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            setIsPlaying(false);
        }
    };

    const narrate = (text: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        
        window.speechSynthesis.cancel();
        if (!isPlaying) return;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.92;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(v =>
            v.name.includes('India') || v.name.includes('Ravi') || v.name.includes('Veena')
        );
        if (preferred) utterance.voice = preferred;
        
        utterance.onend = () => {
            if (currentIndex < segments.length - 1) {
                setTimeout(() => {
                    if (isPlayingRef.current) {
                       advanceSegment();
                    }
                }, 1000);
            } else {
                setIsPlaying(false);
            }
        };
        
        window.speechSynthesis.speak(utterance);
    };

    const isPlayingRef = useRef(isPlaying);
    useEffect(() => {
        isPlayingRef.current = isPlaying;
    }, [isPlaying]);

    useEffect(() => {
        if (isPlaying) {
            narrate(currentSegment.narration);
        } else {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        }
    }, [currentIndex, isPlaying, currentSegment.narration]);

    // Update Progress Width animation when slide starts playing
    const wordCount = currentSegment.narration.split(' ').length;
    const estDurationSeconds = wordCount / 2.5;

    useEffect(() => {
        setProgressWidth("0%");
        let timeout: any;
        if (isPlaying) {
            timeout = setTimeout(() => {
                setProgressWidth("100%");
            }, 50);
        }
        return () => clearTimeout(timeout);
    }, [currentIndex, isPlaying, estDurationSeconds]);


    const togglePlay = () => {
        if (!isPlaying && isLastSegment && typeof window !== 'undefined' && !window.speechSynthesis.speaking) {
            setCurrentIndex(0);
            setIsPlaying(true);
        } else {
            setIsPlaying(!isPlaying);
        }
    };

    const goPrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setIsPlaying(true);
        }
    };

    const goNext = () => {
        advanceSegment();
        setIsPlaying(true);
    };

    return (
        <div className="fixed inset-0 bg-gray-950 z-[100] flex flex-col font-sans top-0 left-0 right-0 bottom-0">
            <style>{`
                @keyframes fadeSlideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-slide-up {
                    animation: fadeSlideUp 0.6s ease forwards;
                }
            `}</style>
            
            {/* Top Bar */}
            <div className="flex items-center justify-between p-6 border-b border-gray-800 shrink-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-white font-black text-xl tracking-tight">NewsSense AI <span className="text-gray-500 font-normal">— Live Brief</span></h2>
                </div>
                <div className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
                    <div className="bg-red-500 rounded-full w-2 h-2 animate-pulse"></div>
                    <span className="text-red-500 font-bold text-sm tracking-widest mt-0.5">LIVE</span>
                </div>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 p-2 rounded-full z-10">
                    <X size={20} />
                </button>
            </div>

            {/* Main Area */}
            <div className="flex-1 flex items-center justify-center p-8 overflow-hidden relative">
                
                {currentSegment.slide_type === 'headline' && (
                    <div key={`h-${currentIndex}`} className="max-w-4xl text-center animate-slide-up w-full px-4">
                        <div className="inline-block border border-red-500/30 bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-xs uppercase tracking-widest font-bold mb-8">
                            BREAKING
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-6 drop-shadow-xl">{currentSegment.display_text}</h1>
                        {currentSegment.sub_text && (
                            <p className="text-xl md:text-2xl text-gray-300 font-light mt-4 max-w-3xl mx-auto">{currentSegment.sub_text}</p>
                        )}
                    </div>
                )}

                {currentSegment.slide_type === 'numbers' && (
                    <div key={`n-${currentIndex}`} className="w-full max-w-5xl animate-slide-up">
                        <h2 className="text-white text-3xl font-bold mb-12 text-center">{currentSegment.display_text}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                            {currentSegment.numbers?.map((num, idx) => (
                                <div key={idx} className="bg-gray-800 rounded-2xl p-8 text-center ring-1 ring-white/5 shadow-2xl">
                                    <div className="flex items-baseline justify-center gap-2 mb-3">
                                        <span className="text-5xl lg:text-6xl font-black text-amber-400">
                                            <AnimatedNumber targetValue={num.value} />
                                        </span>
                                        <span className="text-2xl lg:text-3xl text-amber-300/80 font-bold">{num.unit}</span>
                                    </div>
                                    <p className="text-sm uppercase tracking-wider font-semibold text-gray-400 mt-2">{num.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {currentSegment.slide_type === 'impact' && (
                    <div key={`i-${currentIndex}`} className="w-full max-w-4xl animate-slide-up">
                        <h2 className="text-white text-3xl font-bold mb-10 text-center">{currentSegment.display_text}</h2>
                        <div className="space-y-6 mt-8 bg-gray-900/50 p-8 rounded-2xl border border-gray-800">
                            {currentSegment.points?.map((point, idx) => (
                                <div key={idx} className="flex items-start gap-6 animate-slide-up" style={{ animationDelay: `${idx * 200}ms`, opacity: 0 }}>
                                    <div className="w-3 h-3 rounded-full bg-blue-500 mt-2.5 shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.6)]" />
                                    <p className="text-xl text-white font-medium leading-relaxed">{point}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {currentSegment.slide_type === 'outlook' && (
                    <div key={`o-${currentIndex}`} className="w-full max-w-4xl animate-slide-up">
                        <h2 className="text-white text-3xl font-bold mb-8 text-center">{currentSegment.display_text}</h2>
                        <p className="text-3xl font-black text-purple-300 text-center mt-6 leading-tight drop-shadow-xl mb-12">
                            {currentSegment.prediction}
                        </p>
                        <div className="grid md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                            {currentSegment.signals?.map((signal, idx) => (
                                <div key={idx} className="bg-purple-900/40 border border-purple-500/30 rounded-xl p-4 flex items-start gap-4">
                                    <div className="text-purple-400 mt-1">◎</div>
                                    <p className="text-white text-lg font-medium">{signal}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>

            {/* Bottom Controls */}
            <div className="bg-gray-900 border-t border-gray-800 shrink-0 pb-[env(safe-area-inset-bottom)]">
                <div className="flex items-center justify-between px-6 py-4 max-w-4xl mx-auto">
                    <div className="flex items-center gap-2 text-gray-500 font-mono text-sm w-32 hidden md:flex">
                        {segments.map((_, i) => (
                            <div key={i} className={`w-2 h-2 rounded-full ${i === currentIndex ? 'bg-purple-500' : 'bg-gray-700'}`} />
                        ))}
                    </div>

                    <div className="flex items-center gap-6 mx-auto absolute left-1/2 -translate-x-1/2">
                        <button onClick={goPrev} disabled={currentIndex === 0} className="text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 transition-colors">
                            <SkipBack fill="currentColor" size={24} />
                        </button>
                        <button 
                            onClick={togglePlay} 
                            className="bg-white text-gray-950 p-4 rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                        >
                            {!isPlaying && isLastSegment ? <RotateCcw size={24} /> : (isPlaying ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} className="ml-1" />)}
                        </button>
                        <button onClick={goNext} disabled={isLastSegment} className="text-gray-400 hover:text-white disabled:opacity-30 disabled:hover:text-gray-400 transition-colors">
                            <SkipForward fill="currentColor" size={24} />
                        </button>
                    </div>

                    <div className="text-gray-500 font-mono text-sm uppercase tracking-wider text-right w-32 hidden md:block">
                        T - {script.total_duration_seconds}S
                    </div>
                </div>
                
                {/* Progress Bar */}
                <div className="h-1 bg-gray-700 w-full relative">
                    <div 
                        key={currentIndex}
                        className="absolute left-0 top-0 h-full bg-purple-500 rounded-r-full"
                        style={{
                            width: progressWidth,
                            transition: isPlaying ? `width ${estDurationSeconds}s linear` : 'none',
                            opacity: isPlaying ? 1 : 0.5
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
