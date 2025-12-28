
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { WorldNode } from '../types';
import { MAJOR_ROUTE_NODES } from '../data/world';

export const MapView: React.FC = () => {
    const { worldNodes, currentNodeId, setNavigationTarget, location, travel, setViewMode } = useStore();

    // View Mode: LOCAL (Current Trip) or GLOBAL (World)
    const [scope, setScope] = useState<'LOCAL' | 'GLOBAL'>('LOCAL');

    // Transform State
    const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    // 1. Calculate Dynamic Bounds based on Scope
    const bounds = useMemo(() => {
        let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;

        const includePoint = (lat: number, lng: number) => {
            minLat = Math.min(minLat, lat);
            maxLat = Math.max(maxLat, lat);
            minLng = Math.min(minLng, lng);
            maxLng = Math.max(maxLng, lng);
        };

        if (scope === 'GLOBAL') {
            // Include entire major route
            MAJOR_ROUTE_NODES.forEach(n => includePoint(n.geo.lat, n.geo.lng));
            // Include current location
            if (location) includePoint(location.latitude, location.longitude);
        } else {
            // LOCAL: Focus on Start -> Target, or just Current
            const current = worldNodes[currentNodeId];
            if (current) includePoint(current.geo.lat, current.geo.lng);

            if (travel.isTraveling && travel.targetNodeId && worldNodes[travel.targetNodeId]) {
                const target = worldNodes[travel.targetNodeId];
                includePoint(target.geo.lat, target.geo.lng);
            }

            // Also include current player location
            if (location) {
                includePoint(location.latitude, location.longitude);
            }

            // Include immediate neighbors to show context
            if (current && current.connections) {
                current.connections.forEach(id => {
                    const n = worldNodes[id];
                    if (n) includePoint(n.geo.lat, n.geo.lng);
                });
            }
        }

        let latSpan = maxLat - minLat;
        let lngSpan = maxLng - minLng;

        // Minimum span to prevent super zoom on single point
        if (latSpan < 0.05) {
            const centerLat = (minLat + maxLat) / 2;
            minLat = centerLat - 0.025; maxLat = centerLat + 0.025;
            latSpan = 0.05;
        }
        if (lngSpan < 0.05) {
            const centerLng = (minLng + maxLng) / 2;
            minLng = centerLng - 0.025; maxLng = centerLng + 0.025;
            lngSpan = 0.05;
        }

        const padding = 0.2; // 20% padding

        return {
            minLat: minLat - latSpan * padding,
            maxLat: maxLat + latSpan * padding,
            minLng: minLng - lngSpan * padding,
            maxLng: maxLng + lngSpan * padding
        };
    }, [scope, worldNodes, currentNodeId, travel, location]);

    // Reset transform when scope changes
    useEffect(() => {
        setTransform({ x: 0, y: 0, k: 1 });
    }, [scope]);

    // Project geo to 0-100% coordinate space relative to CURRENT bounds
    const getPosition = (lat: number, lng: number) => {
        // Latitude increases upwards (Y decreases), Longitude increases rightwards (X increases)
        const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * 100;
        const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
        return { x, y };
    };

    const nodes = Object.values(worldNodes) as WorldNode[];

    // Calculate Real-time Player Position
    const playerPos = useMemo(() => {
        if (location) {
            return getPosition(location.latitude, location.longitude);
        }
        const n = worldNodes[currentNodeId];
        return n ? getPosition(n.geo.lat, n.geo.lng) : { x: 50, y: 50 };
    }, [location, worldNodes, currentNodeId, bounds]);

    // Interaction Handlers
    const handleWheel = (e: React.WheelEvent) => {
        e.stopPropagation();
        const scaleChange = -e.deltaY * 0.002;
        const newScale = Math.max(0.5, Math.min(10, transform.k + scaleChange));
        setTransform(prev => ({ ...prev, k: newScale }));
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        setIsDragging(true);
        dragStartRef.current = { x: e.clientX - transform.x, y: e.clientY - transform.y };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDragging) return;
        setTransform(prev => ({
            ...prev,
            x: e.clientX - dragStartRef.current.x,
            y: e.clientY - dragStartRef.current.y
        }));
    };

    const handlePointerUp = (e: React.PointerEvent) => {
        setIsDragging(false);
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    };

    const toggleScope = () => {
        setScope(prev => prev === 'LOCAL' ? 'GLOBAL' : 'LOCAL');
        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
    };

    const activeStartPos = useMemo(() => {
        if (travel.isTraveling && travel.startNodeId && worldNodes[travel.startNodeId]) {
            const n = worldNodes[travel.startNodeId];
            return getPosition(n.geo.lat, n.geo.lng);
        }
        return null;
    }, [travel, worldNodes, bounds]);

    // Render Major Nodes for Global View
    const majorNodeElements = MAJOR_ROUTE_NODES.map((mn, idx) => {
        const pos = getPosition(mn.geo.lat, mn.geo.lng);
        const isVisited = nodes.some(n => n.id === mn.id); // Or logic to check if reached

        // Don't render if way out of bounds (optimization)
        if (pos.x < -50 || pos.x > 150 || pos.y < -50 || pos.y > 150) return null;

        return (
            <div
                key={`major-${mn.id}`}
                className="absolute flex flex-col items-center justify-center z-10"
                style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: `translate(-50%, -50%) scale(${1 / transform.k})` // Counter-scale to keep icon size constant
                }}
            >
                <div className={`w-4 h-4 rounded-full border-2 shadow-[0_0_10px_rgba(0,0,0,0.8)]
                  ${isVisited ? 'bg-emerald-500 border-emerald-300' : 'bg-zinc-800 border-zinc-600'}
              `} />
                {scope === 'GLOBAL' && (
                    <div className="mt-2 text-[8px] font-mono text-zinc-400 bg-black/70 px-1 rounded whitespace-nowrap">
                        {mn.name}
                    </div>
                )}
            </div>
        );
    });

    return (
        <div className="w-full h-full bg-zinc-950 relative overflow-hidden flex flex-col items-center justify-center select-none touch-none">
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-30 bg-black/80 border-b border-zinc-800 p-2 flex justify-between items-center backdrop-blur safe-area-top">
                <div className="text-xs font-mono text-zinc-400">
                    <span className="text-amber-600 font-bold mr-2">SAT_LINK_V4</span>
                    {scope}
                </div>
                <button
                    onClick={() => setViewMode('DASHBOARD')}
                    className="text-xs font-mono bg-zinc-800 px-3 py-1 text-zinc-300 border border-zinc-600 rounded hover:bg-zinc-700 active:scale-95"
                >
                    CLOSE
                </button>
            </div>

            {/* Map Controls */}
            <div className="absolute bottom-20 right-4 z-30 flex flex-col gap-4">
                <button
                    onClick={toggleScope}
                    className="w-12 h-12 bg-zinc-900/90 border border-zinc-500 rounded-full text-zinc-200 shadow-xl active:bg-amber-600 flex items-center justify-center text-xl"
                >
                    {scope === 'LOCAL' ? '🗺️' : '📍'}
                </button>

                <button
                    onClick={() => setTransform({ x: 0, y: 0, k: 1 })}
                    className="w-12 h-12 bg-zinc-900/90 border border-zinc-500 rounded-full text-zinc-200 shadow-xl active:bg-amber-600 flex items-center justify-center text-xl"
                >
                    ◎
                </button>
            </div>

            {/* Interactive Container */}
            <div
                ref={containerRef}
                className="w-full h-full cursor-move active:cursor-grabbing relative bg-[#0c0a09]"
                onWheel={handleWheel}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
            >
                {/* Transform Layer */}
                <div
                    className="w-full h-full origin-center will-change-transform"
                    style={{
                        transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`,
                        transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
                    }}
                >
                    {/* Grid Background */}
                    <div className="absolute inset-[-100%] w-[300%] h-[300%] opacity-10 pointer-events-none"
                        style={{
                            backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
                            backgroundSize: '50px 50px'
                        }}>
                    </div>

                    {/* SVG Layer for Lines */}
                    <svg
                        className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                    >
                        {/* Global Major Route Line */}
                        <polyline
                            points={MAJOR_ROUTE_NODES.map(n => {
                                const p = getPosition(n.geo.lat, n.geo.lng);
                                return `${p.x},${p.y}`;
                            }).join(' ')}
                            fill="none"
                            stroke="#52525b"
                            strokeWidth={0.5 / transform.k}
                            strokeDasharray="1,1"
                            vectorEffect="non-scaling-stroke"
                        />

                        {/* Local Connections */}
                        {scope === 'LOCAL' && nodes.map(node => (
                            node.connections?.map(targetId => {
                                const target = worldNodes[targetId];
                                if (!target || node.id > target.id) return null;
                                const start = getPosition(node.geo.lat, node.geo.lng);
                                const end = getPosition(target.geo.lat, target.geo.lng);
                                return (
                                    <line
                                        key={`${node.id}-${target.id}`}
                                        x1={start.x} y1={start.y}
                                        x2={end.x} y2={end.y}
                                        stroke="#71717a"
                                        strokeWidth={1 / transform.k}
                                        opacity="0.5"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                );
                            })
                        ))}

                        {/* Active Travel Path */}
                        {travel.isTraveling && activeStartPos && (
                            <line
                                x1={activeStartPos.x}
                                y1={activeStartPos.y}
                                x2={playerPos.x}
                                y2={playerPos.y}
                                stroke="#f59e0b" // Amber
                                strokeWidth={2 / transform.k}
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                            />
                        )}
                    </svg>

                    {/* Render Major Nodes (Route) */}
                    {majorNodeElements}

                    {/* Render Local Nodes (Interactable) */}
                    {scope === 'LOCAL' && nodes.map((node) => {
                        const pos = getPosition(node.geo.lat, node.geo.lng);
                        const isCurrent = node.id === currentNodeId;
                        const isTarget = travel.targetNodeId === node.id;
                        const isVisited = node.visited;

                        // Hide if out of view
                        if (pos.x < -20 || pos.x > 120 || pos.y < -20 || pos.y > 120) return null;

                        // Fog of War Logic: 
                        // Visible if: active node, neighbor of active node, or already visited
                        const isActive = node.id === currentNodeId;
                        const isNeighbor = worldNodes[currentNodeId].connections.includes(node.id);
                        // Simple fog: Dim transparency for unknown nodes
                        const opacity = isActive ? 1 : (isVisited || isNeighbor) ? 0.8 : 0.3;

                        // Biome Icons
                        const getBiomeIcon = (type: string) => {
                            switch (type) {
                                case 'URBAN': return '🏙️';
                                case 'HOSPITAL': return '🏥';
                                case 'INDUSTRIAL': return '🏭';
                                case 'WILDERNESS': return '🌲';
                                case 'HIGHWAY': return '🛣️';
                                case 'BRIDGE': return '🌉';
                                case 'DESERT': return '🌵';
                                case 'SNOW_PLAINS': return '❄️';
                                default: return '📍';
                            }
                        };

                        // Biome Colors
                        const getBiomeColor = (type: string) => {
                            switch (type) {
                                case 'URBAN': return 'border-zinc-500 bg-zinc-800';
                                case 'WILDERNESS': return 'border-emerald-700 bg-emerald-900';
                                case 'INDUSTRIAL': return 'border-orange-800 bg-orange-900';
                                case 'HOSPITAL': return 'border-red-400 bg-white';
                                case 'SNOW_PLAINS': return 'border-cyan-200 bg-slate-200';
                                default: return 'border-zinc-600 bg-zinc-800';
                            }
                        };

                        return (
                            <div
                                key={node.id}
                                className={`absolute flex flex-col items-center justify-center z-20 cursor-pointer transition-opacity duration-500`}
                                style={{
                                    left: `${pos.x}%`,
                                    top: `${pos.y}%`,
                                    transform: `translate(-50%, -50%) scale(${1 / transform.k})`,
                                    opacity: opacity
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (!isCurrent && (isVisited || isNeighbor)) {
                                        setNavigationTarget(node.id);
                                        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                                    }
                                }}
                            >
                                {/* Ping Effect for Target */}
                                {isTarget && (
                                    <div className="absolute w-full h-full rounded-full border-4 border-amber-500 animate-ping opacity-75" />
                                )}

                                <div className={`
                            w-6 h-6 rounded-sm shadow-md transition-colors flex items-center justify-center text-[10px]
                            ${isCurrent ? 'bg-amber-500 border-2 border-amber-300' :
                                        isTarget ? 'bg-amber-600 border-2 border-amber-500' :
                                            `border ${getBiomeColor(node.type)} text-zinc-300`}
                        `}>
                                    {getBiomeIcon(node.type)}
                                </div>

                                <div className={`mt-2 px-2 py-1 rounded text-[10px] font-bold font-mono whitespace-nowrap backdrop-blur-sm border shadow-lg
                            ${isCurrent ? 'bg-amber-900/90 text-amber-100 border-amber-700' :
                                        isTarget ? 'bg-amber-900/60 text-amber-200 border-amber-800' :
                                            'bg-black/80 text-zinc-400 border-zinc-800'}
                        `}>
                                    {node.name}
                                </div>
                            </div>
                        );
                    })}

                    {/* Weather Overlay Canvas (Simplified via CSS for performance) */}
                    {useStore.getState().weather.code >= 3 && ( // Rain or worse
                        <div className="absolute inset-0 pointer-events-none opacity-30 bg-[url('https://cdn.pixabay.com/animation/2023/06/26/16/09/rain-8090262_512.gif')] bg-repeat z-40 mix-blend-screen" />
                    )}
                    {useStore.getState().weather.temperature <= 0 && ( // Snow
                        <div className="absolute inset-0 pointer-events-none opacity-20 bg-white mix-blend-overlay z-40 custom-snow-effect" />
                    )}

                    {/* Player Marker (Always on top) */}
                    <div
                        className="absolute z-50 pointer-events-none"
                        style={{
                            left: `${playerPos.x}%`,
                            top: `${playerPos.y}%`,
                            transform: `translate(-50%, -50%) scale(${1 / transform.k})`
                        }}
                    >
                        <div className="relative">
                            <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[16px] border-l-transparent border-r-transparent border-b-amber-500 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                            {/* Ripple */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 border border-amber-500/50 rounded-full animate-ping" />
                        </div>
                    </div>

                </div>
            </div>

            <div className="absolute bottom-4 left-4 text-[9px] text-zinc-500 font-mono bg-black/50 p-2 rounded border border-zinc-800 pointer-events-none backdrop-blur">
                <div>SCALE: {(transform.k).toFixed(1)}x</div>
                <div>LAT: {location?.latitude.toFixed(4)}</div>
                <div>LNG: {location?.longitude.toFixed(4)}</div>
                <div>BIOME: {nodes.find(n => n.id === currentNodeId)?.type}</div>
            </div>
        </div>
    );
};
