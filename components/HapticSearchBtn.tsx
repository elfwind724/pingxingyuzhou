
import React, { useRef, useState, useEffect } from 'react';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { audioEngine } from '../services/audioService';

interface Props {
    onComplete: () => void;
    label: string;
    disabled?: boolean;
}

export const HapticSearchBtn: React.FC<Props> = ({ onComplete, label, disabled }) => {
    const [progress, setProgress] = useState(0);
    const [isHolding, setIsHolding] = useState(false);
    const requestRef = useRef<number>();
    const startTimeRef = useRef<number>(0);

    const HOLD_DURATION = 2000; // 2 seconds to search

    const startHold = (e: React.PointerEvent | React.TouchEvent) => {
        if (disabled) return;
        setIsHolding(true);
        startTimeRef.current = Date.now();
        hapticEngine.trigger(HAPTIC_PATTERNS.GRIP); // Initial grab
        
        // Loop for vibration texture
        const loop = () => {
            const now = Date.now();
            const elapsed = now - startTimeRef.current;
            const p = Math.min(elapsed / HOLD_DURATION, 1);
            
            setProgress(p * 100);

            // Phase 6: Haptic Texture Modulation
            // As we get closer to 100%, vibration becomes faster/higher pitch
            if (elapsed % 150 < 20) { 
                 // Simple rhythmic pulse, frequency increases with progress logic could go here
                 // For now, simple ticks
                 if (Math.random() > 0.7) audioEngine.playHapticTone('SHARP'); 
            }

            if (p >= 1) {
                // Success
                setIsHolding(false);
                hapticEngine.trigger(HAPTIC_PATTERNS.SUCCESS);
                onComplete();
                setProgress(0);
            } else {
                requestRef.current = requestAnimationFrame(loop);
            }
        };
        requestRef.current = requestAnimationFrame(loop);
    };

    const stopHold = () => {
        if (!isHolding) return;
        setIsHolding(false);
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        setProgress(0);
        // Fail feel
        hapticEngine.trigger(HAPTIC_PATTERNS.RELEASE); 
    };

    return (
        <div 
            className={`relative w-full h-16 border bg-black overflow-hidden select-none touch-none transition-all
                ${disabled ? 'border-zinc-800 opacity-50 cursor-not-allowed' : 'border-zinc-600 cursor-pointer active:border-amber-500'}
            `}
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onContextMenu={(e) => e.preventDefault()}
        >
            {/* Progress Fill */}
            <div 
                className="absolute inset-0 bg-amber-900/30 transition-all duration-75 ease-linear"
                style={{ width: `${progress}%` }}
            />
            
            {/* Scanline overlay for that "Scanning" feel */}
            {isHolding && <div className="absolute inset-0 bg-amber-500/10 animate-pulse" />}

            <div className="absolute inset-0 flex items-center justify-center gap-3">
                 {/* Fingerprint Icon or Search Icon */}
                 <div className={`w-8 h-8 border rounded-full flex items-center justify-center transition-all ${isHolding ? 'border-amber-500 animate-spin' : 'border-zinc-500'}`}>
                    <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                 </div>
                 
                 <div className="flex flex-col items-start">
                     <span className={`text-sm font-mono tracking-widest uppercase ${isHolding ? 'text-amber-500' : 'text-zinc-400'}`}>
                         {isHolding ? '正在扫描...' : label}
                     </span>
                     <span className="text-[10px] text-zinc-600 font-mono">
                         {disabled ? '已搜空' : '长按以检索'}
                     </span>
                 </div>
            </div>
        </div>
    );
};
