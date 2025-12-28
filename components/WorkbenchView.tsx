
import React, { useState } from 'react';
import { useStore } from '../store';
import { RECIPE_DB } from '../data/recipes';
import { canCraft } from '../utils/craftingMechanics';
import { ITEMS_DB } from '../data/content';
import { PART_DATABASE } from '../data/registry';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';

export const WorkbenchView: React.FC = () => {
    const { inventory, player, vehicle, craftItem, salvageItem, craftingQueue, cancelCrafting, setViewMode } = useStore();
    const [tab, setTab] = useState<'CRAFT' | 'SALVAGE'>('CRAFT');
    const [category, setCategory] = useState<'ALL' | 'SURVIVAL' | 'MECHANICS' | 'COOKING' | 'ELECTRONICS'>('ALL');

    const hasWorkbench = vehicle.interior.some(p => p.id === 'part_workbench_basic');
    const currentTier = hasWorkbench ? 1 : 0;

    const filteredRecipes = RECIPE_DB.filter(r => {
        if (category === 'ALL') return true;
        return r.category.toUpperCase() === category;
    });

    return (
        <div className="w-full h-full bg-zinc-950 flex flex-col font-mono text-zinc-300">
            {/* Header */}
            <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setViewMode('DASHBOARD')}
                        className="w-10 h-10 border border-zinc-700 bg-black flex items-center justify-center hover:border-amber-500 hover:text-amber-500 transition-all rounded shadow-md group"
                    >
                        <span className="text-xl pb-1 group-hover:-translate-x-0.5 transition-transform">«</span>
                    </button>
                    <h2 className="text-2xl font-bold uppercase text-amber-500 tracking-widest">
                        制造台 (WORKBENCH) <span className="text-sm text-zinc-500 ml-2">TIER {currentTier}</span>
                    </h2>
                </div>
                <div className="flex gap-2 text-xs font-bold flex-wrap justify-end">
                    <span className="bg-zinc-800 px-3 py-1 rounded">机械 Lv.{player.skills.mechanics}</span>
                    <span className="bg-zinc-800 px-3 py-1 rounded">电子 Lv.{player.skills.electronics}</span>
                    <span className="bg-zinc-800 px-3 py-1 rounded">生存 Lv.{player.skills.survival}</span>
                    <span className="bg-zinc-800 px-3 py-1 rounded">烹饪 Lv.{player.skills.cooking}</span>
                </div>
            </div>

            {/* Queue Display (Sticky) */}
            {craftingQueue.length > 0 && (
                <div className="bg-zinc-900/50 border-b border-zinc-800 p-3 shrink-0">
                    <div className="text-xs font-bold text-amber-600 mb-2 uppercase tracking-widest">作业队列 (Active Jobs)</div>
                    <div className="flex flex-col gap-2">
                        {craftingQueue.map(job => (
                            <div key={job.id} className="flex items-center gap-3 text-sm bg-black p-2 border border-zinc-700">
                                <div className="w-6 h-6 border border-zinc-600 bg-zinc-800 flex items-center justify-center animate-spin text-lg">
                                    ⚙️
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between mb-1 font-bold">
                                        <span>{job.recipeName}</span>
                                        <span>{Math.floor(job.progress * 100)}%</span>
                                    </div>
                                    <div className="h-2 bg-zinc-800 w-full">
                                        <div className="h-full bg-amber-500 transition-all duration-100" style={{ width: `${job.progress * 100}%` }} />
                                    </div>
                                </div>
                                <button 
                                    onClick={() => cancelCrafting(job.id)}
                                    className="text-xs font-bold text-red-500 hover:text-red-400 px-3 py-1 border-l border-zinc-700"
                                >
                                    ABORT
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Mode Tabs */}
            <div className="flex border-b border-zinc-800 shrink-0">
                <button 
                    onClick={() => { setTab('CRAFT'); hapticEngine.trigger(HAPTIC_PATTERNS.CLICK); }}
                    className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-colors ${tab === 'CRAFT' ? 'bg-amber-900/20 text-amber-500 border-b-4 border-amber-500' : 'text-zinc-500 hover:bg-zinc-900'}`}
                >
                    合成 (Synthesize)
                </button>
                <button 
                    onClick={() => { setTab('SALVAGE'); hapticEngine.trigger(HAPTIC_PATTERNS.CLICK); }}
                    className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-colors ${tab === 'SALVAGE' ? 'bg-red-900/20 text-red-500 border-b-4 border-red-500' : 'text-zinc-500 hover:bg-zinc-900'}`}
                >
                    拆解 (Deconstruct)
                </button>
            </div>

            {/* Sub-Category Tabs (Only for Craft) */}
            {tab === 'CRAFT' && (
                <div className="flex overflow-x-auto border-b border-zinc-800 shrink-0 hide-scrollbar bg-black/40">
                    {['ALL', 'SURVIVAL', 'MECHANICS', 'COOKING', 'ELECTRONICS'].map(cat => (
                        <button
                            key={cat}
                            onClick={() => setCategory(cat as any)}
                            className={`px-5 py-3 text-xs font-bold font-mono whitespace-nowrap transition-colors
                                ${category === cat ? 'text-zinc-100 bg-zinc-800' : 'text-zinc-500 hover:text-zinc-300'}
                            `}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 scrollable-y">
                {tab === 'CRAFT' && (
                    <div className="flex flex-col gap-6">
                        {filteredRecipes.map(recipe => {
                            const validation = canCraft(recipe, player, inventory, vehicle);
                            
                            return (
                                <div key={recipe.id} className={`border-2 p-4 flex flex-col gap-3 transition-all ${validation.possible ? 'border-zinc-700 bg-zinc-900/50' : 'border-zinc-800 bg-black opacity-60'}`}>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <div className="font-bold text-base md:text-lg text-zinc-100">{recipe.name}</div>
                                                <span className="text-[10px] font-bold px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded uppercase">{recipe.category}</span>
                                            </div>
                                            <div className="text-xs text-zinc-400 italic mt-2 leading-relaxed">{recipe.description}</div>
                                        </div>
                                        {validation.possible ? (
                                            <button 
                                                onClick={() => craftItem(recipe.id)}
                                                className="bg-amber-700 hover:bg-amber-600 text-white px-5 py-2 text-sm font-bold rounded shadow active:scale-95 transition-transform flex flex-col items-center"
                                            >
                                                <span>制造</span>
                                                <span className="text-[10px] opacity-80">~{Math.ceil(Math.max(3, recipe.timeCostMinutes * 0.2))}s</span>
                                            </button>
                                        ) : (
                                            <div className="text-[10px] font-bold text-red-500 border border-red-900/50 px-3 py-2 rounded bg-red-900/10">
                                                {validation.reason}
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Ingredients - Vertical List with Larger Font */}
                                    <div className="flex flex-col gap-2 mt-2 bg-black/60 p-3 rounded border border-zinc-800">
                                        <div className="text-[10px] text-zinc-500 uppercase font-bold mb-1">所需材料 (REQUIRED)</div>
                                        {recipe.ingredients.map((ing, idx) => {
                                            const def = ITEMS_DB[ing.itemId] || PART_DATABASE[ing.itemId];
                                            const totalQty = inventory
                                                .filter(i => i.id === ing.itemId)
                                                .reduce((sum, i) => sum + (i.quantity || 1), 0);
                                            const hasEnough = totalQty >= ing.count;

                                            return (
                                                <div key={idx} className="flex justify-between items-center text-sm md:text-base border-b border-zinc-800/50 last:border-0 pb-2 last:pb-0">
                                                    <div className="flex items-center gap-3">
                                                        {/* Status Dot */}
                                                        <div className={`w-2 h-2 rounded-full shadow-sm ${hasEnough ? 'bg-green-500 shadow-[0_0_5px_lime]' : 'bg-red-600 animate-pulse'}`} />
                                                        <span className="text-zinc-300 font-medium">{def?.name || ing.itemId}</span>
                                                    </div>
                                                    <span className={`font-mono font-bold whitespace-nowrap ml-4 ${hasEnough ? 'text-green-500' : 'text-red-500'}`}>
                                                        {totalQty} / {ing.count}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                        
                                        {/* Energy Cost */}
                                        {recipe.energyCost && (
                                            <div className="flex justify-between items-center text-sm border-t border-zinc-700 pt-2 mt-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-yellow-500 font-bold">⚡ 电力消耗</span>
                                                </div>
                                                <span className={`font-mono font-bold whitespace-nowrap ml-4 ${vehicle.resources.battery.current >= recipe.energyCost ? 'text-green-500' : 'text-red-500'}`}>
                                                    {recipe.energyCost}V
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        {filteredRecipes.length === 0 && <div className="text-center text-zinc-600 mt-10">该分类下没有配方</div>}
                    </div>
                )}

                {tab === 'SALVAGE' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {inventory.length === 0 && <div className="text-zinc-600 text-center py-10 col-span-full">背包为空。</div>}
                        
                        {inventory.map((item) => {
                            const def = ITEMS_DB[item.id] || PART_DATABASE[item.id];
                            const canSalvage = def && def.materials;

                            return (
                                <div key={item.instanceId} className="border border-zinc-800 bg-zinc-900/30 p-3 flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 ${item.visual_color} rounded-sm shadow-inner`} />
                                        <div>
                                            <div className="text-sm font-bold text-zinc-200">{item.name}</div>
                                            <div className="text-[10px] text-zinc-500">耐久: {(item.integrity * 100).toFixed(0)}%</div>
                                        </div>
                                    </div>
                                    
                                    {canSalvage ? (
                                        <button 
                                            onClick={() => salvageItem(item.instanceId)}
                                            className="px-4 py-2 bg-zinc-800 hover:bg-red-900/50 text-zinc-300 hover:text-red-400 text-xs font-bold border border-zinc-600 transition-colors"
                                        >
                                            拆解
                                        </button>
                                    ) : (
                                        <span className="text-xs text-zinc-700 italic px-2">不可拆解</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
