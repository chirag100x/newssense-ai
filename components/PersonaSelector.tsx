"use client";

import React from "react";

interface PersonaSelectorProps {
  onSelect: (persona: string) => void;
}

export default function PersonaSelector({ onSelect }: PersonaSelectorProps) {
  const personas = [
    {
      id: "investor",
      title: "Investor",
      description: "I track markets, mutual funds, and portfolio moves",
    },
    {
      id: "founder",
      title: "Founder",
      description: "I follow startup funding, competitor news, and business strategy",
    },
    {
      id: "student",
      title: "Student",
      description: "I want to understand business news in simple language",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white/5 border border-white/10 p-8 rounded-3xl max-w-4xl w-full shadow-2xl backdrop-blur-md">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300 mb-4">
            Welcome to NewsSense AI
          </h2>
          <p className="text-blue-100/70 text-lg">Choose your reading persona to personalize your news briefing.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {personas.map((p) => (
            <div key={p.id} className="flex flex-col bg-black/20 border border-white/5 rounded-2xl p-6 hover:bg-white/5 hover:border-blue-400/50 hover:-translate-y-1 transition-all duration-300 group">
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{p.title}</h3>
              <p className="text-gray-400 text-sm flex-1 mb-6 leading-relaxed">{p.description}</p>
              <button
                onClick={() => onSelect(p.id)}
                className="w-full py-3 bg-blue-600/80 hover:bg-blue-500 text-white font-medium rounded-xl transition-colors shrink-0"
              >
                Select
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
