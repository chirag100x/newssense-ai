import React from 'react';
import { StoryArcOutput } from '@/lib/prompt';

export default function StoryArcView({ data }: { data: StoryArcOutput }) {
  const getTimelineDotColor = (type: string) => {
    switch (type) {
      case 'origin': return 'bg-gray-400';
      case 'escalation': return 'bg-red-500';
      case 'development': return 'bg-blue-500';
      case 'current': return 'bg-purple-600 ring-4 ring-purple-100 scale-125';
      case 'predicted': return 'bg-white border-2 border-dashed border-purple-500';
      default: return 'bg-gray-400';
    }
  };

  const getStanceBadge = (stance: string) => {
    switch (stance) {
      case 'supporting': return 'bg-green-100 text-green-700';
      case 'opposing': return 'bg-red-100 text-red-700';
      case 'neutral': return 'bg-gray-100 text-gray-700';
      case 'unclear': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getSentimentTextClass = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      case 'neutral': return 'text-gray-600';
      case 'improving': return 'text-green-600';
      case 'worsening': return 'text-red-600';
      case 'stable': return 'text-gray-600';
      case 'volatile': return 'text-yellow-600';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 mt-6">
      
      {/* A. Header card */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-3xl font-black text-purple-900 mb-2">{data.story_title}</h2>
        <p className="text-lg text-purple-700/80 font-medium">{data.one_liner}</p>
      </div>

      {/* B. Timeline section */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-6">Story Timeline</h3>
        <div className="relative border-l-2 border-gray-200 ml-4 space-y-8 pb-4">
          {data.timeline.map((item, idx) => (
            <div key={idx} className="relative pl-8">
              <div className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full ${getTimelineDotColor(item.type)}`} />
              <div className="flex items-center gap-3 mb-1">
                <span className="font-semibold text-gray-800">{item.date}</span>
                {item.type === 'predicted' && (
                  <span className="bg-purple-100 text-purple-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                    Predicted
                  </span>
                )}
              </div>
              <p className="text-gray-600 leading-relaxed">{item.event}</p>
            </div>
          ))}
        </div>
      </div>

      {/* C. Key Players section */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-6">Key Players</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.key_players.map((player, idx) => (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl p-4 flex items-start justify-between shadow-sm">
              <div>
                <p className="font-bold text-gray-900 text-lg">{player.name}</p>
                <p className="text-sm text-gray-500 mt-1">{player.role}</p>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wide shrink-0 ${getStanceBadge(player.stance)}`}>
                {player.stance}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* D. Sentiment Arc section */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-6">Sentiment Shift</h3>
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="grid grid-cols-3 gap-4 mb-6 relative">
            {/* Arrow connector bg */}
            <div className="absolute top-1/2 left-[16%] right-[16%] h-0.5 bg-gray-100 -translate-y-1/2 -z-10 hidden sm:block"></div>
            
            <div className="text-center bg-white p-2">
              <p className="text-xs uppercase font-bold text-gray-400 mb-2 tracking-wider">Start</p>
              <p className={`font-black text-xl capitalize ${getSentimentTextClass(data.sentiment_arc.start)}`}>
                {data.sentiment_arc.start}
              </p>
            </div>
            <div className="text-center bg-white p-2">
              <p className="text-xs uppercase font-bold text-gray-400 mb-2 tracking-wider">Current</p>
              <p className={`font-black text-xl capitalize ${getSentimentTextClass(data.sentiment_arc.current)}`}>
                {data.sentiment_arc.current}
              </p>
            </div>
            <div className="text-center bg-white p-2">
              <p className="text-xs uppercase font-bold text-gray-400 mb-2 tracking-wider">Trajectory</p>
              <p className={`font-black text-xl capitalize ${getSentimentTextClass(data.sentiment_arc.trajectory)}`}>
                {data.sentiment_arc.trajectory}
              </p>
            </div>
          </div>
          <p className="text-center text-sm text-gray-500 italic px-4">"{data.sentiment_arc.reason}"</p>
        </div>
      </div>

      {/* E. Contrarian View section */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-6">Contrarian Perspective</h3>
        <div>
          <span className="text-amber-500 font-bold text-xs uppercase tracking-wider mb-2 block">The other side of this story</span>
          <blockquote className="border-l-4 border-amber-400 pl-5 py-2 text-gray-700 italic leading-relaxed bg-amber-50/50 rounded-r-lg">
            {data.contrarian_view}
          </blockquote>
        </div>
      </div>

      {/* F. What to Watch section */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-6">Signals to Watch</h3>
        <div className="space-y-3">
          {data.what_to_watch.map((signal, idx) => (
            <div key={idx} className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-4 shadow-sm">
              <div className="text-amber-500 mt-1 text-lg">◎</div>
              <p className="text-gray-800 leading-relaxed">{signal}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
