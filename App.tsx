
import React, { useEffect, useRef, useState } from 'react';
import { useStore } from './store';
import { VisualEngine } from './components/VisualEngine';
import { EventOverlay } from './components/EventOverlay';
import { Logs } from './components/Logs';
import { GridSystem } from './components/GridSystem';
import { MapView } from './components/MapView';
import { LocationView } from './components/LocationView';
import { CombatView } from './components/CombatView';
import { WorkbenchView } from './components/WorkbenchView';
import { ProfileView } from './components/ProfileView';
import { MiniRadar } from './components/MiniRadar';
import { NPCInteraction } from './components/NPCInteraction';
import { SettingsModal } from './components/SettingsModal';
import { audioEngine } from './services/audioService';
import { hapticEngine, HAPTIC_PATTERNS } from './services/hapticService';
import { WEATHER_MAP } from './constants';
import { formatDistance } from './utils/geoPhysics';

const VolumeControl = ({ value, onChange, energy }: { value: number, onChange: (v: number) => void, energy: number }) => {
    return (
        <div className="flex flex-col gap-1 w-20">
            <div className="flex justify-between text-[8px] font-mono text-zinc-500">
                <span>VOL</span>
                <span>{(value * 100).toFixed(0)}%</span>
            </div>
            <div className="relative h-1 bg-zinc-800 rounded overflow-hidden group cursor-pointer">
                <div className="absolute inset-0 bg-amber-600 transition-all" style={{ width: `${value * 100}%` }} />
                {/* Visualizer blip */}
                <div className="absolute top-0 bottom-0 bg-white/50 w-0.5 transition-all" style={{ left: `${value * 100}%`, transform: `scaleY(${1 + energy * 2})` }} />
                <input
                    type="range" min={0} max={1} step={0.01} value={value}
                    onChange={(e) => onChange(parseFloat(e.target.value))}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                />
            </div>
        </div>
    );
};

const CampMenu: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { performCampAction, triggerSleep, scavengeRoadside, player } = useStore();

    return (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 w-64 bg-black/90 border-2 border-zinc-700 p-4 rounded shadow-2xl backdrop-blur animate-in slide-in-from-bottom-10 fade-in z-50">
            <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 flex justify-between items-center">
                <span>CAMP ACTIONS</span>
                <button onClick={onClose} className="text-red-500 hover:text-red-300">✖</button>
            </div>
            <div className="flex flex-col gap-2">
                <button onClick={() => { performCampAction('WRITE_DIARY'); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded text-sm text-zinc-300 transition-colors">
                    <span>✍️</span> 写日记 (Journal)
                </button>
                <button onClick={() => { performCampAction('SKETCH'); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded text-sm text-zinc-300 transition-colors">
                    <span>🎨</span> 废墟速写 (Sketch)
                </button>
                <button onClick={() => { performCampAction('COMPOSE_SONG'); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded text-sm text-zinc-300 transition-colors">
                    <span>🎸</span> 弹唱 (Sing)
                </button>
                <button onClick={() => { performCampAction('REMEMBER'); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded text-sm text-zinc-300 transition-colors">
                    <span>💭</span> 回忆往事 (Recall)
                </button>
                <div className="h-[1px] bg-zinc-800 my-1"></div>
                <button onClick={() => { scavengeRoadside(); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded text-sm text-amber-500 transition-colors font-bold">
                    <span>🏹</span> 狩猎 / 搜刮 (Hunt)
                </button>
                <button onClick={() => { triggerSleep(); onClose(); }} className="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded text-sm text-purple-400 transition-colors font-bold">
                    <span>💤</span> 睡眠 (Sleep)
                </button>
            </div>
        </div>
    );
}

const App: React.FC = () => {
    const store = useStore();
    const {
        viewMode, setViewMode, hydrateStore, tick, isHydrated,
        vehicle, weather, isEngineOn, toggleEngine,
        radioVolume, setRadioVolume, isRadioOn, triggerRadio,
        musicEnergy, loadCassette, travel, toggleAutoPilot, isAutoPilot,
        player
    } = store;

    const fileInputRef = useRef<HTMLInputElement>(null);
    const lastTimeRef = useRef<number>(0);
    const [showCampMenu, setShowCampMenu] = useState(false);
    const [showDiary, setShowDiary] = useState(false);

    useEffect(() => {
        hydrateStore();
    }, []);

    useEffect(() => {
        let animationFrameId: number;
        const loop = (time: number) => {
            if (lastTimeRef.current !== 0) {
                const dt = (time - lastTimeRef.current) / 1000;
                tick(dt);
            }
            lastTimeRef.current = time;
            animationFrameId = requestAnimationFrame(loop);
        };
        animationFrameId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationFrameId);
    }, [tick]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) loadCassette(file);
    };

    const handleInteraction = () => {
        if (!store.hasInteraction) {
            store.setInteraction(true);
            audioEngine.init().catch(console.error);
            audioEngine.resume();
        }
    };

    if (!isHydrated) return <div className="bg-black h-screen w-screen text-zinc-500 flex items-center justify-center font-mono">LOADING SYSTEM...</div>;

    const weatherInfo = WEATHER_MAP[weather.code] || WEATHER_MAP[0];

    return (
        <div className="relative w-full h-screen overflow-hidden bg-black select-none text-zinc-200 font-sans" onClick={handleInteraction} onTouchStart={handleInteraction}>
            <VisualEngine />

            {/* Main UI Container */}
            <SettingsModal />
            <div className="absolute inset-0 z-10 flex flex-col md:p-6 p-0 safe-area-inset transition-all duration-500">

                {/* --- TOP BAR (Always Visible) --- */}
                <div className="flex justify-between items-start p-2 md:p-0 z-20 pointer-events-none">
                    <div className="flex flex-col gap-1 pointer-events-auto">
                        <div className="bg-black/80 backdrop-blur border border-zinc-700 px-3 py-1 rounded text-xs font-mono text-zinc-400 flex items-center gap-4 shadow-lg">
                            <span className={isEngineOn ? 'text-green-500 animate-pulse' : 'text-zinc-600'}>● ENG</span>
                            <span>SPEED: <span className="text-white font-bold">{Math.floor(vehicle.speed)}</span> KM/H</span>
                            <span>FUEL: <span className={vehicle.resources.fuel.current < 10 ? 'text-red-500 animate-pulse' : 'text-white'}>{Math.floor(vehicle.resources.fuel.current)}</span>L</span>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setViewMode('PROFILE')} className="bg-black/60 backdrop-blur border border-zinc-800 px-2 py-1 rounded text-[10px] font-mono hover:border-amber-500 transition-colors">
                                HP: {Math.floor(player.hp)}% | SAN: {Math.floor(player.sanity)}%
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 pointer-events-auto">
                        <div className="bg-black/80 backdrop-blur border border-zinc-700 px-3 py-1 rounded text-right shadow-lg">
                            <div className="text-xs font-bold text-amber-500 tracking-widest uppercase">{weatherInfo.title}</div>
                            <div className="text-[10px] text-zinc-500 font-mono">{weather.temperature}°C | {new Date().toLocaleTimeString()}</div>
                        </div>
                        {travel.isTraveling && (
                            <div className="bg-amber-900/80 backdrop-blur border border-amber-600 px-3 py-1 rounded text-right shadow-lg">
                                <div className="text-[10px] text-amber-200 font-bold font-mono">DEST: {store.worldNodes[travel.targetNodeId!]?.name || 'UNKNOWN'}</div>
                                <div className="text-[10px] text-amber-100 font-mono">{formatDistance(travel.totalDistanceKm - travel.progressKm)} REMAINING</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- DIARY OVERLAY --- */}
                {showDiary && (
                    <div className="absolute inset-4 md:inset-20 z-50 bg-black/95 border-2 border-amber-900/50 shadow-2xl flex flex-col pointer-events-auto">
                        <Logs onClose={() => setShowDiary(false)} />
                    </div>
                )}

                {/* --- MAIN VIEWPORT --- */}
                <div className="flex-1 relative overflow-hidden md:rounded-lg md:border border-zinc-800/50 transition-all z-10">
                    {viewMode === 'DASHBOARD' && (
                        <div className="w-full h-full relative flex flex-col justify-end pb-24 md:pb-6 px-4 md:px-6">

                            {/* --- REFACTORED DASHBOARD UI --- */}

                            {/* 1. TOP LEFT: Physical Status (HP/SAN) - Moved from Top Bar to be more "diegetic" */}
                            <div className="absolute top-20 left-4 md:top-24 md:left-6 flex flex-col gap-2 pointer-events-none">
                                <div className="flex gap-2 items-center">
                                    <div className="bg-black/80 border border-zinc-700 px-3 py-1 rounded text-xs font-mono text-zinc-300 shadow-xl backdrop-blur">
                                        <span className={player.hp < 30 ? 'text-red-500 animate-pulse' : 'text-emerald-400'}>HP {Math.floor(player.hp)}%</span>
                                    </div>
                                    <div className="bg-black/80 border border-zinc-700 px-3 py-1 rounded text-xs font-mono text-zinc-300 shadow-xl backdrop-blur">
                                        <span className={player.sanity < 30 ? 'text-purple-500 animate-pulse' : 'text-blue-400'}>SAN {Math.floor(player.sanity)}%</span>
                                    </div>
                                </div>
                            </div>

                            {/* 2. CENTER: Speedometer & Event Log Overlay */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center">
                                {vehicle.speed > 10 && (
                                    <div className="text-[120px] font-black text-white/5 font-mono tracking-tighter leading-none animate-pulse select-none">
                                        {Math.floor(vehicle.speed)}
                                    </div>
                                )}
                            </div>

                            {/* 3. BOTTOM LEFT: DRIVING CONTROL DECK */}
                            <div className="absolute bottom-6 left-4 md:left-6 flex flex-col gap-3 items-start pointer-events-auto">
                                {/* Engine & Auto Group */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => toggleEngine()}
                                        className={`h-14 px-5 rounded border-2 font-bold font-mono text-sm uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(0,0,0,0.5)] active:scale-95 flex items-center gap-3 backdrop-blur
                                            ${isEngineOn ? 'bg-emerald-900/80 border-emerald-500 text-emerald-100' : 'bg-zinc-950/80 border-zinc-700 text-zinc-500'}
                                        `}
                                    >
                                        <span>ENGINE</span>
                                        <div className={`w-2.5 h-2.5 rounded-full ${isEngineOn ? 'bg-emerald-400 shadow-[0_0_10px_lime]' : 'bg-zinc-800'}`} />
                                    </button>

                                    <button
                                        onClick={() => toggleAutoPilot()}
                                        disabled={!isEngineOn}
                                        className={`h-14 w-14 rounded border-2 flex items-center justify-center font-bold font-mono text-sm transition-all shadow-lg active:scale-95 backdrop-blur
                                            ${isAutoPilot ? 'bg-amber-900/80 border-amber-500 text-amber-100 animate-pulse' : 'bg-zinc-950/80 border-zinc-700 text-zinc-600'}
                                        `}
                                    >
                                        NAV
                                    </button>

                                    <button
                                        onClick={() => store.toggleAutoSurvival()}
                                        className={`h-14 w-14 rounded border-2 flex items-center justify-center font-bold font-mono text-xl transition-all shadow-lg active:scale-95 backdrop-blur
                                            ${store.isAutoSurvivalMode ? 'bg-purple-900/80 border-purple-500 text-purple-100 animate-pulse' : 'bg-zinc-950/80 border-zinc-700 text-zinc-600'}
                                        `}
                                        title="AI Takeover"
                                    >
                                        🔮
                                    </button>
                                </div>

                                {/* View Switcher */}
                                <div className="flex gap-2 bg-black/80 p-1.5 rounded border border-zinc-800 backdrop-blur">
                                    <button onClick={() => setViewMode('LOCATION')} className="px-3 py-2 bg-zinc-900 border border-zinc-700 rounded text-xs text-zinc-300 hover:border-amber-500 transition-colors">
                                        📍 探索 (Explore)
                                    </button>
                                    <button onClick={() => setViewMode('INTERIOR')} className="px-3 py-2 bg-zinc-900 border border-zinc-700 rounded text-xs text-zinc-300 hover:border-amber-500 transition-colors">
                                        🏠 内部 (Interior)
                                    </button>
                                    <button onClick={() => setViewMode('WORKBENCH')} className="px-3 py-2 bg-zinc-900 border border-zinc-700 rounded text-xs text-zinc-300 hover:border-amber-500 transition-colors">
                                        🛠️ 制造 (Work)
                                    </button>
                                </div>
                            </div>

                            {/* 4. BOTTOM CENTER: RADIO (Smaller, Compact) */}
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex bg-black/80 px-4 py-2 border border-zinc-800 rounded-full backdrop-blur items-center gap-4 shadow-2xl">
                                <div className="text-[10px] font-mono text-zinc-500 tracking-widest">FM RADIO</div>
                                <div className="h-4 w-px bg-zinc-700"></div>
                                <button onClick={triggerRadio} className={`text-xs font-bold ${isRadioOn ? 'text-amber-500 animate-pulse' : 'text-zinc-600'}`}>
                                    {isRadioOn ? 'BROADCASTING' : 'OFF AIR'}
                                </button>
                                <div className="w-20">
                                    <VolumeControl value={radioVolume} onChange={setRadioVolume} energy={musicEnergy} />
                                </div>
                            </div>

                            {/* 5. BOTTOM RIGHT: NAVIGATION DECK */}
                            <div className="absolute bottom-6 right-4 md:right-6 flex flex-col items-end gap-3 pointer-events-auto">

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setShowCampMenu(true)}
                                        disabled={vehicle.speed > 5}
                                        className={`w-12 h-12 rounded border-2 flex items-center justify-center text-xl shadow-lg transition-all active:scale-95 backdrop-blur
                                            ${vehicle.speed <= 5 ? 'bg-zinc-900/90 border-zinc-500 text-zinc-300 hover:bg-zinc-800' : 'bg-zinc-950/50 border-zinc-800 text-zinc-700 opacity-50'}
                                        `}
                                    >
                                        ⛺
                                    </button>
                                    <button
                                        onClick={() => setShowDiary(true)}
                                        className="w-12 h-12 rounded bg-zinc-900/90 border-2 border-zinc-500 flex items-center justify-center text-xl shadow-lg hover:border-amber-500 transition-all active:scale-95 backdrop-blur text-zinc-300"
                                    >
                                        📖
                                    </button>

                                    {/* Mini Map Toggle - Integrated */}
                                    <div onClick={() => setViewMode('MAP')} className="cursor-pointer active:scale-95 transition-transform border-2 border-zinc-600 rounded overflow-hidden shadow-lg hover:border-amber-500">
                                        <MiniRadar />
                                    </div>
                                </div>

                                {/* Current Log (Stacked above nav) */}
                                <div className="w-64 flex flex-col gap-1 items-end pointer-events-none">
                                    {store.logs.slice(-3).reverse().map(log => (
                                        <div key={log.id} className="bg-black/60 backdrop-blur border-r-2 border-zinc-700 pr-2 py-1 rounded-l text-[10px] md:text-xs font-mono text-zinc-400 text-right animate-in slide-in-from-right-10 fade-in">
                                            <span className={log.type === 'ALERT' ? 'text-red-400' : log.type === 'NARRATIVE' ? 'text-purple-400 italic' : ''}>
                                                {log.content.replace(/<[^>]*>?/gm, '').substring(0, 40)}...
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* POPUPS */}
                            {showCampMenu && <CampMenu onClose={() => setShowCampMenu(false)} />}
                        </div>
                    )}

                    {viewMode === 'INTERIOR' && <GridSystem />}
                    {viewMode === 'LOCATION' && <LocationView />}
                    {viewMode === 'COMBAT' && <CombatView />}
                    {viewMode === 'WORKBENCH' && <WorkbenchView />}
                    {viewMode === 'INTERACTION' && <NPCInteraction />}
                    {viewMode === 'MAP' && <MapView />}
                    {viewMode === 'PROFILE' && <ProfileView />}
                </div>
            </div>

            <EventOverlay />
        </div>
    );
};

export default App;
