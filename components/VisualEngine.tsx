
import React, { useRef, useEffect } from 'react';
import { useStore } from '../store';
import { WEATHER_MAP, VISUAL_OVERRIDES } from '../constants';

interface Particle {
  x: number;
  y: number;
  z: number; // For depth scaling (0.5 to 2.5)
  speedX: number;
  speedY: number;
  length: number; // For rain/wind
  size: number;   // For snow/sand
  type: 'RAIN' | 'SNOW' | 'WIND' | 'SAND' | 'ACID';
  life: number;
  color?: string;
}

export const VisualEngine: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { vehicle, weather, worldNodes, currentNodeId, travel } = useStore();
  
  // Determine current biome to trigger special weather effects
  let currentBiome = 'URBAN';
  if (travel.targetNodeId) currentBiome = worldNodes[travel.targetNodeId]?.type || 'URBAN';
  else currentBiome = worldNodes[currentNodeId]?.type || 'URBAN';

  // Override logic for Sandstorm/Acid Rain
  const isSandstorm = currentBiome === 'DESERT' && (weather.code >= 3 || vehicle.speed > 80);
  const isAcidRain = (currentBiome === 'INDUSTRIAL' || currentBiome === 'HOSPITAL') && weather.code >= 50;

  // Mutable state for the render loop
  const stateRef = useRef({
    distanceTraveled: 0,
    lastTime: 0,
    particles: [] as Particle[],
    lightningIntensity: 0,
    lightningTimer: 0
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    let animationFrameId: number;

    // Pseudo-3D Constants
    const FOV = 100;
    const CAMERA_HEIGHT = 1000;
    const CAMERA_DEPTH = 0.8;
    const ROAD_WIDTH = 2000;
    const SEGMENT_LENGTH = 200;

    const render = (time: number) => {
      if (stateRef.current.lastTime === 0) stateRef.current.lastTime = time;
      const dt = (time - stateRef.current.lastTime) / 1000;
      stateRef.current.lastTime = time;

      const speedUnits = vehicle.speed * 20; 
      stateRef.current.distanceTraveled += speedUnits * dt;

      const w = canvas.width;
      const h = canvas.height;
      const horizonY = h / 2;

      // --- 0. Lightning Logic ---
      let isLightning = false;
      if (weather.code >= 95) { 
          stateRef.current.lightningTimer -= dt;
          if (stateRef.current.lightningTimer <= 0) {
              if (Math.random() < 0.03) {
                  stateRef.current.lightningIntensity = 1.0;
                  stateRef.current.lightningTimer = 3 + Math.random() * 8;
              }
          }
      }
      if (stateRef.current.lightningIntensity > 0) {
          stateRef.current.lightningIntensity -= dt * 3;
          if (stateRef.current.lightningIntensity < 0) stateRef.current.lightningIntensity = 0;
          isLightning = true;
      }

      // --- 1. Draw Sky (Dynamic Gradient) ---
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      
      if (isLightning) {
          const i = stateRef.current.lightningIntensity;
          skyGrad.addColorStop(0, `rgba(255, 255, 255, ${i})`);
          skyGrad.addColorStop(1, `rgba(200, 200, 255, ${i * 0.5})`);
      } else if (isSandstorm) {
          // SANDSTORM SKY
          skyGrad.addColorStop(0, '#78350f'); // Amber 900
          skyGrad.addColorStop(0.5, '#d97706'); // Amber 600
          skyGrad.addColorStop(1, '#f59e0b'); // Amber 500
      } else if (weather.isDay) {
          if (weather.code >= 50 || weather.code === 45) { // Gloomy
            skyGrad.addColorStop(0, '#374151'); 
            skyGrad.addColorStop(1, '#9ca3af'); 
          } else if (isAcidRain) { // Green tint
            skyGrad.addColorStop(0, '#064e3b'); 
            skyGrad.addColorStop(1, '#10b981'); 
          } else {
            skyGrad.addColorStop(0, '#1e3a8a'); 
            skyGrad.addColorStop(1, '#60a5fa'); 
          }
      } else {
          // NIGHT (Much darker)
          skyGrad.addColorStop(0, '#000000'); 
          skyGrad.addColorStop(0.6, '#0f172a'); // Slate 900
          skyGrad.addColorStop(1, '#1e293b'); // Slate 800
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, horizonY);

      // --- 2. Draw Ground ---
      if (isLightning) {
           ctx.fillStyle = `rgba(100, 100, 100, ${stateRef.current.lightningIntensity * 0.5})`;
      } else if (isSandstorm) {
           ctx.fillStyle = '#451a03'; // Very dark brown
      } else {
           ctx.fillStyle = weather.isDay ? '#3f3f46' : '#0a0a0a';
      }
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // --- 3. Draw Road ---
      const drawTrapezoid = (posZ: number, widthScale: number = 1.0) => {
          const scale = FOV / (posZ + FOV);
          const x = w / 2;
          const y = (h / 2) + (scale * CAMERA_HEIGHT * CAMERA_DEPTH);
          const width = ROAD_WIDTH * scale * widthScale;
          return { x, y, width, scale };
      };

      // Horizon Mountains
      ctx.fillStyle = weather.isDay && !isLightning && !isSandstorm ? '#18181b' : '#000000';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.lineTo(w, horizonY - 20);
      // Simple jagged line
      for(let i=0; i<=10; i++) {
          ctx.lineTo(w - (w/10)*i, horizonY - (Math.random()*40 + 10));
      }
      ctx.lineTo(0, horizonY);
      ctx.fill();

      // Road Surface
      const near = drawTrapezoid(10);
      const far = drawTrapezoid(isSandstorm || (weather.code === 45) ? 2000 : 20000); 

      const isWet = weather.code >= 50;
      ctx.fillStyle = isWet ? '#0f0f11' : '#18181b'; 
      if (currentBiome === 'SNOW_PLAINS') ctx.fillStyle = '#e4e4e7'; // Snowy road

      ctx.beginPath();
      ctx.moveTo(near.x - near.width, near.y);
      ctx.lineTo(near.x + near.width, near.y);
      ctx.lineTo(far.x + far.width, far.y);
      ctx.lineTo(far.x - far.width, far.y);
      ctx.fill();

      // Road Markings
      const offset = stateRef.current.distanceTraveled % (SEGMENT_LENGTH * 2);
      ctx.fillStyle = isSandstorm ? '#78350f' : '#fbbf24'; // Markings fade in storm
      if (currentBiome === 'SNOW_PLAINS') ctx.fillStyle = '#52525b'; // Darker lines on snow

      for (let z = 100; z < (isSandstorm ? 2000 : 5000); z += SEGMENT_LENGTH * 2) {
          const actualZ = z - offset;
          if (actualZ < 10) continue; 
          const p1 = drawTrapezoid(actualZ, 0.05);
          const p2 = drawTrapezoid(actualZ + SEGMENT_LENGTH, 0.05);
          ctx.beginPath();
          ctx.moveTo(p1.x - p1.width, p1.y);
          ctx.lineTo(p1.x + p1.width, p1.y);
          ctx.lineTo(p2.x + p2.width, p2.y);
          ctx.lineTo(p2.x - p2.width, p2.y);
          ctx.fill();
      }

      // --- 4. PARTICLE SYSTEM V2 ---
      let desiredCount = 0;
      let pType: 'RAIN' | 'SNOW' | 'WIND' | 'SAND' | 'ACID' = 'RAIN';
      
      const mappedWeather = WEATHER_MAP[weather.code] || WEATHER_MAP[0];
      
      if (isSandstorm) {
          pType = 'SAND';
          desiredCount = 800;
      } else if (isAcidRain) {
          pType = 'ACID';
          desiredCount = 800;
      } else {
          switch (mappedWeather.type) {
              case 'SNOW': pType = 'SNOW'; desiredCount = 500; break;
              case 'RAIN': pType = 'RAIN'; desiredCount = 800; break;
              case 'STORM': pType = 'RAIN'; desiredCount = 1500; break;
              case 'FOG': pType = 'WIND'; desiredCount = 200; break;
              default: 
                  if (vehicle.speed > 50) { pType = 'WIND'; desiredCount = Math.floor((vehicle.speed - 50) * 3); }
                  break;
          }
      }

      const particles = stateRef.current.particles;
      if (particles.length < desiredCount) {
          const spawnCount = Math.min(50, desiredCount - particles.length);
          for(let i = 0; i < spawnCount; i++) {
              particles.push({
                  x: Math.random() * w,
                  y: Math.random() * h - h, // Spawn higher
                  z: Math.random() * 2 + 0.5,
                  speedX: 0, speedY: 0, length: 0, size: 0,
                  type: pType,
                  life: 1
              });
          }
      } else if (particles.length > desiredCount) {
          particles.splice(0, particles.length - desiredCount);
      }

      ctx.lineWidth = 1;
      const carSpeedFactor = vehicle.speed / 20;

      particles.forEach(p => {
          // Recycle
          if (p.y > h || p.x > w || p.x < -w) {
              p.y = -20;
              p.x = Math.random() * w;
              p.z = Math.random() * 2 + 0.5;
              p.type = pType; // Update type on respawn
          }

          if (p.type === 'RAIN' || p.type === 'ACID') {
              p.speedY = 45 * p.z; 
              p.speedX = -(carSpeedFactor * 10) * p.z; // Stronger slant
              p.length = 30 * p.z + (vehicle.speed * 0.5); 
              
              ctx.strokeStyle = p.type === 'ACID' 
                  ? `rgba(50, 255, 50, ${0.5 * (p.z/2)})` 
                  : `rgba(180, 200, 220, ${0.4 * (p.z/2)})`;
              ctx.lineWidth = p.z * 0.8;
              
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x + p.speedX * 0.1, p.y + p.length);
              ctx.stroke();
          } 
          else if (p.type === 'SNOW') {
              p.speedY = 5 * p.z;
              p.speedX = (Math.sin(time / 500 + p.z) * 3) - (carSpeedFactor * 5); 
              p.size = 2 * p.z;

              ctx.fillStyle = `rgba(255, 255, 255, ${0.8 * (p.z/2)})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
          }
          else if (p.type === 'SAND') {
              p.speedX = (40 * p.z) - (carSpeedFactor * 5); // Moves fast horizontally
              p.speedY = (5 * p.z) + (Math.sin(time/200) * 10);
              p.size = 1.5 * p.z;

              ctx.fillStyle = `rgba(217, 119, 6, ${0.6 * (p.z/2)})`; // Amber-600
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
          }
          else if (p.type === 'WIND') {
              const cx = w / 2;
              const dir = p.x < cx ? -1 : 1; 
              p.speedY = 2 * p.z; 
              p.speedX = (dir * 20 * p.z) - (carSpeedFactor * 8); 
              
              ctx.strokeStyle = `rgba(200, 200, 200, ${0.1 * (p.z/2)})`;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x + (p.speedX * 0.3), p.y + 2);
              ctx.stroke();
          }

          p.x += p.speedX * (60 * dt);
          p.y += p.speedY * (60 * dt);
      });

      // --- 5. Sandstorm Fog Overlay ---
      if (isSandstorm) {
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, 'rgba(180, 83, 9, 0.4)'); // Thick orange top
          grad.addColorStop(1, 'rgba(180, 83, 9, 0.1)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render(0);

    return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('resize', handleResize);
    };
  }, [vehicle.speed, weather.code, currentBiome]);

  // Dynamic CSS Filter for additional atmosphere
  let cssFilter = WEATHER_MAP[weather.code]?.filter || '';
  if (isSandstorm) cssFilter = VISUAL_OVERRIDES.SANDSTORM.filter;
  if (isAcidRain) cssFilter = VISUAL_OVERRIDES.ACID_RAIN.filter;

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 z-0 transition-all duration-1000 ease-in-out"
      style={{ filter: cssFilter }}
    />
  );
};
