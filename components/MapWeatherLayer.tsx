import React from 'react';
import { useStore } from '../store';
import { WEATHER_MAP } from '../constants';

export const MapWeatherLayer: React.FC = () => {
    const { weather } = useStore();
    const weatherInfo = WEATHER_MAP[weather.code];
    const type = weatherInfo?.type || 'CLEAR';

    // Helper to generate random particles for CSS animation
    const renderParticles = (count: number, className: string) => {
        return Array.from({ length: count }).map((_, i) => (
            <div
                key={i}
                className={className}
                style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${0.5 + Math.random()}s`,
                    opacity: 0.3 + Math.random() * 0.7
                }}
            />
        ));
    };

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
            {/* 1. FOG / HAZE OVERLAY */}
            {(type === 'FOG' || type === 'STORM') && (
                <div className="absolute inset-0 bg-white/10 mix-blend-overlay animate-pulse" />
            )}

            {/* 2. RAIN PARTICLES */}
            {(type === 'RAIN' || type === 'STORM') && (
                <div className="absolute inset-0 weather-rain-container transform -skew-x-12">
                    {renderParticles(40, 'weather-rain-drop')}
                </div>
            )}

            {/* 3. SNOW PARTICLES */}
            {(type === 'SNOW') && (
                <div className="absolute inset-0">
                    {renderParticles(50, 'weather-snow-flake')}
                </div>
            )}

            {/* 4. SANDSTORM (Custom Logic if code matches, roughly) */}
            {/* Assuming special handling later, but for now generic overlays */}

            {/* 5. COLOR GRADING OVERLAYS */}
            <div className="absolute inset-0 mix-blend-overlay pointer-events-none"
                style={{
                    backgroundColor:
                        type === 'STORM' ? '#1e1b4b' : // Indigo for storm
                            type === 'FOG' ? '#d1d5db' :  // Gray for fog
                                type === 'SNOW' ? '#e0f2fe' : // Light blue for snow
                                    'transparent'
                }}
            />

            {/* 6. THUNDER FLASH */}
            {type === 'STORM' && (
                <div className="absolute inset-0 bg-white mix-blend-overlay weather-lightning" />
            )}
        </div>
    );
};
