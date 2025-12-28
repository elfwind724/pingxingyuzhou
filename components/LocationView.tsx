
import React, { useMemo } from 'react';
import { useStore } from '../store';
import { HapticSearchBtn } from './HapticSearchBtn';
import { calculateDistance } from '../utils/geoPhysics';
import { WorldNode } from '../types';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { NPC_DB } from '../data/content';

export const LocationView: React.FC = () => {
  const { 
      currentNodeId, 
      worldNodes, 
      scavengeContainer, 
      setNavigationTarget, 
      travel,
      location,
      setViewMode,
      autoDriveTimer,
      isEngineOn,
      startInteraction,
      analyzeCurrentLocation
  } = useStore();
  
  const currentNode = worldNodes[currentNodeId];

  // Calculate CONNECTED nodes for navigation
  const connectedNodes = useMemo(() => {
      if (!currentNode || !currentNode.connections) return [];

      // Normalize current location
      const currentLat = location ? location.latitude : currentNode.geo.lat;
      const currentLng = location ? location.longitude : currentNode.geo.lng;

      return currentNode.connections
          .map(id => worldNodes[id])
          .filter(Boolean)
          .map(n => ({
              ...n,
              dist: calculateDistance(currentLat, currentLng, n.geo.lat, n.geo.lng)
          }))
          .sort((a, b) => a.dist - b.dist);
  }, [worldNodes, currentNodeId, location, currentNode]);

  if (!currentNode) return <div>Error: Node Logic Fail</div>;

  const availableContainers = currentNode.containers.filter(c => !c.isSearched);
  const searchedContainers = currentNode.containers.filter(c => c.isSearched);

  return (
    <div className="w-full h-full flex flex-col p-6 animate-in fade-in slide-in-from-right duration-500 bg-black/95 relative">
       {/* AUTO-DRIVE OVERLAY */}
       {autoDriveTimer > 0 && isEngineOn && (
           <div className="absolute top-0 left-0 right-0 h-2 bg-zinc-800 z-50">
               <div 
                   className="h-full bg-amber-500 transition-all duration-100 ease-linear" 
                   style={{ width: `${(autoDriveTimer / 5) * 100}%` }} 
               />
               <div className="absolute top-3 right-4 text-sm font-bold font-mono text-amber-500 animate-pulse bg-black/80 px-3 py-1 border border-amber-900/50">
                   自动驾驶倒计时: {(5 - autoDriveTimer).toFixed(1)}s
               </div>
           </div>
       )}

       {/* HEADER: LOCATION INFO */}
       <div className="flex flex-col gap-6 mb-8 border-b border-zinc-800 pb-6">
          <div>
             {/* Back Button */}
             <div className="mb-4">
                 <button 
                    onClick={() => setViewMode('DASHBOARD')}
                    className="flex items-center gap-2 text-zinc-500 hover:text-amber-500 transition-colors group"
                 >
                     <div className="w-8 h-8 border border-zinc-700 rounded flex items-center justify-center group-hover:border-amber-500 bg-black">
                         <span className="text-lg pb-1">«</span>
                     </div>
                     <span className="text-xs font-bold font-mono tracking-widest">返回驾驶 (BACK TO ROAD)</span>
                 </button>
             </div>

             <div className="flex justify-between items-start">
                 <h2 className="text-4xl md:text-5xl font-[Cinzel] font-bold text-zinc-100">{currentNode.name}</h2>
                 <span className="text-sm font-mono font-bold text-amber-600 border border-amber-900/50 px-3 py-1 bg-amber-900/10">
                     HAZARD: {(currentNode.hazardLevel * 100).toFixed(0)}%
                 </span>
             </div>
             <div className="text-xs font-bold text-zinc-500 font-mono mt-2 tracking-wide">REALITY_ANCHOR: {currentNode.realName}</div>
          </div>
          
          {/* LORE SECTION */}
          <div className="bg-zinc-900/50 p-5 border-l-4 border-amber-600/50 relative group">
              <h3 className="text-xs font-bold text-amber-500 uppercase tracking-widest mb-3 flex justify-between">
                  <span>平行宇宙档案 (PARALLEL_ARCHIVE)</span>
                  <button 
                    onClick={() => analyzeCurrentLocation()}
                    className="text-[10px] font-bold bg-emerald-900/30 text-emerald-400 border border-emerald-800 px-2 py-1 rounded hover:bg-emerald-800 hover:text-white transition-colors animate-pulse"
                  >
                      [REALITY SCAN]
                  </button>
              </h3>
              <p className="narrative-font text-zinc-300 text-base md:text-lg italic leading-relaxed text-justify">
                  {currentNode.lore || currentNode.description}
              </p>
          </div>
       </div>

       {/* TAB CONTENT - SCROLLABLE */}
       <div className="flex-1 overflow-y-auto space-y-10 scrollable-y pr-2">
           
           {/* SECTION 0: NPCs */}
           {currentNode.npcIds && currentNode.npcIds.length > 0 && (
               <section>
                   <h3 className="text-sm font-bold font-mono text-purple-500 uppercase tracking-widest mb-4 sticky top-0 bg-black py-2 z-10 flex items-center gap-2">
                       <span className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></span>
                       幸存者接触 (Contacts)
                   </h3>
                   <div className="grid grid-cols-1 gap-4">
                       {currentNode.npcIds.map(npcId => {
                           const npc = NPC_DB[npcId];
                           if (!npc) return null;
                           return (
                               <button 
                                   key={npc.id}
                                   onClick={() => startInteraction(npc.id)}
                                   className={`w-full p-5 border-2 border-purple-900/50 bg-purple-900/10 hover:bg-purple-900/20 text-left flex items-center gap-5 transition-all group active:scale-95`}
                               >
                                   <div className={`w-14 h-14 rounded-full ${npc.visual_color} flex items-center justify-center text-white font-bold text-2xl border-2 border-white/20`}>
                                       {npc.name[0]}
                                   </div>
                                   <div>
                                       <div className="text-lg font-bold text-zinc-100 group-hover:text-purple-400">{npc.name}</div>
                                       <div className="text-sm text-zinc-400">{npc.role}</div>
                                   </div>
                                   <div className="ml-auto text-xs font-bold bg-black px-3 py-2 border border-zinc-800 text-zinc-400">
                                       交易 / 交谈
                                   </div>
                               </button>
                           )
                       })}
                   </div>
               </section>
           )}

           {/* SECTION 1: LOCAL RESOURCES */}
           <section>
               <h3 className="text-sm font-bold font-mono text-zinc-500 uppercase tracking-widest mb-4 sticky top-0 bg-black py-2 z-10">
                   区域探索 (Local Exploration)
               </h3>
               
               <div className="flex flex-col gap-4">
                   {currentNode.containers.length === 0 && (
                       <div className="text-zinc-500 text-sm font-mono text-center py-6 border-2 border-zinc-800 border-dashed">
                           此区域已被搜刮一空。
                       </div>
                   )}

                   {availableContainers.map(container => (
                       <HapticSearchBtn 
                           key={container.id}
                           label={container.name}
                           disabled={false}
                           onComplete={() => {
                               scavengeContainer(currentNode.id, container.id);
                           }}
                       />
                   ))}

                   {searchedContainers.length > 0 && (
                       <div className="flex flex-col gap-3 mt-4 opacity-50">
                           {searchedContainers.map(c => (
                               <div key={c.id} className="text-sm text-zinc-500 font-mono border border-zinc-800 p-3 border-dashed flex justify-between font-bold">
                                   <span>{c.name}</span>
                                   <span>[EMPTY]</span>
                               </div>
                           ))}
                       </div>
                   )}
               </div>
           </section>

           {/* SECTION 2: NAVIGATION (THE "MAP") */}
           <section>
               <h3 className="text-sm font-bold font-mono text-zinc-500 uppercase tracking-widest mb-4 sticky top-0 bg-black py-2 z-10 border-t border-zinc-800 pt-6">
                   连通道路 (Connected Routes)
               </h3>
               
               <div className="grid grid-cols-1 gap-3">
                   {connectedNodes.length === 0 && (
                        <div className="text-zinc-600 text-sm text-center">无路可走 (Dead End)</div>
                   )}
                   {connectedNodes.map(node => {
                       const isTarget = travel.targetNodeId === node.id;
                       
                       return (
                           <button
                               key={node.id}
                               onClick={() => {
                                   setNavigationTarget(node.id);
                                   hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                               }}
                               className={`group relative p-4 border-2 text-left transition-all overflow-hidden flex justify-between items-center
                                   ${isTarget 
                                       ? 'border-amber-500 bg-amber-900/20' 
                                       : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-600'
                                   }
                               `}
                           >
                               <div>
                                   <div className={`text-base font-bold font-mono mb-1 ${isTarget ? 'text-amber-400' : 'text-zinc-200'}`}>
                                       {node.name}
                                   </div>
                                   <div className="text-xs font-bold text-zinc-500">{node.sector} SECTOR</div>
                               </div>
                               
                               <div className="text-right">
                                   <div className="text-sm font-mono font-bold text-amber-600">{node.dist.toFixed(1)} KM</div>
                                   {isTarget && (
                                       <span className="text-[10px] font-bold text-green-500 uppercase animate-pulse">Target Locked</span>
                                   )}
                               </div>
                           </button>
                       );
                   })}
               </div>
               
               {travel.targetNodeId && !travel.isTraveling && (
                   <button
                       onClick={() => setViewMode('DASHBOARD')}
                       className="w-full mt-6 py-5 bg-amber-600 text-black font-black font-mono text-base uppercase tracking-widest hover:bg-amber-500 shadow-xl active:scale-95 transition-all"
                   >
                       启动引擎，前往目的地
                   </button>
               )}
           </section>
       </div>
    </div>
  );
};
