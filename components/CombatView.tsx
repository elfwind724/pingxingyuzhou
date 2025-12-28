
import React, { useRef, useEffect } from 'react';
import { useStore } from '../store';
import { COMBAT_MOVES } from '../utils/combatMechanics';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { LimbType } from '../types';

export const CombatView: React.FC = () => {
    const { combat, player, playerCombatAction } = useStore();
    const logEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [combat.logs]);

    if (!combat.enemy) return <div>NO ENEMY</div>;

    const isVehicle = combat.isVehicleCombat;
    const enemyMax = isVehicle ? 200 : combat.enemy.maxHp;
    const enemyCurrent = isVehicle ? (combat.enemy.vehicleIntegrity || 0) : combat.enemy.hp;
    const enemyPct = Math.max(0, (enemyCurrent / enemyMax) * 100);

    return (
        <div className="w-full h-full bg-black text-green-500 font-mono flex flex-col p-3 relative overflow-hidden">
            {/* CRT Overlay Effect */}
            <div className="absolute inset-0 pointer-events-none z-50 bg-[radial-gradient(circle_at_center,_transparent_50%,_rgba(0,0,0,0.6)_100%)]" />
            
            {/* HEADER: ENEMY STATUS */}
            <div className="border-2 border-green-800 bg-green-900/10 p-5 mb-3">
                <div className="flex justify-between items-baseline mb-3">
                    <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-widest text-red-500 animate-pulse">
                        {isVehicle ? `CHASE: ${combat.enemy.vehicleName}` : combat.enemy.name}
                    </h2>
                    <span className="text-xs font-bold bg-red-900/50 px-3 py-1 rounded text-red-200 border border-red-700">
                        {combat.biome} BIOME
                    </span>
                </div>
                
                {/* Health Bar */}
                <div className="w-full h-6 bg-green-900/50 border-2 border-green-700 relative mb-2">
                    <div 
                        className="h-full bg-green-600 transition-all duration-300" 
                        style={{ width: `${enemyPct}%` }}
                    />
                </div>

                <div className="flex gap-6 mt-3 text-xs font-bold text-green-600 justify-between">
                    <div>INTENT: <span className="text-green-400">{combat.enemy.intent}</span></div>
                    <div>POSTURE: <span className="text-green-400">{combat.enemy.posture}</span></div>
                </div>
            </div>

            {/* CHASE TRACK UI (Vehicle Mode Only) */}
            {isVehicle && (
                <div className="mb-3 border-2 border-amber-900/50 p-3 bg-amber-900/10">
                    <div className="text-xs font-bold text-amber-600 mb-2 text-center">RELATIVE DISTANCE ZONE</div>
                    <div className="flex justify-between items-center gap-2">
                        {[0, 1, 2, 3, 4].map(zone => {
                            const isActive = combat.chaseZone === zone;
                            return (
                                <div 
                                    key={zone} 
                                    className={`h-4 flex-1 transition-all duration-300 
                                        ${isActive ? 'bg-amber-500 scale-y-125 shadow-[0_0_15px_orange] border border-amber-300' : 'bg-zinc-800 border border-zinc-700'}
                                    `}
                                />
                            );
                        })}
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-zinc-500 mt-2 px-1 uppercase">
                        <span>ZERO (RAM)</span>
                        <span>ESCAPE</span>
                    </div>
                </div>
            )}

            {/* MAIN: LOGS (THE BATTLEFIELD) */}
            <div className="flex-1 border-2 border-green-900 p-4 overflow-y-auto font-mono text-base space-y-3 bg-black scrollable-y shadow-inner relative">
                {combat.logs.map(log => (
                    <div key={log.id} className="opacity-90 border-l-2 border-transparent hover:border-green-600 pl-2 transition-colors leading-snug">
                        <span className="text-zinc-600 mr-3 text-xs font-bold">{log.timestamp.split(' ')[0]}</span>
                        <span style={log.style ? { cssText: log.style } as any : {}} dangerouslySetInnerHTML={{__html: log.content}} />
                    </div>
                ))}
                <div ref={logEndRef} />
                
                {/* Status Overlay (Stunned) */}
                {player.posture === 'STUNNED' && (
                    <div className="absolute inset-0 bg-red-900/30 flex items-center justify-center pointer-events-none">
                        <div className="text-4xl font-black text-red-500 animate-pulse border-8 border-red-500 p-6 transform rotate-12 bg-black">
                            STUNNED
                        </div>
                    </div>
                )}
            </div>

            {/* PLAYER STATUS DASHBOARD */}
            <div className="grid grid-cols-2 gap-4 mt-3 border-t-2 border-green-900 pt-3">
                {/* Left: Limbs */}
                <div className="text-xs font-bold grid grid-cols-2 gap-2 border-r-2 border-green-900/50 pr-2">
                     {player.limbs && (Object.keys(player.limbs) as LimbType[]).map(limb => {
                         const l = player.limbs![limb];
                         const pct = (l.hp / l.maxHp) * 100;
                         const color = l.isCrippled ? 'text-red-500 font-black animate-pulse' : pct < 50 ? 'text-yellow-500' : 'text-green-600';
                         return (
                             <div key={limb} className="flex justify-between items-center bg-green-900/10 px-2 py-1">
                                 <span className={color}>{limb}</span>
                                 <span>{Math.floor(l.hp)}/{l.maxHp}</span>
                             </div>
                         );
                     })}
                </div>
                
                {/* Right: Actions */}
                <div className="flex flex-col">
                     <div className="flex justify-between text-sm font-bold mb-2 px-1">
                        <span>AP: <span className="text-white">{Math.floor(player.ap)}</span></span>
                        <span>POS: <span className="text-white">{player.posture}</span></span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 flex-1 max-h-32 overflow-y-auto">
                        {Object.values(COMBAT_MOVES).map(move => {
                            const canAfford = player.ap >= move.apCost;
                            
                            if (isVehicle && !move.requiresVehicle) return null; 
                            if (!isVehicle && move.requiresVehicle) return null; 

                            return (
                                <button
                                    key={move.id}
                                    disabled={!canAfford || combat.turn !== 'PLAYER'}
                                    onClick={() => playerCombatAction(move.id)}
                                    className={`border-2 p-2 text-left transition-all relative overflow-hidden group flex flex-col justify-center min-h-[50px]
                                        ${canAfford && combat.turn === 'PLAYER'
                                            ? 'border-green-600 hover:bg-green-900/30 active:bg-green-500 active:text-black cursor-pointer' 
                                            : 'border-green-900 text-green-900 cursor-not-allowed opacity-50 bg-black'}
                                    `}
                                >
                                    <div className="flex justify-between items-center w-full">
                                        <span className="font-bold text-xs">{move.name}</span>
                                        <span className="text-[10px] font-bold">{move.apCost} AP</span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
