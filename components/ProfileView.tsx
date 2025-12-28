
import React from 'react';
import { useStore } from '../store';
import { LimbType, SkillType } from '../types';

const SKILL_DESCRIPTIONS: Record<SkillType, string> = {
    mechanics: '提高废料回收产出，解锁车辆维修与改装配方。',
    electronics: '允许制造精密电子设备，如雷达、通讯器。',
    survival: '增加野外搜刮效率，解锁雨水收集、捕猎陷阱。',
    first_aid: '提升医疗物品的生命恢复量与治疗效果。',
    cooking: '解锁高级烹饪配方，食物提供额外的理智恢复。'
};

const SKILL_ICONS: Record<SkillType, string> = {
    mechanics: '🔧',
    electronics: '⚡',
    survival: '⛺',
    first_aid: '🚑',
    cooking: '🍳'
};

const LimbDisplay: React.FC<{ type: LimbType; hp: number; max: number; disabled?: boolean }> = ({ type, hp, max, disabled }) => {
    const pct = (hp / max) * 100;
    
    let colorClass = 'bg-emerald-500';
    let borderColor = 'border-emerald-900';
    let textColor = 'text-emerald-500';
    
    if (disabled) {
        colorClass = 'bg-red-900';
        borderColor = 'border-red-900';
        textColor = 'text-red-600 animate-pulse font-bold';
    } else if (pct < 40) {
        colorClass = 'bg-red-500';
        borderColor = 'border-red-800';
        textColor = 'text-red-500';
    } else if (pct < 75) {
        colorClass = 'bg-amber-500';
        borderColor = 'border-amber-800';
        textColor = 'text-amber-500';
    }

    return (
        <div className={`border bg-black/50 p-2 flex flex-col items-center justify-center gap-1 ${borderColor} transition-all`}>
             <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{type}</div>
             <div className={`text-sm font-bold font-mono ${textColor}`}>
                 {disabled ? 'CRIPPLED' : `${Math.floor(hp)}/${max}`}
             </div>
             <div className="w-full h-1 bg-zinc-800 mt-1">
                 <div className={`h-full ${colorClass} transition-all duration-500`} style={{ width: `${pct}%` }} />
             </div>
        </div>
    );
};

export const ProfileView: React.FC = () => {
    const { player, setViewMode } = useStore();
    const limbs = player.limbs!;

    return (
        <div className="w-full h-full bg-zinc-950 text-zinc-300 font-mono flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setViewMode('DASHBOARD')}
                        className="w-10 h-10 border border-zinc-700 bg-black flex items-center justify-center hover:border-amber-500 hover:text-amber-500 transition-all rounded shadow-md group"
                    >
                        <span className="text-xl pb-1 group-hover:-translate-x-0.5 transition-transform">«</span>
                    </button>
                    <h2 className="text-xl font-bold uppercase text-amber-500 tracking-widest flex items-center gap-2">
                        <span className="text-2xl">🪪</span>
                        <span>人员档案 (PERSONNEL)</span>
                    </h2>
                </div>
                <div className="text-xs text-zinc-500">ID: SURVIVOR_01</div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 scrollable-y">
                <div className="flex flex-col md:flex-row gap-6">
                    
                    {/* LEFT: BODY STATUS */}
                    <div className="md:w-1/3 flex flex-col gap-4">
                        <div className="text-xs text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-1">
                            生理监测 (BIO-MONITOR)
                        </div>
                        
                        {/* Status Overview */}
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            <div className="bg-zinc-900 p-2 border border-zinc-800">
                                <div className="text-[10px] text-zinc-500">SANITY</div>
                                <div className={`text-lg font-bold ${player.sanity < 40 ? 'text-purple-500 animate-pulse' : 'text-zinc-200'}`}>
                                    {Math.floor(player.sanity)}%
                                </div>
                            </div>
                            <div className="bg-zinc-900 p-2 border border-zinc-800">
                                <div className="text-[10px] text-zinc-500">SATURATION</div>
                                <div className={`text-lg font-bold ${player.hunger < 20 ? 'text-red-500' : 'text-zinc-200'}`}>
                                    {Math.floor(player.hunger)}%
                                </div>
                            </div>
                        </div>

                        {/* Limb Grid Layout */}
                        <div className="grid grid-cols-2 gap-2 relative">
                            {/* Head spans 2 cols */}
                            <div className="col-span-2">
                                <LimbDisplay type="HEAD" hp={limbs.HEAD.hp} max={limbs.HEAD.maxHp} disabled={limbs.HEAD.isCrippled} />
                            </div>
                            
                            {/* Arms and Torso Arrangement */}
                            <LimbDisplay type="ARMS" hp={limbs.ARMS.hp} max={limbs.ARMS.maxHp} disabled={limbs.ARMS.isCrippled} />
                            <LimbDisplay type="TORSO" hp={limbs.TORSO.hp} max={limbs.TORSO.maxHp} disabled={limbs.TORSO.isCrippled} />
                            
                            {/* Legs spans 2 cols */}
                            <div className="col-span-2">
                                <LimbDisplay type="LEGS" hp={limbs.LEGS.hp} max={limbs.LEGS.maxHp} disabled={limbs.LEGS.isCrippled} />
                            </div>
                        </div>

                        {player.posture === 'STUNNED' && (
                            <div className="bg-red-900/20 border border-red-500 text-red-500 text-center py-2 animate-pulse font-bold">
                                ⚠ 状态异常: 眩晕 (STUNNED)
                            </div>
                        )}
                    </div>

                    {/* RIGHT: SKILLS */}
                    <div className="flex-1 flex flex-col gap-4">
                        <div className="text-xs text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-1">
                            技能熟练度 (PROFICIENCY)
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            {(Object.keys(player.skills) as SkillType[]).map(skill => {
                                const level = player.skills[skill];
                                return (
                                    <div key={skill} className="bg-zinc-900/30 border border-zinc-800 p-3 hover:bg-zinc-900 transition-colors group">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">{SKILL_ICONS[skill]}</span>
                                                <span className="text-sm font-bold text-zinc-300 uppercase">{skill.replace('_', ' ')}</span>
                                            </div>
                                            <div className="text-amber-500 font-bold font-mono text-lg">Lv.{level}</div>
                                        </div>
                                        
                                        {/* Progress Bar Visual (Static for level representation) */}
                                        <div className="flex gap-1 mb-2">
                                            {[...Array(10)].map((_, i) => (
                                                <div 
                                                    key={i} 
                                                    className={`h-1.5 flex-1 rounded-sm ${i < level ? 'bg-amber-600' : 'bg-zinc-800'}`}
                                                />
                                            ))}
                                        </div>

                                        <div className="text-[10px] text-zinc-500 italic">
                                            {SKILL_DESCRIPTIONS[skill]}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
