
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useStore } from '../store';
import { hapticEngine, HAPTIC_PATTERNS } from '../services/hapticService';
import { LogEntry } from '../types';

interface LogsProps {
    onClose?: () => void;
}

type TabType = 'ALL' | 'STORY' | 'COMBAT' | 'SYSTEM' | 'ARCHIVE';

export const Logs: React.FC<LogsProps> = ({ onClose }) => {
  const { logs } = useStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<TabType>('ALL');
  // State for tracking collapsed days. Key = Date string (e.g. "2024-10-27")
  const [collapsedDays, setCollapsedDays] = useState<Set<string>>(new Set());

  // Group logs by Date
  const groupedLogs = useMemo(() => {
      const groups: Record<string, LogEntry[]> = {};
      
      // Sort reverse chronologically first so latest is top? 
      // User requested "Diary", usually read top-down or bottom-up? 
      // Let's stick to standard chat/log style: Bottom is newest.
      // But for an archive, maybe we group by day ascending.
      
      logs.forEach(log => {
          // Parse timestamp. It might be ISO or old "HH:MM:SS" format
          let dateKey = 'Unknown Date';
          let timeObj = new Date(); // Default to now if invalid
          
          if (log.timestamp.includes('T') || log.timestamp.includes('-')) {
              // ISO format
              timeObj = new Date(log.timestamp);
              dateKey = timeObj.toLocaleDateString();
          } else {
              // Legacy or simple time format. Assume "Today" for grouping simplicity if it fails
              dateKey = new Date().toLocaleDateString(); 
          }

          // Filter logic
          let include = false;
          if (activeTab === 'ALL') include = true;
          else if (activeTab === 'STORY') include = ['NARRATIVE', 'DREAM', 'CREATIVE'].includes(log.type);
          else if (activeTab === 'COMBAT') include = ['COMBAT', 'ALERT'].includes(log.type);
          else if (activeTab === 'SYSTEM') include = ['SYSTEM', 'AUTO', 'CRAFTING', 'TRADE'].includes(log.type);
          else if (activeTab === 'ARCHIVE') include = ['CREATIVE'].includes(log.type);

          if (include) {
              if (!groups[dateKey]) groups[dateKey] = [];
              groups[dateKey].push(log);
          }
      });
      return groups;
  }, [logs, activeTab]);

  // Determine latest date to keep it open by default if needed
  const dateKeys = Object.keys(groupedLogs);

  // Auto-scroll only if we are at the bottom or it's a new log in "ALL" mode
  useEffect(() => {
    if (activeTab !== 'ARCHIVE') {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length, activeTab]);

  const toggleDay = (date: string) => {
      const newSet = new Set(collapsedDays);
      if (newSet.has(date)) {
          newSet.delete(date);
          hapticEngine.trigger(HAPTIC_PATTERNS.RELEASE);
      } else {
          newSet.add(date);
          hapticEngine.trigger(HAPTIC_PATTERNS.GRIP);
      }
      setCollapsedDays(newSet);
  };

  const TABS: { id: TabType, label: string }[] = [
      { id: 'ALL', label: '全部' },
      { id: 'STORY', label: '叙事' },
      { id: 'COMBAT', label: '战况' },
      { id: 'SYSTEM', label: '系统' },
      { id: 'ARCHIVE', label: '作品集' },
  ];

  return (
    <div className="h-full flex flex-col bg-[#0c0a09] border-l-2 border-amber-900/30 font-serif overflow-hidden shadow-2xl relative">
      
      {/* Header & Tabs */}
      <div className="bg-[#1c1917] flex flex-col border-b border-zinc-800 shadow-md z-20 shrink-0">
          <div className="px-5 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <span className="w-2 h-2 bg-amber-600 rounded-full animate-pulse"></span>
                <span className="tracking-[0.2em] font-bold text-zinc-200">幸存者档案 (ARCHIVES)</span>
            </div>
            {onClose && (
                <button 
                    onClick={() => {
                        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                        onClose();
                    }}
                    className="text-zinc-500 hover:text-amber-500 transition-colors p-2 font-mono text-xs font-bold"
                >
                    [CLOSE]
                </button>
            )}
          </div>
          
          {/* Tab Bar */}
          <div className="flex overflow-x-auto hide-scrollbar px-2 pb-0">
              {TABS.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => {
                        setActiveTab(tab.id);
                        hapticEngine.trigger(HAPTIC_PATTERNS.CLICK);
                    }}
                    className={`flex-1 min-w-[60px] py-2 text-[10px] font-bold tracking-widest border-b-2 transition-colors uppercase
                        ${activeTab === tab.id 
                            ? 'border-amber-500 text-amber-500 bg-amber-900/10' 
                            : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'}
                    `}
                  >
                      {tab.label}
                  </button>
              ))}
          </div>
      </div>
      
      {/* Diary Content */}
      <div className={`flex-1 overflow-y-auto scrollable-y relative 
          ${activeTab === 'ARCHIVE' ? 'bg-[#1a1614] bg-[url("https://www.transparenttextures.com/patterns/paper-fibers.png")]' : 'bg-zinc-900 bg-[url("https://www.transparenttextures.com/patterns/dark-leather.png")]'}
      `}>
        {dateKeys.length === 0 && (
            <div className="text-zinc-600 text-base italic text-center mt-20">
                (无记录...)
            </div>
        )}
        
        {dateKeys.map((date) => {
            const dayLogs = groupedLogs[date];
            const isCollapsed = collapsedDays.has(date);
            const isToday = date === new Date().toLocaleDateString();

            return (
                <div key={date} className="mb-6 animate-in slide-in-from-bottom-2 duration-500">
                    {/* Date Header / Divider */}
                    <div 
                        onClick={() => toggleDay(date)}
                        className="sticky top-0 z-10 flex items-center gap-4 px-4 py-2 bg-black/80 backdrop-blur border-y border-zinc-800 cursor-pointer hover:bg-zinc-800 transition-colors group"
                    >
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isToday ? 'text-amber-500' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                            {date} {isToday && '(TODAY)'}
                        </span>
                        <div className="flex-1 h-[1px] bg-zinc-800 group-hover:bg-zinc-600" />
                        <span className="text-zinc-500 text-xs">
                            {isCollapsed ? '+' : '−'}
                        </span>
                    </div>

                    {/* Log Entries */}
                    {!isCollapsed && (
                        <div className="py-2 px-2 flex flex-col gap-2">
                            {dayLogs.map((log) => {
                                const isNarrative = log.type === 'NARRATIVE' || log.type === 'AUTO';
                                const isCreative = log.type === 'CREATIVE';
                                const isCombat = log.type === 'COMBAT';
                                
                                // Parse time
                                let timeDisplay = "";
                                try {
                                    if (log.timestamp.includes('T')) {
                                        timeDisplay = new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                                    } else {
                                        timeDisplay = log.timestamp.substring(0, 5); // Fallback for old logs
                                    }
                                } catch(e) { timeDisplay = "--:--"; }

                                // ARCHIVE MODE (Creative only) - Special Styling
                                if (activeTab === 'ARCHIVE') {
                                    return (
                                        <div key={log.id} className="mx-4 my-8 p-6 border-2 border-amber-900/20 bg-[#e7e5e4] text-[#44403c] shadow-xl rotate-1">
                                            <div className="text-center text-xs font-serif text-amber-800/60 mb-4 tracking-[0.3em] uppercase">
                                                {date} • {timeDisplay}
                                            </div>
                                            <div 
                                                className="font-serif text-lg leading-loose italic text-center"
                                                dangerouslySetInnerHTML={{__html: log.content}}
                                            />
                                            <div className="flex justify-center mt-6 text-amber-900/30 text-2xl">❦</div>
                                        </div>
                                    );
                                }

                                // STANDARD MODE
                                return (
                                  <div key={log.id} className={`relative flex flex-col gap-1 group px-2 rounded hover:bg-white/5 transition-colors
                                      ${isNarrative ? 'pl-4' : isCreative ? 'py-4' : 'pl-2 opacity-80'}
                                  `}>
                                    
                                    {/* Timeline Decor */}
                                    {isNarrative && (
                                        <div className="absolute left-0 top-2 bottom-[-10px] w-[2px] bg-zinc-800 group-last:bottom-0" />
                                    )}
                                    {isNarrative && (
                                        <div className="absolute left-[-2px] top-2.5 w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-amber-600 transition-colors shadow-sm" />
                                    )}

                                    {/* Metadata Row */}
                                    <div className={`flex items-center gap-3 ${isCreative ? 'justify-center opacity-50' : ''}`}>
                                        <span className="text-[10px] font-mono text-zinc-600 font-bold group-hover:text-zinc-400">
                                          {timeDisplay}
                                        </span>
                                        {!isNarrative && !isCreative && (
                                            <span className={`px-1.5 py-0.5 rounded-[2px] text-[9px] font-bold border font-mono tracking-wider ${
                                                log.type === 'ALERT' ? 'border-red-900 text-red-500 bg-red-900/10' : 
                                                log.type === 'AUTO' ? 'border-emerald-900 text-emerald-600 bg-emerald-900/10' :
                                                log.type === 'COMBAT' ? 'border-red-900 text-red-700' :
                                                'border-zinc-800 text-zinc-600'
                                            }`}>
                                                {log.type}
                                            </span>
                                        )}
                                        {isCreative && <span className="text-[10px] font-serif text-amber-700">✦ 灵感记录</span>}
                                    </div>

                                    {/* Content Body */}
                                    <div className={`
                                      leading-relaxed break-words
                                      ${isNarrative ? 'text-zinc-300 text-base italic tracking-wide font-serif pl-2 border-l-2 border-transparent group-hover:border-zinc-700' : ''}
                                      ${log.type === 'ALERT' ? 'font-mono text-red-400 font-bold not-italic text-sm' : ''}
                                      ${log.type === 'SYSTEM' || log.type === 'CRAFTING' || log.type === 'TRADE' ? 'font-mono text-zinc-500 text-xs' : ''}
                                      ${isCombat ? 'font-mono text-red-900/80 text-xs' : ''}
                                      ${isCreative ? 'text-amber-100/90 text-center font-serif text-lg italic bg-black/40 p-4 border-y border-amber-900/30 my-2 tracking-widest' : ''}
                                    `}
                                    style={log.style ? { cssText: log.style } as any : {}}
                                    dangerouslySetInnerHTML={{__html: log.content}}
                                    />
                                  </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            );
        })}
        
        <div className="h-24 flex flex-col items-center justify-center opacity-30 gap-2">
            <div className="w-16 h-[2px] bg-zinc-700"></div>
            <div className="text-xs font-mono text-zinc-600 font-bold">END OF ENTRIES</div>
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};
