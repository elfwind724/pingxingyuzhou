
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

                            {/* Dashboard Center HUD */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                                {/* Only show speed here if moving fast for cinematic feel */}
                                {vehicle.speed > 80 && (
                                    <div className="text-[100px] font-black text-white/10 font-mono tracking-tighter leading-none animate-pulse">
                                        {Math.floor(vehicle.speed)}
                                    </div>
                                )}
                            </div>

                            {/* CAMP MENU POPUP */}
                            {showCampMenu && <CampMenu onClose={() => setShowCampMenu(false)} />}

                            {/* Action Bar (Bottom) */}
                            <div className="flex flex-wrap items-end gap-4 justify-between w-full">

                                {/* Left Controls: Car & Survival */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => toggleEngine()}
                                            className={`h-12 px-4 rounded border-2 font-bold font-mono text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-2
                                            ${isEngineOn ? 'bg-green-900/80 border-green-500 text-green-100' : 'bg-zinc-900/80 border-zinc-600 text-zinc-500'}
                                        `}
                                        >
                                            <span>ENGINE</span>
                                            <div className={`w-2 h-2 rounded-full ${isEngineOn ? 'bg-green-400 shadow-[0_0_10px_lime]' : 'bg-zinc-600'}`} />
                                        </button>

                                        <button
                                            onClick={() => toggleAutoPilot()}
                                            disabled={!isEngineOn}
                                            className={`h-12 w-12 rounded border-2 flex items-center justify-center font-bold font-mono text-xs transition-all shadow-lg active:scale-95
                                            ${isAutoPilot ? 'bg-amber-900/80 border-amber-500 text-amber-100 animate-pulse' : 'bg-zinc-900/80 border-zinc-600 text-zinc-500'}
                                        `}
                                        >
                                            AUTO
                                        </button>

                                        <button
                                            onClick={() => store.toggleAutoSurvival()}
                                            className={`h-12 w-12 rounded border-2 flex items-center justify-center font-bold font-mono text-xs transition-all shadow-lg active:scale-95
                                            ${store.isAutoSurvivalMode ? 'bg-purple-900/80 border-purple-500 text-purple-100 animate-pulse' : 'bg-zinc-900/80 border-zinc-600 text-zinc-500'}
                                        `}
                                            title="AI Takeover"
                                        >
                                            AI
                                        </button>
                                    </div>

                                    <div className="flex gap-2">
                                        <button onClick={() => setViewMode('LOCATION')} className="p-3 bg-black/80 border border-zinc-600 rounded text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors shadow-lg">
                                            📍 探索
                                        </button>
                                        <button onClick={() => setViewMode('INTERIOR')} className="p-3 bg-black/80 border border-zinc-600 rounded text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors shadow-lg">
                                            🏠 内部
                                        </button>
                                        <button onClick={() => setViewMode('WORKBENCH')} className="p-3 bg-black/80 border border-zinc-600 rounded text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors shadow-lg">
                                            🛠️ 制造
                                        </button>
                                    </div>
                                </div>

                                {/* Center: Radio Controls (Integrated from provided snippet) */}
                                <div className="bg-black/90 p-3 border border-zinc-600 rounded flex gap-3 backdrop-blur-md items-center shadow-lg transform scale-90 md:scale-100 origin-bottom">
                                    <input
                                        type="file"
                                        accept="audio/mpeg, audio/wav, .mp3, .wav"
                                        className="hidden"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                    />
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="w-12 h-14 bg-zinc-900 border border-zinc-600 rounded flex flex-col items-center justify-center gap-1 hover:border-amber-500 group transition-all active:scale-95"
                                        title="插入磁带 (Load .MP3/.WAV)"
                                    >
                                        <div className="w-8 h-5 border-2 border-zinc-500 rounded-sm flex items-center justify-center bg-zinc-800 group-hover:bg-amber-900/30">
                                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-spin" style={{ animationPlayState: isRadioOn ? 'running' : 'paused' }} />
                                            <div className="w-1.5 h-1.5 bg-white rounded-full ml-1.5 animate-spin" style={{ animationPlayState: isRadioOn ? 'running' : 'paused' }} />
                                        </div>
                                        <span className="text-[9px] font-bold text-zinc-500 group-hover:text-amber-500 mt-1">TAPE</span>
                                    </button>

                                    <button
                                        onClick={triggerRadio}
                                        className={`w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center shrink-0 bg-black transition-all relative overflow-hidden active:scale-95
                                    ${isRadioOn
                                                ? 'border-amber-400 bg-amber-900/20 shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                                                : 'border-zinc-500 hover:border-zinc-300'}
                                    `}
                                    >
                                        {isRadioOn && <div className="absolute inset-1 rounded-full border-2 border-amber-500/50 opacity-50 transition-all duration-75" style={{ transform: `scale(${1 + musicEnergy * 0.5})` }} />}
                                        <span className={`text-[10px] font-bold font-mono z-10 ${isRadioOn ? 'text-amber-400' : 'text-zinc-500'}`}>
                                            {isRadioOn ? 'ON' : 'OFF'}
                                        </span>
                                    </button>
                                    <VolumeControl value={radioVolume} onChange={setRadioVolume} energy={musicEnergy} />
                                </div>

                                {/* Right: Radar & Logs & Special */}
                                <div className="flex flex-col gap-2 items-end">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setShowCampMenu(!showCampMenu)}
                                            disabled={vehicle.speed > 5}
                                            className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg border-2 transition-all active:scale-95
                                            ${vehicle.speed <= 5 ? 'bg-amber-900/80 border-amber-500 text-amber-100 hover:bg-amber-800' : 'bg-zinc-800 border-zinc-600 text-zinc-600 cursor-not-allowed'}
                                        `}
                                            title="Camp / Creative Actions"
                                        >
                                            ⛺
                                        </button>
                                    </div>

                                    <div className="flex gap-2 mt-2">
                                        <div onClick={() => setViewMode('MAP')} className="cursor-pointer active:scale-95 transition-transform">
                                            <MiniRadar />
                                        </div>
                                        {/* DIARY BUTTON - RESTORED */}
                                        <button
                                            onClick={() => setShowDiary(true)}
                                            className="w-16 h-16 rounded bg-black/80 border border-zinc-600 flex items-center justify-center text-3xl shadow-lg hover:border-amber-500 transition-all active:scale-95"
                                        >
                                            📖
                                        </button>
                                    </div>
                                </div>

                            </div>

                            {/* Mini Log Overlay */}
                            <div className="absolute bottom-32 right-4 md:right-6 w-64 max-h-40 overflow-hidden pointer-events-none fade-mask-bottom">
                                {store.logs.slice(-4).reverse().map(log => (
                                    <div key={log.id} className="text-[10px] md:text-xs font-mono text-zinc-400 mb-1 text-right text-shadow-sm bg-black/30 px-2 rounded backdrop-blur-sm">
                                        <span className={log.type === 'ALERT' ? 'text-red-500' : log.type === 'COMBAT' ? 'text-orange-500' : ''}>
                                            {log.content.replace(/<[^>]*>?/gm, '').substring(0, 30)}...
                                        </span>
                                    </div>
                                ))}
                            </div>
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
