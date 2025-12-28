
import React, { useRef, useEffect } from 'react';
import { useStore } from '../store';
import { calculateDistance, calculateBearing } from '../utils/geoPhysics';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { WorldNode, Coordinates } from '../types';

export const RadarMap: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { 
        worldNodes, 
        currentNodeId, 
        setNavigationTarget, 
        location, 
        travel,
        setViewMode 
    } = useStore();
    
    // Normalize coordinates: Store 'location' uses {latitude, longitude}, WorldNode uses {lat, lng}
    const rawGeo = location || (worldNodes[currentNodeId] ? worldNodes[currentNodeId].geo : null);

    // Default to Wuhan coordinates if everything fails
    const currentGeo = {
        latitude: rawGeo ? ('latitude' in rawGeo ? (rawGeo as Coordinates).latitude : (rawGeo as any).lat) : 30.5472,
        longitude: rawGeo ? ('longitude' in rawGeo ? (rawGeo as Coordinates).longitude : (rawGeo as any).lng) : 114.2970
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let frameId: number;
        let scanAngle = 0; 

        const render = () => {
            const w = canvas.width;
            const h = canvas.height;
            const cx = w / 2;
            const cy = h / 2;
            const maxRangeKm = 10.0; 
            const scale = (Math.min(w, h) / 2) / maxRangeKm;

            // Clear
            ctx.fillStyle = 'rgba(5, 10, 5, 0.3)';
            ctx.fillRect(0, 0, w, h);

            // Grid
            ctx.strokeStyle = 'rgba(64, 255, 64, 0.2)';
            ctx.lineWidth = 1;
            for (let r = 1; r <= 3; r++) {
                ctx.beginPath();
                ctx.arc(cx, cy, (r * maxRangeKm / 3) * scale, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Crosshair (Player)
            ctx.beginPath();
            ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy);
            ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 10);
            ctx.stroke();

            // Nodes
            (Object.values(worldNodes) as WorldNode[]).forEach(node => {
                const dist = calculateDistance(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);
                const bearing = calculateBearing(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);
                
                // Show Navigation Line if targeted
                if (travel.targetNodeId === node.id && travel.isTraveling) {
                    ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)'; // Amber line
                    ctx.setLineDash([5, 5]);
                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    // Draw towards blip
                    const angleRad = (bearing - 90) * (Math.PI / 180);
                    const rPx = Math.min(dist, maxRangeKm) * scale;
                    ctx.lineTo(cx + Math.cos(angleRad) * rPx, cy + Math.sin(angleRad) * rPx);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }

                if (dist > maxRangeKm) return;

                const angleRad = (bearing - 90) * (Math.PI / 180);
                const rPx = dist * scale;
                const nx = cx + Math.cos(angleRad) * rPx;
                const ny = cy + Math.sin(angleRad) * rPx;

                const nodeAngleDeg = bearing;
                const scanDiff = Math.abs(nodeAngleDeg - scanAngle);
                const isLit = scanDiff < 25 || scanDiff > 335; 
                
                const alpha = isLit ? 1 : (travel.targetNodeId === node.id ? 0.8 : 0.3); // Keep target visible
                
                ctx.fillStyle = node.type === 'HOSPITAL' ? `rgba(255, 50, 50, ${alpha})` : 
                                node.type === 'LANDMARK' ? `rgba(255, 200, 50, ${alpha})` : 
                                `rgba(64, 255, 64, ${alpha})`;
                
                ctx.beginPath();
                ctx.arc(nx, ny, isLit ? 5 : 3, 0, Math.PI * 2);
                ctx.fill();

                if (isLit || travel.targetNodeId === node.id) {
                    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
                    ctx.font = '10px monospace';
                    ctx.fillText(node.name, nx + 8, ny + 4);
                    ctx.fillStyle = `rgba(150,150,150,${alpha})`;
                    ctx.fillText(`${dist.toFixed(1)}km`, nx + 8, ny + 14);
                }
            });

            // Scanline
            const scanRad = (scanAngle - 90) * (Math.PI / 180);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(scanRad) * w, cy + Math.sin(scanRad) * w);
            const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(scanRad) * (w/2), cy + Math.sin(scanRad) * (w/2));
            grad.addColorStop(0, 'rgba(64, 255, 64, 0)');
            grad.addColorStop(1, 'rgba(64, 255, 64, 0.5)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 4;
            ctx.stroke();

            scanAngle = (scanAngle + 2) % 360;
            frameId = requestAnimationFrame(render);
        };
        render();
        const handleResize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => { cancelAnimationFrame(frameId); window.removeEventListener('resize', handleResize); };
    }, [currentGeo, worldNodes, travel]);

    return (
        <div className="relative w-full h-full bg-black overflow-hidden flex flex-col">
            <div className="absolute top-2 left-2 z-10 text-[10px] font-mono text-green-500 flex flex-col pointer-events-none">
                <span>RADAR_ACTIVE</span>
                <span>LAT: {currentGeo.latitude.toFixed(4)}</span>
                <span>LNG: {currentGeo.longitude.toFixed(4)}</span>
            </div>
            
            <canvas ref={canvasRef} className="w-full h-full block" />
            
            {/* Target Selector */}
            <div className="absolute bottom-0 left-0 right-0 bg-black/90 border-t border-green-900/50 max-h-48 overflow-y-auto p-2 scrollable-y pointer-events-auto">
                 <div className="text-[10px] text-green-700 font-mono mb-2 uppercase sticky top-0 bg-black/90 pb-1">Navigation Targets</div>
                 {(Object.values(worldNodes) as WorldNode[]).map(node => {
                    const dist = calculateDistance(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);
                    if (dist < 0.1 && travel.fraction > 0.9) return null; // Arrived or self

                    const isTarget = travel.targetNodeId === node.id;

                    return (
                        <button 
                            key={node.id}
                            onClick={() => {
                                setNavigationTarget(node.id);
                            }}
                            className={`w-full flex justify-between items-center p-3 mb-1 border text-left group transition-all
                                ${isTarget ? 'border-amber-500 bg-amber-900/20' : 'border-zinc-800 hover:border-green-500 hover:bg-green-900/10'}
                            `}
                        >
                            <div>
                                <div className={`text-xs font-mono ${isTarget ? 'text-amber-400' : 'text-zinc-300'}`}>
                                    {isTarget ? '[LOCKED] ' : ''}{node.name}
                                </div>
                                <div className="text-[10px] text-zinc-500">{node.realName}</div>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-xs font-mono text-amber-500">{dist.toFixed(1)}km</span>
                                {isTarget && !travel.isTraveling && (
                                    <span className="text-[10px] text-green-500 animate-pulse">READY TO DRIVE</span>
                                )}
                            </div>
                        </button>
                    );
                 })}
                 
                 {travel.targetNodeId && (
                     <button
                        onClick={() => setViewMode('DASHBOARD')}
                        className="w-full mt-2 py-3 bg-amber-600 text-black font-bold font-mono text-xs uppercase hover:bg-amber-500"
                     >
                         返回驾驶舱启动引擎
                     </button>
                 )}
            </div>
        </div>
    );
};
