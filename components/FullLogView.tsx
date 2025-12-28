
import React, { useEffect, useRef } from 'react';
import { useStore } from '../store';

export const FullLogView: React.FC = () => {
  const { logs } = useStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
  }, []);

  return (
    <div className="w-full h-full bg-black text-zinc-300 font-mono flex flex-col">
        <div className="p-4 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center shrink-0">
            <h2 className="text-lg font-bold text-amber-500 tracking-widest">系统黑匣子 (BLACKBOX)</h2>
            <div className="text-[10px] text-zinc-500">REC_MODE: AUTO</div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollable-y">
            {logs.length === 0 && <div className="text-center text-zinc-600 mt-10">暂无记录</div>}
            
            {logs.map((log, index) => (
                <div key={log.id} className="flex gap-4 group">
                    {/* Timestamp Column */}
                    <div className="w-16 flex-shrink-0 flex flex-col items-end">
                        <span className="text-[10px] text-zinc-600 group-hover:text-amber-600 transition-colors">
                            {log.timestamp.split(' ')[0]}
                        </span>
                        <div className="h-full w-[1px] bg-zinc-800 my-1 relative">
                            <div className="absolute top-0 right-[-3px] w-1.5 h-1.5 rounded-full bg-zinc-800 group-hover:bg-amber-600 transition-colors" />
                        </div>
                    </div>
                    
                    {/* Content Column */}
                    <div className="flex-1 pb-4 border-b border-zinc-900/50">
                        <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded border mb-1 inline-block
                            ${log.type === 'ALERT' ? 'border-red-900 text-red-500 bg-red-900/10' : 
                              log.type === 'AUTO' ? 'border-blue-900 text-blue-500 bg-blue-900/10' :
                              log.type === 'SYSTEM' ? 'border-zinc-700 text-zinc-500' : 
                              'border-amber-900 text-amber-600'}
                        `}>
                            {log.type}
                        </span>
                        
                        <div 
                            className={`text-sm leading-relaxed ${log.type === 'NARRATIVE' ? 'narrative-font text-zinc-300 italic' : 'text-zinc-400'}`}
                            dangerouslySetInnerHTML={{__html: log.content}}
                        />
                    </div>
                </div>
            ))}
            <div ref={bottomRef} />
        </div>
    </div>
  );
};
