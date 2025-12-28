
import React, { useRef, useEffect } from 'react';
import { useStore } from '../store';
import { calculateDistance, calculateBearing } from '../utils/geoPhysics';
import { WorldNode } from '../types';

export const MiniRadar: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { worldNodes, location, travel, currentNodeId } = useStore();

    // Normalize coordinates
    const rawGeo = location || (worldNodes[currentNodeId] ? worldNodes[currentNodeId].geo : null);
    const currentGeo = {
        latitude: rawGeo ? ('latitude' in rawGeo ? rawGeo.latitude : (rawGeo as any).lat) : 30.5472,
        longitude: rawGeo ? ('longitude' in rawGeo ? rawGeo.longitude : (rawGeo as any).lng) : 114.2970
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let frameId: number;
        let rotation = 0;

        const render = () => {
            const w = canvas.width;
            const h = canvas.height;
            const cx = w / 2;
            const cy = h / 2;
            const maxRangeKm = 5.0; // Zoomed in for driving context
            const scale = (Math.min(w, h) / 2) / maxRangeKm;

            ctx.clearRect(0, 0, w, h);

            // 1. Radar Background (HUD Style)
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)'; // Emerald-500 low opacity
            ctx.lineWidth = 1;

            // Rings
            ctx.beginPath(); ctx.arc(cx, cy, w / 2 - 2, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy, w / 4, 0, Math.PI * 2); ctx.stroke();

            // Crosshairs
            ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();

            // Player Icon (Center Triangle)
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.moveTo(cx, cy - 6);
            ctx.lineTo(cx - 4, cy + 4);
            ctx.lineTo(cx + 4, cy + 4);
            ctx.fill();

            // 2. Connections (Roads) - Draw before nodes so they are underneath
            ctx.strokeStyle = '#3f3f46'; // Zinc-700
            ctx.lineWidth = 1;
            (Object.values(worldNodes) as WorldNode[]).forEach(node => {
                const startDist = calculateDistance(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);
                if (startDist > maxRangeKm + 1) return; // Optimization: Skip far nodes

                const startBearing = calculateBearing(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);
                const startAngle = (startBearing - 90) * (Math.PI / 180);
                const startR = Math.min(startDist, maxRangeKm) * scale;
                const sx = cx + Math.cos(startAngle) * startR;
                const sy = cy + Math.sin(startAngle) * startR;

                node.connections?.forEach(targetId => {
                    const target = worldNodes[targetId];
                    if (!target || node.id > target.id) return; // Unique edges only

                    const endDist = calculateDistance(currentGeo.latitude, currentGeo.longitude, target.geo.lat, target.geo.lng);
                    const endBearing = calculateBearing(currentGeo.latitude, currentGeo.longitude, target.geo.lat, target.geo.lng);
                    const endAngle = (endBearing - 90) * (Math.PI / 180);
                    const endR = Math.min(endDist, maxRangeKm) * scale;
                    const ex = cx + Math.cos(endAngle) * endR;
                    const ey = cy + Math.sin(endAngle) * endR;

                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(ex, ey);
                    ctx.stroke();
                });
            });

            // 3. Nodes (Blips)
            (Object.values(worldNodes) as WorldNode[]).forEach(node => {
                const dist = calculateDistance(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);

                // Only show nearby nodes or target on HUD
                if (dist > maxRangeKm && travel.targetNodeId !== node.id) return;

                const bearing = calculateBearing(currentGeo.latitude, currentGeo.longitude, node.geo.lat, node.geo.lng);

                // Convert bearing to canvas coordinates (North is Up)
                // In canvas, 0 is Right (3 o'clock). North (0 deg) needs to be -90 deg.
                const angleRad = (bearing - 90) * (Math.PI / 180);

                // Clamp distance to edge if target is far away
                const drawDist = Math.min(dist, maxRangeKm - 0.5);
                const rPx = drawDist * scale;

                const nx = cx + Math.cos(angleRad) * rPx;
                const ny = cy + Math.sin(angleRad) * rPx;

                const isTarget = travel.targetNodeId === node.id;

                // Draw Blip
                ctx.fillStyle = isTarget ? '#f59e0b' : '#10b981'; // Amber if target, Green otherwise
                ctx.beginPath();
                ctx.arc(nx, ny, isTarget ? 4 : 2, 0, Math.PI * 2);
                ctx.fill();

                // Draw Guide Line to Target if out of range
                if (isTarget && dist > maxRangeKm) {
                    ctx.strokeStyle = '#f59e0b';
                    ctx.setLineDash([2, 2]);
                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(nx, ny);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
            });

            // 3. Rotating Scan Line
            const scanRad = (rotation * Math.PI) / 180;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(scanRad) * (w / 2), cy + Math.sin(scanRad) * (h / 2));

            const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(scanRad) * (w / 2), cy + Math.sin(scanRad) * (h / 2));
            grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
            grad.addColorStop(1, 'rgba(16, 185, 129, 0.8)');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.stroke();

            rotation = (rotation + 2) % 360;
            frameId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(frameId);
    }, [currentGeo, worldNodes, travel]);

    return (
        <div className="w-32 h-32 bg-black/80 border border-zinc-700 rounded-full shadow-lg overflow-hidden relative backdrop-blur-sm">
            <div className="absolute top-2 left-0 right-0 text-center text-[8px] text-zinc-500 font-mono pointer-events-none">
                RADAR_HUD
            </div>
            <canvas ref={canvasRef} width={128} height={128} className="block" />
        </div>
    );
};
