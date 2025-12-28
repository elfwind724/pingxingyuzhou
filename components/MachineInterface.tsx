import React from 'react';
import { useStore } from '../store';
import { GridItem } from '../types';

interface MachineInterfaceProps {
    item: GridItem;
    onClose: () => void;
}

export const MachineInterface: React.FC<MachineInterfaceProps> = ({ item, onClose }) => {
    const { toggleMachine, collectMachine, feedMachine } = useStore();
    const machine = item.machine;

    if (!machine) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-zinc-800 bg-zinc-950 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">{item.id.includes('furnace') ? '🔥' : '💧'}</span>
                        <div>
                            <div className="text-sm font-bold text-zinc-200">{item.name}</div>
                            <div className="text-[10px] text-zinc-500 font-mono uppercase">
                                STATUS: <span className={machine.isOn ? 'text-green-500' : 'text-red-500'}>{machine.isOn ? 'ONLINE' : 'OFFLINE'}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-zinc-500 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="p-4 space-y-4">

                    {/* Fuel Gauge */}
                    <div className="space-y-1">
                        <div className="flex justify-between text-xs text-zinc-400">
                            <span>FUEL LEVEL</span>
                            <span>{Math.round(machine.fuel)} / {machine.maxFuel}</span>
                        </div>
                        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-orange-500 transition-all duration-300"
                                style={{ width: `${(machine.fuel / machine.maxFuel) * 100}%` }}
                            />
                        </div>
                        <button
                            // Simplified: Just calling generic feed for now, ideally shows inventory picker
                            onClick={() => feedMachine(item.instanceId, 'resource_fuel_10')}
                            className="w-full mt-2 py-2 text-xs font-mono border border-zinc-700 hover:border-orange-500 hover:bg-orange-900/20 text-zinc-400 hover:text-orange-400 transition-colors rounded"
                        >
                            ➕ ADD FUEL (Fuel Can)
                        </button>
                    </div>

                    {/* Progress */}
                    {machine.isOn && (
                        <div className="space-y-1">
                            <div className="flex justify-between text-xs text-zinc-400">
                                <span>PROCESSING</span>
                                <span>{Math.round(machine.progress * 100)}%</span>
                            </div>
                            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-green-500 transition-all duration-100 animate-pulse"
                                    style={{ width: `${machine.progress * 100}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Output */}
                    <div className="bg-black/40 rounded p-3 border border-zinc-800 min-h-[80px] flex items-center justify-center">
                        {machine.outputBuffer.length > 0 ? (
                            <div className="w-full">
                                <div className="text-[10px] text-zinc-500 mb-2 uppercase text-center w-full">Output Ready</div>
                                <div className="flex justify-center gap-2">
                                    {machine.outputBuffer.map((out, idx) => (
                                        <div key={idx} className="w-12 h-12 bg-zinc-800 border border-green-900 rounded flex flex-col items-center justify-center relative group">
                                            <span className="text-xl">📦</span>
                                            <span className="absolute bottom-0 right-1 text-[10px] font-bold text-white">{out.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => collectMachine(item.instanceId)}
                                    className="mt-3 w-full py-2 bg-green-900/30 border border-green-800 text-green-400 text-xs hover:bg-green-800/40 transition-colors rounded font-bold"
                                >
                                    COLLECT ALL
                                </button>
                            </div>
                        ) : (
                            <div className="text-xs text-zinc-600 italic">No output...</div>
                        )}
                    </div>

                </div>

                {/* Footer Controls */}
                <div className="p-4 border-t border-zinc-800 bg-zinc-950">
                    <button
                        onClick={() => toggleMachine(item.instanceId)}
                        className={`w-full py-3 font-mono text-sm font-bold border rounded transition-all
                            ${machine.isOn
                                ? 'border-red-900 text-red-500 hover:bg-red-900/20 shadow-[0_0_15px_rgba(220,38,38,0.2)]'
                                : 'border-green-900 text-green-500 hover:bg-green-900/20 shadow-[0_0_15px_rgba(22,163,74,0.2)]'
                            }
                        `}
                    >
                        {machine.isOn ? '🛑 EMERGENCY STOP' : '⚡ POWER ON'}
                    </button>
                </div>
            </div>
        </div>
    );
};
