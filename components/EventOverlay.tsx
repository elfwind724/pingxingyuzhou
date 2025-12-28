
import React from 'react';
import { useStore } from '../store';

export const EventOverlay: React.FC = () => {
    const { activeEvent, resolveEvent, wasAutoSleep } = useStore();

    if (!activeEvent) return null;

    const isDream = activeEvent.type === 'DREAM';

    return (
        <div className={`absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300
        ${isDream ? 'bg-purple-950/80 backdrop-blur-md' : 'bg-black/80'}
    `}>
            <div className={`max-w-2xl w-full border-2 shadow-2xl p-1 relative overflow-hidden flex flex-col max-h-[90vh]
          ${isDream ? 'bg-black border-purple-500/50 shadow-[0_0_40px_rgba(147,51,234,0.4)]' : 'bg-zinc-950 border-zinc-600'}
      `}>
                {/* Decorative Hazard Stripes or Ethereal Glow */}
                {isDream ? (
                    <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 w-full mb-1 shrink-0 animate-pulse" />
                ) : (
                    <div className="h-2 bg-amber-600/50 w-full mb-1 striped-bg shrink-0" />
                )}

                {/* Image Area */}
                <div className="w-full aspect-video bg-black relative border-b-2 border-zinc-800 shrink-0 overflow-hidden">
                    {activeEvent.imageUrl ? (
                        <img
                            src={activeEvent.imageUrl}
                            alt="Event Visualization"
                            className={`w-full h-full object-cover animate-in fade-in duration-1000 ${isDream ? 'opacity-80 scale-110 transition-transform duration-[20s] hover:scale-100' : ''}`}
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-zinc-600 font-mono text-sm animate-pulse">
                            {isDream ? '[构建潜意识影像...]' : '[正在接收视觉信号...]'}
                        </div>
                    )}

                    {wasAutoSleep && (
                        <div className="absolute top-4 left-4 bg-red-900/90 text-red-100 border border-red-500 px-4 py-2 text-sm font-bold font-mono animate-pulse shadow-lg backdrop-blur">
                            ⚠ 系统托管中 (AUTO-PROTOCOL)
                        </div>
                    )}

                    <div className={`absolute inset-0 pointer-events-none ${isDream ? 'bg-purple-900/20 mix-blend-overlay' : 'bg-gradient-to-t from-zinc-900 via-transparent to-transparent opacity-90'}`} />
                </div>

                <div className="p-8 flex flex-col gap-8 overflow-y-auto relative bg-zinc-950">
                    {isDream && <div className="absolute top-0 right-0 p-4 text-[120px] text-purple-900/10 font-[Cinzel] pointer-events-none select-none leading-none">DREAM</div>}

                    <div className="flex justify-between items-start z-10">
                        <div>
                            <span className={`text-sm font-bold font-mono uppercase tracking-widest border px-3 py-1 rounded
                        ${isDream ? 'text-purple-400 border-purple-500/30 bg-purple-900/20' : 'text-amber-500 border-amber-500/30'}
                    `}>
                                {activeEvent.type === 'HAZARD' && '危险警告'}
                                {activeEvent.type === 'OPPORTUNITY' && '机遇发现'}
                                {activeEvent.type === 'MYSTERY' && '未知信号'}
                                {activeEvent.type === 'WEATHER' && '气象预警'}
                                {activeEvent.type === 'TRADE' && '交易请求'}
                                {activeEvent.type === 'SCAVENGE' && '资源搜寻'}
                                {activeEvent.type === 'DREAM' && '潜意识链接'}
                                {activeEvent.type === 'LIFE' && '旅途见闻'}
                                {!['HAZARD', 'OPPORTUNITY', 'MYSTERY', 'WEATHER', 'TRADE', 'SCAVENGE', 'DREAM', 'LIFE'].includes(activeEvent.type) && activeEvent.type}
                            </span>
                            <h2 className={`text-4xl md:text-5xl font-[Cinzel] mt-4 leading-tight font-bold ${isDream ? 'text-purple-100 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]' : 'text-zinc-100'}`}>
                                {activeEvent.title}
                            </h2>
                        </div>
                    </div>

                    <p className={`narrative-font text-xl leading-loose border-l-4 pl-6 italic z-10
                ${isDream ? 'text-purple-200 border-purple-500/50' : 'text-zinc-300 border-zinc-700'}
            `}>
                        {activeEvent.description}
                    </p>

                    <div className="flex flex-col gap-4 mt-4 pb-4 z-10">
                        {activeEvent.choices.map((choice) => (
                            <button
                                key={choice.id}
                                onClick={() => resolveEvent(choice)}
                                disabled={wasAutoSleep}
                                className={`group relative px-8 py-6 border-2 text-left transition-all overflow-hidden shadow-lg
                            ${isDream
                                        ? 'bg-purple-950/30 border-purple-800 hover:border-purple-400 hover:bg-purple-900/50'
                                        : 'bg-black border-zinc-700 hover:border-amber-500 hover:bg-zinc-900'}
                            ${wasAutoSleep ? 'cursor-wait opacity-70' : ''}
                        `}
                            >
                                <div className={`absolute inset-0 translate-y-full transition-transform duration-300 ease-out
                            ${isDream ? 'bg-purple-800/20 group-hover:translate-y-0' : 'bg-zinc-800 group-hover:translate-y-0'}
                        `} />
                                <span className={`relative z-10 font-mono text-base md:text-lg font-bold tracking-wider flex justify-between items-center
                            ${isDream ? 'text-purple-300 group-hover:text-white' : 'text-zinc-400 group-hover:text-amber-500'}
                        `}>
                                    <span>{choice.text}</span>
                                    {wasAutoSleep && <span className="animate-pulse text-sm">PROCESSING...</span>}
                                </span>
                                {choice.description && (
                                    <span className="relative z-10 block text-xs md:text-sm text-zinc-600 mt-1 group-hover:text-zinc-400 transition-colors">
                                        {choice.description.substring(0, 30)}...
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className={`h-2 w-full mt-1 shrink-0 ${isDream ? 'bg-purple-900' : 'bg-zinc-800'}`} />
            </div>
        </div>
    );
};
