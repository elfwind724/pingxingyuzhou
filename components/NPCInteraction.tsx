
import React, { useMemo } from 'react';
import { useStore } from '../store';
import { NPC_DB, ITEMS_DB } from '../data/content';
import { PART_DATABASE } from '../data/registry';

export const NPCInteraction: React.FC = () => {
    const { activeNpcId, endInteraction, tradeItem, inventory, activeNpcChat, chatWithNPC } = useStore();
    const npc = activeNpcId ? NPC_DB[activeNpcId] : null;

    // Calculate player's "Money" (Scrap Metal)
    const playerScrapCount = useMemo(() => {
        return inventory.filter(i => i.id === 'mat_scrap_metal').length;
    }, [inventory]);

    if (!npc) return <div className="p-10 text-center">NPC NOT FOUND</div>;

    const randomGreeting = useMemo(() => {
        return npc.dialogue[Math.floor(Math.random() * npc.dialogue.length)];
    }, [npc]);

    return (
        <div className="w-full h-full bg-black text-zinc-300 font-mono flex flex-col animate-in fade-in zoom-in duration-300">
            {/* Header */}
            <div className={`p-4 border-b border-zinc-800 ${npc.visual_color} bg-opacity-20 flex justify-between items-center shrink-0`}>
                <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full border-2 border-white/20 ${npc.visual_color} flex items-center justify-center text-xl`}>
                        {npc.name[0]}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">{npc.name}</h2>
                        <div className="text-xs text-zinc-400 uppercase tracking-widest">{npc.role}</div>
                    </div>
                </div>
                <button
                    onClick={endInteraction}
                    className="px-4 py-2 border border-zinc-600 hover:border-zinc-300 text-xs uppercase"
                >
                    离开 (LEAVE)
                </button>
            </div>

            {/* Main Content Split */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

                {/* Left: Chat Interface */}
                <div className="md:w-1/3 border-r border-zinc-800 p-4 flex flex-col bg-zinc-900/50">
                    <div className="flex-1 overflow-y-auto space-y-3 mb-4 scrollable-y pr-2">
                        {/* Initial Greeting */}
                        <div className="flex flex-col gap-1 items-start">
                            <span className="text-[10px] text-zinc-500 font-bold">{npc.name}</span>
                            <div className="bg-zinc-800/80 p-3 rounded-tr-lg rounded-br-lg rounded-bl-lg text-sm text-zinc-200 border-l-2 border-amber-500">
                                {randomGreeting}
                            </div>
                        </div>

                        {/* Chat History */}
                        {activeNpcChat.map((msg, idx) => (
                            <div key={idx} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <span className="text-[10px] text-zinc-500 font-bold">{msg.role === 'user' ? 'YOU' : npc.name}</span>
                                <div className={`p-3 text-sm max-w-[90%] rounded-lg shadow-sm
                                    ${msg.role === 'user'
                                        ? 'bg-amber-900/40 text-amber-100 rounded-tr-none border border-amber-900/50'
                                        : 'bg-zinc-800/80 text-zinc-200 rounded-tl-none border border-zinc-700'
                                    }
                                `}>
                                    {msg.content === '...' ? <span className="animate-pulse">...</span> : msg.content}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Chat Controls */}
                    <div className="mt-auto flex flex-col gap-2">
                        <div className="text-[10px] text-zinc-600 uppercase mb-1">对话选项 (TOPICS)</div>
                        <div className="grid grid-cols-2 gap-2">
                            {['Who are you?', 'Any rumors?', 'Weather?', 'Trade?'].map(topic => (
                                <button
                                    key={topic}
                                    onClick={() => chatWithNPC(topic)}
                                    className="p-2 bg-black border border-zinc-700 text-xs text-zinc-400 hover:border-amber-500 hover:text-amber-500 transition-colors text-left"
                                >
                                    {topic === 'Trade?' ? '🛒 讨论交易' :
                                        topic === 'Weather?' ? '🌤 询问天气' :
                                            topic === 'Any rumors?' ? '💬 打听传闻' : '👤 询问身份'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Trade Interface */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex text-xs border-b border-zinc-800 bg-black">
                        <div className="flex-1 p-2 text-center text-zinc-500 uppercase tracking-widest">
                            商店库存 (STOCK)
                        </div>
                        <div className="w-[1px] bg-zinc-800"></div>
                        <div className="flex-1 p-2 text-center text-zinc-500 uppercase tracking-widest">
                            你的背包 (SELL)
                        </div>
                    </div>

                    <div className="flex-1 flex overflow-hidden">
                        {/* BUY COLUMN */}
                        <div className="flex-1 overflow-y-auto p-2 space-y-2 border-r border-zinc-800 scrollable-y">
                            {npc.inventory.map(itemId => {
                                const item = ITEMS_DB[itemId] || PART_DATABASE[itemId];
                                if (!item) return null;
                                const canAfford = playerScrapCount >= (item.price || 9999);

                                return (
                                    <button
                                        key={itemId}
                                        disabled={!canAfford}
                                        onClick={() => tradeItem(itemId, 'BUY')}
                                        className={`w-full text-left p-2 border flex justify-between items-center group transition-all
                                            ${canAfford
                                                ? 'border-zinc-800 bg-zinc-900/30 hover:border-amber-500 hover:bg-amber-900/10'
                                                : 'border-zinc-800 opacity-40 cursor-not-allowed bg-black'}
                                        `}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className={`w-8 h-8 ${item.visual_color} rounded-sm`} />
                                            <div>
                                                <div className="text-xs font-bold text-zinc-300 group-hover:text-amber-400">{item.name}</div>
                                                <div className="text-[9px] text-zinc-500">{item.type}</div>
                                            </div>
                                        </div>
                                        <div className={`text-xs font-mono font-bold ${canAfford ? 'text-amber-600' : 'text-red-800'}`}>
                                            {item.price} 🪙
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* SELL COLUMN */}
                        <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollable-y bg-zinc-900/20">
                            {inventory.length === 0 && (
                                <div className="text-center text-[10px] text-zinc-600 mt-10">背包为空</div>
                            )}
                            {inventory.map(item => {
                                const def = ITEMS_DB[item.id] || PART_DATABASE[item.id];
                                if (!def || !def.price) return null; // Can't sell worthless items?
                                if (item.id === 'mat_scrap_metal') return null; // Don't sell money

                                return (
                                    <button
                                        key={item.instanceId}
                                        onClick={() => tradeItem(item.id, 'SELL')}
                                        className="w-full text-left p-2 border border-zinc-800 bg-black hover:bg-zinc-800 flex justify-between items-center group transition-all"
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className={`w-8 h-8 ${item.visual_color} rounded-sm opacity-80`} />
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-zinc-400 group-hover:text-zinc-200 truncate">{item.name}</div>
                                                <div className="text-[9px] text-zinc-600">耐久: {(item.integrity * 100).toFixed(0)}%</div>
                                            </div>
                                        </div>
                                        <div className="text-xs font-mono text-green-700 font-bold">
                                            +{def.price} 🪙
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
